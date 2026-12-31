<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use Closure;
use Doctrine\DBAL\Connection;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Symfony\Component\Uid\Uuid;

use function array_column;
use function array_diff_key;
use function array_filter;
use function array_key_exists;
use function array_keys;
use function array_map;
use function array_values;
use function count;
use function json_encode;
use function max;
use function sha1;
use function sprintf;
use function time;

/**
 * Writes to the tables of Exponential Layouts, in the same way in which its own editor writes to them:
 *
 * - The draft is a layout row of its own, with the identifier of the published layout and an ID of its own. Publishing
 *   replaces the content of the published row, which keeps its ID, as rules and linked zones refer to it.
 * - The rows of zones, blocks and collections are copied under new IDs. Blocks keep their UUID.
 * - The version which a publish replaces is kept in a table of its own, see LayoutVersions.
 *
 * Rows are copied with all of their columns, as other versions of the extension can have other columns. Every method
 * runs in the transaction which is active, or in one of its own.
 *
 * @internal
 */
final class LayoutWriter
{
    use RowWriterTrait;

    private ChangeNotifier $changeNotifier;

    private LayoutVersions $layoutVersions;

    public function __construct(
        Connection $connection,
        Gateway $gateway,
        ?ChangeNotifier $changeNotifier = null,
        ?LayoutVersions $layoutVersions = null,
        ?RowInserterInterface $rowInserter = null,
    ) {
        $this->connection = $connection;
        $this->gateway = $gateway;
        $this->changeNotifier = $changeNotifier ?? new ChangeNotifier($connection, $gateway);
        $this->layoutVersions = $layoutVersions ?? new LayoutVersions($connection, $gateway);
        $this->rowInserter = $rowInserter ?? new RowInserter($connection);
    }

    /**
     * @param array<string, mixed> $publishedRow
     */
    public function createDraft(array $publishedRow): void
    {
        $this->write(
            function () use ($publishedRow): void {
                $this->lockLayout((int) $publishedRow['id']);
                [$zoneRows, $blockRows] = $this->loadContent($publishedRow);

                $draftId = $this->insertCopy(
                    'explayouts_layout',
                    $publishedRow,
                    ['status' => Gateway::STATUS_DRAFT, 'modified' => time()],
                );

                $this->copyContent($zoneRows, $blockRows, $draftId, Gateway::STATUS_DRAFT);
            },
        );
    }

    /**
     * @param array<string, mixed> $draftRow
     * @param array<string, mixed>|null $publishedRow
     */
    public function publish(array $draftRow, ?array $publishedRow): void
    {
        $this->write(
            function () use ($draftRow, $publishedRow): void {
                $this->lockLayout((int) ($publishedRow ?? $draftRow)['id']);
                $this->refuseWaitingRules((string) $draftRow['identifier']);
                $this->changeNotifier->layoutPublished((string) $draftRow['identifier']);
                [$zoneRows, $blockRows] = $this->loadContent($draftRow);

                if ($publishedRow === null) {
                    $this->publishFirstDraft((int) $draftRow['id']);

                    return;
                }

                $this->layoutVersions->keep((int) $publishedRow['id']);

                $values = $draftRow;
                unset($values['id'], $values['identifier'], $values['created']);

                // A draft made by an older version of the extension does not know the description
                if (!isset($values['description'])) {
                    unset($values['description']);
                }

                $this->connection->update(
                    'explayouts_layout',
                    ['status' => Gateway::STATUS_PUBLISHED, 'modified' => time()] + $values,
                    ['id' => (int) $publishedRow['id']],
                );

                $this->deleteContent($publishedRow);
                $this->copyContent($zoneRows, $blockRows, (int) $publishedRow['id'], Gateway::STATUS_PUBLISHED);
                $this->deleteDraft($draftRow);
            },
        );
    }

