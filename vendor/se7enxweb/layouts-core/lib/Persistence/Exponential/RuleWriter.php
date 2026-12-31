<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use Closure;
use Doctrine\DBAL\Connection;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;

use function array_diff_key;
use function array_filter;
use function array_key_exists;
use function array_keys;
use function array_map;
use function count;
use function json_encode;
use function sha1;
use function sprintf;

use const ARRAY_FILTER_USE_BOTH;
use const JSON_THROW_ON_ERROR;

/**
 * Writes the mappings of Exponential Layouts, in the same way in which its own editor writes them.
 *
 * What can be seen on the pages is changed only when a draft is published, a mapping is enabled, disabled, moved in the
 * order or deleted. Exponential is told about each of these changes.
 *
 * @internal
 */
final class RuleWriter
{
    use RowWriterTrait;

    public function __construct(
        Connection $connection,
        Gateway $gateway,
        private RuleDraftStorage $draftStorage,
        private ChangeNotifier $changeNotifier,
        ?RowInserterInterface $rowInserter = null,
    ) {
        $this->connection = $connection;
        $this->gateway = $gateway;
        $this->rowInserter = $rowInserter ?? new RowInserter($connection);
    }

    /**
     * Makes the draft of a new mapping and returns its temporary ID.
     */
    public function createNewDraft(int $layoutId, int $priority, bool $isEnabled): int
    {
        $ruleId = $this->draftStorage->createTemporaryId();
        $this->write(
            function () use ($ruleId, $layoutId, $priority, $isEnabled): void {
                $this->draftStorage->save(
                    $ruleId,
                    ['layout_id' => $layoutId, 'priority' => $priority, 'enabled' => $isEnabled ? 1 : 0, 'targets' => [], 'conditions' => [], 'state' => null],
                );
            },
        );

        return $ruleId;
    }

    public function createDraft(int $ruleId): void
    {
        $this->write(
            function () use ($ruleId): void {
                $this->lockRule($ruleId);
                $ruleRow = $this->gateway->loadRule($ruleId);
                if ($ruleRow === null) {
                    throw ReadOnlyStorageException::notSaved(sprintf('mapping %d was deleted in the meantime', $ruleId));
                }

                [$targetRows, $conditionRows] = $this->loadParts($ruleId);
                $this->draftStorage->save(
                    $ruleId,
                    [
                        'layout_id' => (int) $ruleRow['layout_id'],
                        'priority' => (int) $ruleRow['priority'],
                        'enabled' => (int) $ruleRow['enabled'],
                        'targets' => $targetRows,
                        'conditions' => $conditionRows,
                        'state' => $this->getState($ruleRow, $targetRows, $conditionRows),
                    ],
                );
            },
        );
    }

    /**
     * Changes the draft while nobody else can change it.
     *
     * @param \Closure(array<string, mixed>): array<string, mixed> $change
     */
    public function changeDraft(int $ruleId, Closure $change): void
    {
        $this->write(
            function () use ($ruleId, $change): void {
                $this->draftStorage->lock($ruleId);
                $draft = $this->draftStorage->load($ruleId);
                if ($draft === null) {
                    throw ReadOnlyStorageException::notSaved('the draft of the mapping was published or discarded in the meantime');
                }

                $this->draftStorage->save($ruleId, $change($draft));
            },
        );
    }

    public function deleteDraft(int $ruleId): void
    {
        $this->write(fn () => $this->draftStorage->delete($ruleId));
    }

    /**
     * Publishes the draft, deletes it, and returns the ID which the mapping has from now on.
     */
    public function publish(int $ruleId): int
    {
        $publishedId = $ruleId;
        $this->write(
            function () use ($ruleId, &$publishedId): void {
                $this->lockRule($ruleId);
                $this->draftStorage->lock($ruleId);
                $draft = $this->draftStorage->load($ruleId);
                if ($draft === null) {
                    throw ReadOnlyStorageException::notSaved('the draft of the mapping was published or discarded in the meantime');
                }

                if ((int) $draft['layout_id'] > 0 && $this->gateway->loadLayout((int) $draft['layout_id']) === null) {
                    throw ReadOnlyStorageException::notSaved('the layout of the mapping was deleted in the meantime. Select another one');
                }

                if ($draft['state'] === null) {
                    $publishedId = $this->insertCopy(
                        'explayouts_rule',
                        ['layout_id' => (int) $draft['layout_id'], 'priority' => (int) $draft['priority'], 'enabled' => (int) $draft['enabled']],
                        [],
                    );
                } else {
                    $this->checkState($ruleId, (string) $draft['state']);
                    $this->connection->update('explayouts_rule', ['layout_id' => (int) $draft['layout_id']], ['id' => $ruleId]);
                }

                [$targetRows, $conditionRows] = $this->loadParts($publishedId);
                $this->storeParts('explayouts_rule_target', $publishedId, $targetRows, $draft['targets']);
                $this->storeParts('explayouts_rule_condition', $publishedId, $conditionRows, $draft['conditions']);

                $this->draftStorage->delete($ruleId);
                $this->changeNotifier->rulesChanged();
            },
        );

        return $publishedId;
    }