    /**
     * Makes a draft from an old version of the published layout, which must not have a draft.
     *
     * The name and if the layout is shared stay as they are now, since other layouts can already have the name or can
     * use the zones. A link to a zone which does not exist any more is left out.
     *
     * @param array<string, mixed> $document Content of the version
     * @param array<string, mixed> $publishedRow
     */
    public function restoreVersion(array $document, array $publishedRow): void
    {
        $this->write(
            function () use ($document, $publishedRow): void {
                $this->lockLayout((int) $publishedRow['id']);

                $draftId = $this->insertCopy(
                    'explayouts_layout',
                    $document['layout'],
                    [
                        'identifier' => $publishedRow['identifier'],
                        'name' => $publishedRow['name'],
                        'shared' => $publishedRow['shared'] ?? 0,
                        'created' => $publishedRow['created'],
                        'modified' => time(),
                        'status' => Gateway::STATUS_DRAFT,
                    ],
                );

                $newIds = ['layout' => [(int) $document['layout']['id'] => $draftId]];
                foreach (LayoutVersionRows::PARTS as $part => [$table, $column, $parentPart]) {
                    $rows = $part === 'blocks' ? $this->sortByParent($document[$part]) : $document[$part];

                    if ($part === 'block_translations' && !$this->gateway->hasBlockTranslations()) {
                        $rows = [];
                    }

                    foreach ($rows as $row) {
                        // Rows which belong to nothing are left out
                        $parentId = $newIds[$parentPart][(int) $row[$column]] ?? null;
                        $containerId = $part === 'blocks' && (int) $row['parent_id'] > 0 ? $newIds['blocks'][(int) $row['parent_id']] ?? null : 0;
                        if ($parentId === null || $containerId === null) {
                            continue;
                        }

                        $values = [$column => $parentId];

                        if ($part === 'zones' && !$this->isLinkValid($row)) {
                            $values += ['linked_layout_id' => null, 'linked_zone_identifier' => null];
                        }

                        if ($part === 'blocks') {
                            $values += ['layout_id' => $draftId, 'parent_id' => $containerId];
                        }

                        if (isset($row['status'])) {
                            $values['status'] = Gateway::STATUS_DRAFT;
                        }

                        $newIds[$part][(int) $row['id']] = $this->insertCopy($table, $row, $values);
                    }
                }
            },
        );
    }

    /**
     * Creates the draft of a new layout, without zones, and returns its ID.
     *
     * @param array<string, mixed> $values
     */
    public function createLayout(array $values): int
    {
        $layoutId = 0;
        $this->write(
            function () use ($values, &$layoutId): void {
                $layoutId = $this->insertCopy(
                    'explayouts_layout',
                    $values,
                    ['status' => Gateway::STATUS_DRAFT, 'created' => time(), 'modified' => time()],
                );
                $this->checkRow('explayouts_layout', $layoutId, $values);
            },
        );

        return $layoutId;
    }

    /**
     * Adds a zone after the other zones of the draft.
     *
     * @param array<string, mixed> $values
     */
    public function createZone(int $layoutId, string $identifier, array $values = []): void
    {
        $this->write(
            function () use ($layoutId, $identifier, $values): void {
                $this->lockLayout($layoutId);

                $position = 0;
                foreach ($this->fetchRows('explayouts_zone', 'layout_id', [$layoutId]) as $zoneRow) {
                    $position = max($position, (int) $zoneRow['position'] + 1);
                }

                $this->insertCopy(
                    'explayouts_zone',
                    ['layout_id' => $layoutId, 'identifier' => $identifier, 'position' => $position, 'status' => Gateway::STATUS_DRAFT],
                    $values,
                );
            },
        );
    }

    /**
     * @param array<string, mixed> $values
     */
    public function updateZone(int $zoneId, array $values): void
    {
        $this->updateRow('explayouts_zone', $zoneId, $values);
    }

    /**
     * Makes a draft of a new layout with the content of the provided one, and returns its ID. The blocks are new ones.
     *
     * @param array<string, mixed> $layoutRow
     * @param array<string, mixed> $values
     * @param string[] $missingZones Identifiers of zones which the layout does not have yet
     */
    public function copyLayout(array $layoutRow, array $values, array $missingZones): int
    {
        $layoutId = 0;
        $this->write(
            function () use ($layoutRow, $values, $missingZones, &$layoutId): void {
                $this->lockLayout((int) $layoutRow['id']);
                [$zoneRows, $blockRows] = $this->loadContent($layoutRow);

                $layoutId = $this->createLayout($values + array_diff_key($layoutRow, ['id' => 0, 'status' => 0, 'created' => 0, 'modified' => 0]));
                $this->copyContent($zoneRows, $blockRows, $layoutId, Gateway::STATUS_DRAFT, true);

                foreach ($missingZones as $identifier) {
                    $this->createZone($layoutId, $identifier);
                }
            },
        );

        return $layoutId;
    }

    /**
     * @param array<string, mixed> $draftRow
     * @param bool $isLayoutDeleted If the layout does not exist any more without the draft
     */
    public function deleteDraft(array $draftRow, bool $isLayoutDeleted = false): void
    {
        $this->write(
            function () use ($draftRow, $isLayoutDeleted): void {
                $draftId = (int) $draftRow['id'];

                if ($isLayoutDeleted) {
                    $this->stopWaitingRules((string) $draftRow['identifier']);
                }

                // Nothing should refer to the draft, but Exponential makes sure of it too
                $this->connection->executeStatement('UPDATE explayouts_rule SET enabled = 0 WHERE layout_id = ?', [$draftId]);
                $this->connection->executeStatement(
                    'UPDATE explayouts_zone SET linked_layout_id = NULL, linked_zone_identifier = NULL WHERE linked_layout_id = ?',
                    [$draftId],
                );

                $this->deleteContent($draftRow);
                $this->connection->delete('explayouts_layout', ['id' => $draftId]);
            },
        );
    }

    /**
     * @param array<string, mixed> $values
     */
    public function updateLayout(int $layoutId, array $values): void
    {
        $this->updateRow('explayouts_layout', $layoutId, $values);
    }

    /**
     * @param array<string, mixed> $blockRow
     * @param array<string, mixed> $values
     */
    public function updateBlock(array $blockRow, array $values): void
    {
        $this->updateRow('explayouts_block', (int) $blockRow['id'], $values);
    }

    /**
     * @param array<string, mixed> $blockRow
     * @param array<string, string> $parameters
     */
    public function updateBlockParameters(array $blockRow, array $parameters): void
    {
        $this->write(
            function () use ($blockRow, $parameters): void {
                $blockId = (int) $blockRow['id'];
                $this->lockLayout((int) $blockRow['layout_id']);

                $storedIds = array_column($this->fetchRows('explayouts_block_parameter', 'block_id', [$blockId]), 'id', 'name');

                foreach ($parameters as $name => $value) {
                    isset($storedIds[$name]) ?
                        $this->connection->update('explayouts_block_parameter', ['value' => $value], ['id' => (int) $storedIds[$name]]) :
                        $this->connection->insert('explayouts_block_parameter', ['block_id' => $blockId, 'name' => $name, 'value' => $value]);
                }

                // MySQL can shorten a value which is too long without an error
                $storedValues = array_column($this->fetchRows('explayouts_block_parameter', 'block_id', [$blockId]), 'value', 'name');
                foreach ($parameters as $name => $value) {
                    if (($storedValues[$name] ?? null) !== $value) {
                        throw ReadOnlyStorageException::cannotStore(sprintf('the database cannot hold the value of "%s"', $name));
                    }
                }
            },
        );
    }

    /**
     * Stores the settings of a block and of its items, together with the copy for older versions of the extension.
     *
     * @param array<string, mixed> $blockRow
     * @param array<string, mixed> $values
     * @param array<int, array<string, mixed>> $itemValues Values by the ID of the item
     * @param string|null $copy The copy, or null if there must not be one
     */
    public function updateBlockSettings(array $blockRow, array $values, array $itemValues, ?string $copy): void
    {
        $this->write(
            function () use ($blockRow, $values, $itemValues, $copy): void {
                $blockId = (int) $blockRow['id'];
                $this->lockLayout((int) $blockRow['layout_id']);

                if (count($values) > 0) {
                    $this->updateRow('explayouts_block', $blockId, $values);
                }

                foreach ($itemValues as $itemId => $columns) {
                    $this->updateRow('explayouts_collection_item', $itemId, $columns);
                }

                $copy !== null ?
                    $this->updateBlockParameters($blockRow, [BlockSettings::PARAMETER => $copy]) :
                    $this->connection->delete('explayouts_block_parameter', ['block_id' => $blockId, 'name' => BlockSettings::PARAMETER]);
            },
        );
    }

    /**
     * Makes changes to the blocks of the layout while nobody else can change it. What the changes depend on has to be
     * read inside of the closure, as others can change the layout before that.
     *
     * @param \Closure(): void $changes
     */
    public function changeBlocks(int $layoutId, Closure $changes): void
    {
        $this->write(
            function () use ($layoutId, $changes): void {
                $this->lockLayout($layoutId);
                $this->gateway->reset();

                $changes();
            },
        );
    }