    /**
     * Makes a mapping of its own with everything which the provided one has, and returns its ID. The copy does not wait
     * for a layout.
     */
    public function copy(int $ruleId): int
    {
        $copyId = 0;
        $this->write(
            function () use ($ruleId, &$copyId): void {
                $this->lockRule($ruleId);
                $ruleRow = $this->gateway->loadRule($ruleId);
                if ($ruleRow === null) {
                    throw ReadOnlyStorageException::notSaved(sprintf('mapping %d was deleted in the meantime', $ruleId));
                }

                // The column does not exist in older versions of the extension
                $copyId = $this->insertCopy(
                    'explayouts_rule',
                    $ruleRow,
                    array_key_exists('activate_with_layout', $ruleRow) ? ['activate_with_layout' => ''] : [],
                );

                [$targetRows, $conditionRows] = $this->loadParts($ruleId);
                foreach (['explayouts_rule_target' => $targetRows, 'explayouts_rule_condition' => $conditionRows] as $table => $rows) {
                    foreach ($rows as $row) {
                        $this->insertCopy($table, $row, ['rule_id' => $copyId]);
                    }
                }

                $this->changeNotifier->rulesChanged();
            },
        );

        return $copyId;
    }

    /**
     * @param array<string, int> $values Priority of the mapping, or if it is enabled
     */
    public function update(int $ruleId, array $values): void
    {
        $this->write(
            function () use ($ruleId, $values): void {
                $this->lockRule($ruleId);
                $ruleRow = $this->gateway->loadRule($ruleId);
                if ($ruleRow === null) {
                    throw ReadOnlyStorageException::notSaved(sprintf('mapping %d was deleted in the meantime', $ruleId));
                }

                $changedValues = array_filter($values, static fn (int $value, string $column): bool => (int) $ruleRow[$column] !== $value, ARRAY_FILTER_USE_BOTH);
                if (count($changedValues) === 0) {
                    return;
                }

                $this->connection->update('explayouts_rule', $changedValues, ['id' => $ruleId]);
                $this->changeNotifier->rulesChanged();
            },
        );
    }

    /**
     * Deletes the mapping together with its draft.
     */
    public function delete(int $ruleId): void
    {
        $this->write(
            function () use ($ruleId): void {
                $this->draftStorage->delete($ruleId);
                if ($this->gateway->loadRule($ruleId) === null) {
                    return;
                }

                $this->deleteRows('explayouts_rule_target', 'rule_id', [$ruleId]);
                $this->deleteRows('explayouts_rule_condition', 'rule_id', [$ruleId]);
                $this->deleteRows('explayouts_rule', 'id', [$ruleId]);
                $this->changeNotifier->rulesChanged();
            },
        );
    }

    /**
     * Refuses to publish a draft over a change which was made in Exponential after the draft was made.
     */
    private function checkState(int $ruleId, string $state): void
    {
        $ruleRow = $this->gateway->loadRule($ruleId);
        if ($ruleRow === null) {
            throw ReadOnlyStorageException::notSaved(sprintf('mapping %d was deleted after you began to edit it', $ruleId));
        }

        if ($this->getState($ruleRow, ...$this->loadParts($ruleId)) !== $state) {
            throw ReadOnlyStorageException::notSaved(
                sprintf('mapping %d was changed by somebody else after you began to edit it. Discard your changes to see the current ones', $ruleId),
            );
        }
    }

    /**
     * The state has what a draft changes. The priority of a mapping and if it is enabled are changed without a draft.
     *
     * @param array<string, mixed> $ruleRow
     * @param array<int, array<string, mixed>> $targetRows
     * @param array<int, array<string, mixed>> $conditionRows
     */
    private function getState(array $ruleRow, array $targetRows, array $conditionRows): string
    {
        return sha1(
            json_encode(
                [
                    (int) $ruleRow['layout_id'],
                    (string) ($ruleRow['activate_with_layout'] ?? ''),
                    array_map(static fn (array $row): array => [(string) $row['target_type'], (string) $row['target_value']], $targetRows),
                    array_map(static fn (array $row): array => [(string) $row['condition_type'], (string) $row['condition_value']], $conditionRows),
                ],
                JSON_THROW_ON_ERROR,
            ),
        );
    }

    /**
     * @return array{array<int, array<string, mixed>>, array<int, array<string, mixed>>} Targets and conditions
     */
    private function loadParts(int $ruleId): array
    {
        return [$this->gateway->loadRuleTargets($ruleId), $this->gateway->loadRuleConditions([$ruleId])[$ruleId] ?? []];
    }

    /**
     * Rows which the draft did not change stay as they are.
     *
     * @param array<int, array<string, mixed>> $rows
     * @param array<int, array<string, mixed>> $draftRows
     */
    private function storeParts(string $table, int $ruleId, array $rows, array $draftRows): void
    {
        $unusedRows = [];
        foreach ($rows as $row) {
            $unusedRows[(int) $row['id']] = $row;
        }

        // Exponential writes unchanged rows again under other IDs. The draft then has IDs which do not exist any more
        foreach ($draftRows as $draftRow) {
            $id = (int) $draftRow['id'];
            $values = array_diff_key($draftRow, ['id' => 0, 'rule_id' => 0]);

            if (isset($unusedRows[$id])) {
                $this->connection->update($table, $values, ['id' => $id]);
                unset($unusedRows[$id]);
            } else {
                $id = $this->insertCopy($table, $values, ['rule_id' => $ruleId]);
            }

            $this->checkRow($table, $id, $values);
        }

        if (count($unusedRows) > 0) {
            $this->deleteRows($table, 'id', array_keys($unusedRows));
        }
    }

    /**
     * Holds back others who want to change the same mapping until the end of the transaction.
     */
    private function lockRule(int $ruleId): void
    {
        if (!RuleDraftStorage::isTemporaryId($ruleId)) {
            $this->connection->executeStatement('UPDATE explayouts_rule SET priority = priority WHERE id = ?', [$ruleId]);
        }

        $this->gateway->reset();
    }
}