    /**
     * Creates a block of the draft and returns its ID.
     *
     * @param array<string, mixed> $values
     * @param array<string, string> $parameters
     */
    public function createBlock(array $values, array $parameters): int
    {
        if ($this->hasUuids()) {
            $values['uuid'] = Uuid::v4()->toString();
        }

        $blockId = $this->insertCopy('explayouts_block', ['status' => Gateway::STATUS_DRAFT, 'position' => 0] + $values, []);
        $this->checkRow('explayouts_block', $blockId, $values);
        $this->updateBlockParameters(['id' => $blockId, 'layout_id' => $values['layout_id']], $parameters);

        return $blockId;
    }

    /**
     * Copies the block with everything it has, also with the blocks which are in it, and returns the ID of the copy.
     * The copies are blocks of their own.
     *
     * @param array<string, mixed> $blockRow
     * @param array<string, mixed> $values Zone, parent and placeholder of the copy
     */
    public function copyBlock(array $blockRow, array $values): int
    {
        $blockIds = [];
        foreach ($this->loadSubtrees([$blockRow], (int) $blockRow['status']) as $row) {
            $rowValues = count($blockIds) === 0 ?
                $values :
                ['zone_id' => $values['zone_id'], 'parent_id' => $blockIds[(int) $row['parent_id']]];

            if (isset($row['uuid'])) {
                $rowValues['uuid'] = Uuid::v4()->toString();
            }

            $blockIds[(int) $row['id']] = $this->insertCopy('explayouts_block', $row, $rowValues);
        }

        $this->copyBlockData($blockIds, (int) $blockRow['status']);

        return $blockIds[(int) $blockRow['id']];
    }

    /**
     * Moves the block, and the blocks which are in it.
     *
     * @param array<string, mixed> $blockRow
     * @param array<string, mixed> $values Zone, parent and placeholder of the block
     */
    public function moveBlock(array $blockRow, array $values): void
    {
        foreach (array_keys($this->loadSubtrees([$blockRow], (int) $blockRow['status'])) as $blockId) {
            $this->connection->update(
                'explayouts_block',
                $blockId === (int) $blockRow['id'] ? $values : ['zone_id' => $values['zone_id']],
                ['id' => $blockId],
            );
        }
    }

    /**
     * Deletes the block with everything it has, also with the blocks which are in it.
     *
     * @param array<string, mixed> $blockRow
     */
    public function deleteBlock(array $blockRow): void
    {
        $blockIds = array_keys($this->loadSubtrees([$blockRow], (int) $blockRow['status']));

        $this->deleteBlockData($blockIds);
        $this->deleteRows('explayouts_block', 'id', $blockIds);
    }

    /**
     * Gives the block of the draft everything which the published one has. It stays at its place, with the blocks
     * which are in it.
     *
     * @param array<string, mixed> $blockRow
     * @param array<string, mixed> $publishedRow
     */
    public function restoreBlock(array $blockRow, array $publishedRow): void
    {
        $values = $publishedRow;
        foreach (['id', 'uuid', 'layout_id', 'zone_id', 'parent_id', 'placeholder', 'position', 'status'] as $column) {
            unset($values[$column]);
        }

        $blockId = (int) $blockRow['id'];
        $this->connection->update('explayouts_block', $values, ['id' => $blockId]);
        $this->deleteBlockData([$blockId]);
        $this->copyBlockData([(int) $publishedRow['id'] => $blockId], Gateway::STATUS_DRAFT);
    }

    /**
     * @param array<int, array<string, mixed>> $blockRows Blocks which are shown together, in the order they should have
     */
    public function orderBlocks(array $blockRows): void
    {
        foreach (array_values($blockRows) as $position => $blockRow) {
            $this->connection->update('explayouts_block', ['position' => $position], ['id' => (int) $blockRow['id']]);
        }
    }

    /**
     * Stores the translations of parameters. Those without a value are deleted, as Exponential then shows the main
     * language.
     *
     * @param array<string, mixed> $blockRow
     * @param array<string, string> $translations
     */
    public function updateBlockTranslations(array $blockRow, string $languageCode, array $translations): void
    {
        $this->write(
            function () use ($blockRow, $languageCode, $translations): void {
                $blockId = (int) $blockRow['id'];
                $this->lockLayout((int) $blockRow['layout_id']);

                $mainValues = array_column($this->fetchRows('explayouts_block_parameter', 'block_id', [$blockId]), 'value', 'name');

                foreach ($translations as $name => $value) {
                    $key = ['block_id' => $blockId, 'name' => $name, 'language_code' => $languageCode];
                    $this->connection->delete('explayouts_block_parameter_translation', $key);

                    if ($value === '') {
                        continue;
                    }

                    // Exponential shows a translation as outdated if the main text is not the one with this hash
                    $row = ['value' => $value, 'source_hash' => sha1((string) ($mainValues[$name] ?? '')), 'outdated' => 0, 'modified' => time()];
                    $this->checkRow(
                        'explayouts_block_parameter_translation',
                        $this->insertCopy('explayouts_block_parameter_translation', $key + $row, []),
                        ['value' => $value],
                    );
                }
            },
        );
    }

    /**
     * Creates the collection of a block of the draft, without items.
     */
    public function createCollection(int $blockId, int $offset, int $limit): int
    {
        return $this->insertCopy(
            'explayouts_collection',
            [
                'block_id' => $blockId,
                'collection_type' => 'manual',
                'offset_value' => $offset,
                'limit_value' => $limit,
                'status' => Gateway::STATUS_DRAFT,
            ],
            [],
        );
    }

    /**
     * @param array<string, mixed> $values
     */
    public function updateCollection(int $collectionId, array $values): void
    {
        $this->connection->update('explayouts_collection', $values, ['id' => $collectionId]);
        $this->gateway->reset();
    }

    /**
     * Makes the query the source of the collection. Exponential knows a single query for each collection.
     *
     * @param array<string, mixed> $parameters
     */
    public function storeQuery(int $collectionId, string $type, array $parameters): void
    {
        $values = ['query_type' => $type, 'parameters' => (string) json_encode((object) $parameters)];

        $queryId = $this->getIds($this->fetchRows('explayouts_collection_query', 'collection_id', [$collectionId]))[0] ?? null;
        if ($queryId !== null) {
            $this->connection->update('explayouts_collection_query', $values, ['id' => $queryId]);
        } else {
            $queryId = $this->insertCopy('explayouts_collection_query', ['collection_id' => $collectionId] + $values, []);
        }

        $this->checkRow('explayouts_collection_query', $queryId, $values);
        $this->updateCollection($collectionId, ['collection_type' => 'dynamic']);
    }

    /**
     * Makes the items picked by hand the source of the collection.
     */
    public function deleteQuery(int $collectionId): void
    {
        $this->deleteRows('explayouts_collection_query', 'collection_id', [$collectionId]);
        $this->updateCollection($collectionId, ['collection_type' => 'manual']);
    }

    /**
     * Adds an item to the collection and returns its ID. The position is set together with those of the other items.
     */
    public function createItem(int $collectionId, string $valueType, int $valueId): int
    {
        $itemId = $this->insertCopy(
            'explayouts_collection_item',
            ['collection_id' => $collectionId, 'position' => 0, 'value_type' => $valueType, 'value_id' => $valueId, 'item_type' => 'manual'],
            [],
        );
        $this->gateway->reset();

        return $itemId;
    }

    /**
     * @param array<int, int> $positions Positions by the ID of the item
     */
    public function updateItemPositions(array $positions): void
    {
        foreach ($positions as $itemId => $position) {
            $this->connection->update('explayouts_collection_item', ['position' => $position], ['id' => $itemId]);
        }

        $this->gateway->reset();
    }

    /**
     * @param int[] $itemIds
     */
    public function deleteItems(array $itemIds): void
    {
        $this->deleteRows('explayouts_collection_item', 'id', $itemIds);
        $this->gateway->reset();
    }

    /**
     * Exponential activates the rules which wait for the layout after it checks the other rules of the page. It does
     * so for a layout which is published here too, if its version looks for such layouts.
     */
    private function refuseWaitingRules(string $identifier): void
    {
        $isRead = $this->changeNotifier->isRead();
        if ($isRead && $this->changeNotifier->isUpToDate()) {
            return;
        }

        foreach ($this->gateway->loadRules() as $ruleRow) {
            if ((int) $ruleRow['enabled'] === 0 && (string) ($ruleRow['activate_with_layout'] ?? '') === $identifier) {
                throw ReadOnlyStorageException::cannotStore(
                    sprintf(
                        $isRead ?
                            'mapping %d is waiting for this layout, but Exponential did not react to the last published layout yet. It does so with the next request which it serves' :
                            'mapping %d is waiting for this layout and is activated only when the layout is published in Exponential. A newer version of its extension "explayouts" activates it from here too',
                        $ruleRow['id'],
                    ),
                );
            }
        }
    }

    /**
     * Mappings do not wait for a layout which was deleted, as another one can get its identifier.
     */
    private function stopWaitingRules(string $identifier): void
    {
        foreach ($this->gateway->loadRules() as $ruleRow) {
            if ($identifier !== '' && (string) ($ruleRow['activate_with_layout'] ?? '') === $identifier) {
                $this->connection->update('explayouts_rule', ['activate_with_layout' => ''], ['id' => (int) $ruleRow['id']]);
            }
        }
    }

    /**
     * The draft of a layout which was never published becomes the published layout, with the same IDs.
     */
    private function publishFirstDraft(int $layoutId): void
    {
        $this->connection->update('explayouts_layout', ['status' => Gateway::STATUS_PUBLISHED, 'modified' => time()], ['id' => $layoutId]);

        $zoneIds = $this->getIds($this->fetchRows('explayouts_zone', 'layout_id', [$layoutId]));
        $blockRows = $this->fetchRows('explayouts_block', 'zone_id', $zoneIds);
        $this->addMissingUuids($blockRows);

        foreach (['explayouts_zone' => $zoneIds, 'explayouts_block' => $this->getIds($blockRows)] as $table => $ids) {
            foreach ($ids as $id) {
                $this->connection->update($table, ['status' => Gateway::STATUS_PUBLISHED], ['id' => $id]);
            }
        }
    }

    /**
     * Returns if the zone is not linked, or linked to a zone of a layout which is published and shared.
     *
     * @param array<string, mixed> $zoneRow
     */
    private function isLinkValid(array $zoneRow): bool
    {
        $layoutId = (int) ($zoneRow['linked_layout_id'] ?? 0);
        $zoneIdentifier = (string) ($zoneRow['linked_zone_identifier'] ?? '');
        if ($layoutId <= 0 || $zoneIdentifier === '') {
            return true;
        }

        $layoutRow = $this->fetchRows('explayouts_layout', 'id', [$layoutId])[0] ?? null;

        return $layoutRow !== null
            && (int) $layoutRow['status'] === Gateway::STATUS_PUBLISHED
            && (bool) ($layoutRow['shared'] ?? false)
            && $this->gateway->loadLayoutZone($layoutId, $zoneIdentifier, Gateway::STATUS_PUBLISHED) !== null;
    }

    /**
     * Returns the blocks with every container before the blocks which are in it. Blocks without their container are
     * left out.
     *
     * @param array<int, array<string, mixed>> $blockRows
     *
     * @return array<int, array<string, mixed>>
     */
    private function sortByParent(array $blockRows): array
    {
        $childRows = [];
        foreach ($blockRows as $blockRow) {
            $childRows[max(0, (int) $blockRow['parent_id'])][] = $blockRow;
        }

        $sortedRows = $childRows[0] ?? [];
        for ($i = 0; $i < count($sortedRows); ++$i) {
            $sortedRows = [...$sortedRows, ...$childRows[(int) $sortedRows[$i]['id']] ?? []];
        }

        return $sortedRows;
    }

    /**
     * Returns the zones of the layout and the blocks in them.
     *
     * @param array<string, mixed> $layoutRow
     *
     * @return array{array<int, array<string, mixed>>, array<int, array<string, mixed>>}
     */
    private function loadContent(array $layoutRow): array
    {
        $status = (int) $layoutRow['status'];
        $zoneRows = $this->filterStatus(
            $this->fetchRows('explayouts_zone', 'layout_id', [(int) $layoutRow['id']], 'position ASC, id ASC'),
            $status,
        );

        return [$zoneRows, $this->loadBlockTree($zoneRows, $status)];
    }

    /**
     * Copies the zones, with their links and their blocks, to the layout which does not have any.
     *
     * @param array<int, array<string, mixed>> $zoneRows
     * @param array<int, array<string, mixed>> $blockRows Containers are before the blocks which are in them
     * @param bool $isNewLayout If the copies are blocks of their own
     */
    private function copyContent(array $zoneRows, array $blockRows, int $targetLayoutId, int $targetStatus, bool $isNewLayout = false): void
    {
        if (!$isNewLayout) {
            $this->addMissingUuids($blockRows);
        }

        $zoneIds = [];
        foreach ($zoneRows as $zoneRow) {
            $zoneId = (int) $zoneRow['id'];

            // A zone is linked only if both the layout and the zone are set
            if ((int) ($zoneRow['linked_layout_id'] ?? 0) <= 0 || (string) ($zoneRow['linked_zone_identifier'] ?? '') === '') {
                unset($zoneRow['linked_layout_id'], $zoneRow['linked_zone_identifier']);
            }

            $zoneIds[$zoneId] = $this->insertCopy('explayouts_zone', $zoneRow, ['layout_id' => $targetLayoutId, 'status' => $targetStatus]);
        }

        $blockIds = [];
        $blockZoneIds = [];
        foreach ($blockRows as $blockRow) {
            $blockId = (int) $blockRow['id'];
            $parentId = (int) $blockRow['parent_id'];

            // Nested blocks belong to the zone of their container
            $blockZoneIds[$blockId] = $parentId > 0 ? $blockZoneIds[$parentId] : $zoneIds[(int) $blockRow['zone_id']];

            if ($isNewLayout && isset($blockRow['uuid'])) {
                $blockRow['uuid'] = Uuid::v4()->toString();
            }

            $blockIds[$blockId] = $this->insertCopy(
                'explayouts_block',
                $blockRow,
                [
                    'layout_id' => $targetLayoutId,
                    'zone_id' => $blockZoneIds[$blockId],
                    'parent_id' => $parentId > 0 ? $blockIds[$parentId] : 0,
                    'placeholder' => $parentId > 0 ? $blockRow['placeholder'] : '',
                    'status' => $targetStatus,
                ],
            );
        }

        $this->copyBlockData($blockIds, $targetStatus);
    }

    /**
     * Copies the parameters, their translations and the collections of blocks.
     *
     * @param array<int, int> $blockIds IDs of the copies by the ID of the source block
     */
    private function copyBlockData(array $blockIds, int $targetStatus): void
    {
        $sourceBlockIds = array_keys($blockIds);
        $this->copyRows('explayouts_block_parameter', $this->fetchRows('explayouts_block_parameter', 'block_id', $sourceBlockIds), 'block_id', $blockIds);
        $this->copyRows('explayouts_block_parameter_translation', $this->gateway->loadBlockTranslationRows($sourceBlockIds), 'block_id', $blockIds);

        $collectionIds = $this->copyRows(
            'explayouts_collection',
            $this->fetchRows('explayouts_collection', 'block_id', $sourceBlockIds),
            'block_id',
            $blockIds,
            ['status' => $targetStatus],
        );

        foreach (['explayouts_collection_query', 'explayouts_collection_item'] as $table) {
            $this->copyRows($table, $this->fetchRows($table, 'collection_id', array_keys($collectionIds)), 'collection_id', $collectionIds);
        }
    }

    /**
     * Deletes the zones of the layout with everything that belongs to them.
     *
     * @param array<string, mixed> $layoutRow
     */
    private function deleteContent(array $layoutRow): void
    {
        $status = (int) $layoutRow['status'];
        $zoneIds = $this->getIds($this->filterStatus($this->fetchRows('explayouts_zone', 'layout_id', [(int) $layoutRow['id']]), $status));
        $blockIds = $this->getIds($this->filterStatus($this->fetchRows('explayouts_block', 'zone_id', $zoneIds), $status));

        $this->deleteBlockData($blockIds);
        $this->deleteRows('explayouts_block', 'id', $blockIds);
        $this->deleteRows('explayouts_zone', 'id', $zoneIds);
    }

    /**
     * Deletes the parameters, their translations and the collections of blocks.
     *
     * @param int[] $blockIds
     */
    private function deleteBlockData(array $blockIds): void
    {
        $collectionIds = $this->getIds($this->fetchRows('explayouts_collection', 'block_id', $blockIds));

        $this->deleteRows('explayouts_collection_item', 'collection_id', $collectionIds);
        $this->deleteRows('explayouts_collection_query', 'collection_id', $collectionIds);
        $this->deleteRows('explayouts_collection', 'id', $collectionIds);

        $translationRows = $this->gateway->loadBlockTranslationRows($blockIds);
        if (count($translationRows) > 0) {
            $this->deleteRows('explayouts_block_parameter_translation', 'id', $this->getIds($translationRows));
        }

        $this->deleteRows('explayouts_block_parameter', 'block_id', $blockIds);
    }

    /**
     * Returns the blocks and all of the blocks which are in them by their ID, every container before the blocks which
     * are in it.
     *
     * @param array<int, array<string, mixed>> $levelRows
     *
     * @return array<int, array<string, mixed>>
     */
    private function loadSubtrees(array $levelRows, int $status): array
    {
        $blockRows = [];
        while (count($levelRows) > 0) {
            foreach ($levelRows as $blockRow) {
                $blockRows[(int) $blockRow['id']] = $blockRow;
            }

            $levelRows = array_filter(
                $this->filterStatus(
                    $this->fetchRows('explayouts_block', 'parent_id', $this->getIds($levelRows), 'position ASC, id ASC'),
                    $status,
                ),
                static fn (array $blockRow): bool => !isset($blockRows[(int) $blockRow['id']]),
            );
        }

        return $blockRows;
    }

    /**
     * Returns if blocks have a UUID, which they do not have in older versions of the extension.
     */
    private function hasUuids(): bool
    {
        $blockRow = $this->connection->executeQuery(
            $this->connection->getDatabasePlatform()->modifyLimitQuery('SELECT * FROM explayouts_block ORDER BY id DESC', 1),
        )->fetchAssociative();

        return $blockRow === false || array_key_exists('uuid', $blockRow);
    }

    /**
     * Returns the blocks of provided zones, every container before the blocks which are in it.
     *
     * @param array<int, array<string, mixed>> $zoneRows
     *
     * @return array<int, array<string, mixed>>
     */
    private function loadBlockTree(array $zoneRows, int $status): array
    {
        $zoneBlockRows = $this->filterStatus(
            $this->fetchRows('explayouts_block', 'zone_id', $this->getIds($zoneRows), 'position ASC, id ASC'),
            $status,
        );

        $levelRows = [];
        foreach ($zoneBlockRows as $blockRow) {
            if ((int) $blockRow['parent_id'] <= 0) {
                $levelRows[] = $blockRow;
            }
        }

        $blockRows = $this->loadSubtrees($levelRows, $status);

        foreach ($zoneBlockRows as $blockRow) {
            if (!isset($blockRows[(int) $blockRow['id']])) {
                throw ReadOnlyStorageException::cannotStore(
                    sprintf('block %d is inside of a container which does not exist any more and would be lost', $blockRow['id']),
                );
            }
        }

        return array_values($blockRows);
    }

    /**
     * Blocks made by older versions of the extension do not have a UUID. Exponential adds it to the source before it
     * copies the block, so the block is the same one in the draft and in the published layout.
     *
     * @param array<int, array<string, mixed>> $blockRows
     */
    private function addMissingUuids(array &$blockRows): void
    {
        foreach ($blockRows as &$blockRow) {
            // The column does not exist in older versions of the extension
            if (array_key_exists('uuid', $blockRow) && (string) $blockRow['uuid'] === '') {
                $blockRow['uuid'] = Uuid::v4()->toString();
                $this->connection->update('explayouts_block', ['uuid' => $blockRow['uuid']], ['id' => (int) $blockRow['id']]);
            }
        }
    }

    /**
     * Holds back others who want to change the same layout until the end of the transaction.
     */
    private function lockLayout(int $layoutId): void
    {
        $this->connection->executeStatement('UPDATE explayouts_layout SET modified = modified WHERE id = ?', [$layoutId]);
    }

    /**
     * @param array<int, array<string, mixed>> $rows
     * @param array<int, int> $newIds IDs of copied rows to which the rows belong, by the ID of the source row
     * @param array<string, mixed> $values
     *
     * @return array<int, int> IDs of new rows by the ID of the source row
     */
    private function copyRows(string $table, array $rows, string $column, array $newIds, array $values = []): array
    {
        $ids = [];
        foreach ($rows as $row) {
            $ids[(int) $row['id']] = $this->insertCopy($table, $row, [$column => $newIds[(int) $row[$column]]] + $values);
        }

        return $ids;
    }

    /**
     * @param array<int, array<string, mixed>> $rows
     *
     * @return array<int, array<string, mixed>>
     */
    private function filterStatus(array $rows, int $status): array
    {
        $filteredRows = [];
        foreach ($rows as $row) {
            if ((int) $row['status'] === $status) {
                $filteredRows[] = $row;
            }
        }

        return $filteredRows;
    }

    /**
     * @param array<int, array<string, mixed>> $rows
     *
     * @return int[]
     */
    private function getIds(array $rows): array
    {
        return array_map(static fn (array $row): int => (int) $row['id'], $rows);
    }
}
