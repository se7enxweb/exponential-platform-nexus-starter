<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential\Handler;

use Netgen\Layouts\Exception\BadStateException;
use Netgen\Layouts\Exception\NotFoundException;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\IdentifierMap;
use Netgen\Layouts\Persistence\Exponential\LayoutLoader;
use Netgen\Layouts\Persistence\Exponential\LayoutVersionRows;
use Netgen\Layouts\Persistence\Exponential\LayoutWriter;
use Netgen\Layouts\Persistence\Exponential\LocaleMapper;
use Netgen\Layouts\Persistence\Exponential\UuidFactory;
use Netgen\Layouts\Persistence\Handler\LayoutHandlerInterface;
use Netgen\Layouts\Persistence\Handler\LayoutPublishHandlerInterface;
use Netgen\Layouts\Persistence\Values\Layout\Layout;
use Netgen\Layouts\Persistence\Values\Layout\LayoutCopyStruct;
use Netgen\Layouts\Persistence\Values\Layout\LayoutCreateStruct;
use Netgen\Layouts\Persistence\Values\Layout\LayoutUpdateStruct;
use Netgen\Layouts\Persistence\Values\Layout\Zone;
use Netgen\Layouts\Persistence\Values\Layout\ZoneCreateStruct;
use Netgen\Layouts\Persistence\Values\Layout\ZoneUpdateStruct;
use Netgen\Layouts\Persistence\Values\Status;
use Symfony\Component\Uid\Uuid;

use function array_column;
use function array_diff;
use function array_filter;
use function array_key_exists;
use function array_slice;
use function array_unique;
use function array_values;
use function count;
use function implode;
use function in_array;
use function mb_trim;
use function sprintf;
use function time;

/**
 * Reads the layouts made in Exponential Layouts from its own tables.
 *
 * Layouts can be created and copied. A draft can be made from a published layout or from an old version of it, renamed,
 * linked to zones of shared layouts, published and discarded. Other changes are refused.
 */
final class LayoutHandler implements LayoutHandlerInterface, LayoutPublishHandlerInterface
{
    public function __construct(
        private Gateway $gateway,
        private LayoutLoader $layoutLoader,
        private IdentifierMap $identifierMap,
        private ?LayoutWriter $layoutWriter = null,
        private ?LocaleMapper $localeMapper = null,
    ) {}

    public function loadLayout(int|string|Uuid $layoutId, Status $status): Layout
    {
        $layoutId = $layoutId instanceof Uuid ? $layoutId->toString() : $layoutId;
        $row = $this->layoutLoader->loadLayoutData($layoutId, $status);

        if ($row === null) {
            throw new NotFoundException('layout', $layoutId);
        }

        return $this->layoutLoader->mapLayouts([$row])[0];
    }

    public function loadZone(int|string|Uuid $layoutId, Status $status, string $identifier): Zone
    {
        $zones = $this->loadZones($layoutId, $status);

        if (!isset($zones[$identifier])) {
            throw new NotFoundException('zone', $identifier);
        }

        return $zones[$identifier];
    }

    public function loadLayouts(bool $includeDrafts = false, int $offset = 0, ?int $limit = null): array
    {
        return $this->mapLayouts($this->loadRows($includeDrafts, false), $offset, $limit);
    }

    public function getLayoutsCount(bool $includeDrafts = false): int
    {
        return count($this->loadRows($includeDrafts, false));
    }

    public function loadSharedLayouts(bool $includeDrafts = false, int $offset = 0, ?int $limit = null): array
    {
        return $this->mapLayouts($this->loadRows($includeDrafts, true), $offset, $limit);
    }

    public function getSharedLayoutsCount(bool $includeDrafts = false): int
    {
        return count($this->loadRows($includeDrafts, true));
    }

    public function loadAllLayouts(bool $includeDrafts = false, int $offset = 0, ?int $limit = null): array
    {
        return $this->mapLayouts($this->loadRows($includeDrafts), $offset, $limit);
    }

    public function getAllLayoutsCount(bool $includeDrafts = false): int
    {
        return count($this->loadRows($includeDrafts));
    }

    public function loadRelatedLayouts(Layout $sharedLayout): array
    {
        return $this->mapLayouts($this->loadRelatedRows($sharedLayout));
    }

    public function getRelatedLayoutsCount(Layout $sharedLayout): int
    {
        return count($this->loadRelatedRows($sharedLayout));
    }

    public function layoutExists(int|string|Uuid $layoutId, ?Status $status = null): bool
    {
        foreach ($status !== null ? [$status] : [Status::Published, Status::Draft] as $layoutStatus) {
            if ($this->layoutLoader->loadLayoutData($layoutId, $layoutStatus) !== null) {
                return true;
            }
        }

        return false;
    }

    public function loadLayoutZones(Layout $layout): array
    {
        return $this->loadZones($layout->id, $layout->status);
    }

    public function layoutNameExists(string $name, int|string|Uuid|null $excludedLayoutId = null): bool
    {
        $rows = $this->gateway->loadLayouts();

        // Draft and published version of the layout have the same identifier, but different IDs
        $excludedUuid = $excludedLayoutId instanceof Uuid ? $excludedLayoutId->toString() : $excludedLayoutId;
        foreach ($rows as $row) {
            if ((int) $row['id'] === $excludedLayoutId) {
                $excludedUuid = UuidFactory::createForLayout((string) $row['identifier']);
            }
        }

        foreach ($rows as $row) {
            if ((string) $row['name'] === mb_trim($name) && UuidFactory::createForLayout((string) $row['identifier']) !== $excludedUuid) {
                return true;
            }
        }

        return false;
    }

    public function createLayout(LayoutCreateStruct $layoutCreateStruct): Layout
    {
        $layoutWriter = $this->getLayoutWriter();
        $uuid = $layoutCreateStruct->uuid ?? Uuid::v4()->toString();

        if ($layoutCreateStruct->status !== Status::Draft) {
            throw ReadOnlyStorageException::cannotStore('a new layout is a draft first');
        }

        if ($this->layoutExists($uuid)) {
            throw new BadStateException('uuid', 'Layout with provided UUID already exists.');
        }

        $descriptionValues = $this->getDescriptionValues($layoutCreateStruct->description, $this->gateway->hasLayoutDescription());

        if (!IdentifierMap::isExponentialLayoutType($layoutCreateStruct->type) && !$this->gateway->usesLayoutType($layoutCreateStruct->type)) {
            throw ReadOnlyStorageException::cannotStore(sprintf('the layout type "%s" is not known there', $layoutCreateStruct->type));
        }

        $languageCode = $this->localeMapper !== null ? $this->localeMapper->getLanguageCode($layoutCreateStruct->mainLocale) : null;
        if ($languageCode === null) {
            throw ReadOnlyStorageException::cannotStore(sprintf('the site does not have the language "%s"', $layoutCreateStruct->mainLocale));
        }

        $layoutId = $layoutWriter->createLayout(
            [
                'identifier' => UuidFactory::getLayoutIdentifier($uuid),
                'name' => mb_trim($layoutCreateStruct->name),
                'layout_type' => $layoutCreateStruct->type,
                'shared' => $layoutCreateStruct->isShared ? 1 : 0,
                'main_language_code' => $languageCode,
            ] + $descriptionValues,
        );

        return $this->loadLayout($layoutId, Status::Draft);
    }

    public function createLayoutTranslation(Layout $layout, string $locale, string $sourceLocale): Layout
    {
        throw ReadOnlyStorageException::cannotWrite('createLayoutTranslation');
    }

    public function setMainTranslation(Layout $layout, string $mainLocale): Layout
    {
        throw ReadOnlyStorageException::cannotWrite('setMainTranslation');
    }

    public function createZone(Layout $layout, ZoneCreateStruct $zoneCreateStruct): Zone
    {
        if ($layout->status !== Status::Draft) {
            throw ReadOnlyStorageException::cannotStore('only drafts can be changed');
        }

        $layoutRow = $this->loadLayoutRow($layout->id, Status::Draft);
        $identifier = $zoneCreateStruct->identifier;

        if (!IdentifierMap::isExponentialZone((string) $layoutRow['layout_type'], $identifier)) {
            throw ReadOnlyStorageException::cannotStore(sprintf('the layout type "%s" does not have the zone "%s" there', $layoutRow['layout_type'], $identifier));
        }

        $this->getLayoutWriter()->createZone(
            (int) $layoutRow['id'],
            $identifier,
            $this->getLinkValues($layoutRow, $zoneCreateStruct->linkedZone),
        );

        return $this->loadZone((int) $layoutRow['id'], Status::Draft, $identifier);
    }

    public function updateLayout(Layout $layout, LayoutUpdateStruct $layoutUpdateStruct): Layout
    {
        if ($layout->status !== Status::Draft) {
            throw ReadOnlyStorageException::cannotStore('only drafts can be changed');
        }

        $draftRow = $this->loadLayoutRow($layout->id, Status::Draft);
        $descriptionValues = $this->getDescriptionValues($layoutUpdateStruct->description, array_key_exists('description', $draftRow));

        $this->getLayoutWriter()->updateLayout(
            (int) $draftRow['id'],
            [
                'name' => mb_trim($layoutUpdateStruct->name ?? (string) $draftRow['name']),
                'modified' => $layoutUpdateStruct->modified ?? time(),
            ] + $descriptionValues,
        );

        return $this->loadLayout((int) $draftRow['id'], Status::Draft);
    }

    public function updateZone(Zone $zone, ZoneUpdateStruct $zoneUpdateStruct): Zone
    {
        if ($zoneUpdateStruct->linkedZone === null) {
            return $zone;
        }

        if ($zone->status !== Status::Draft) {
            throw ReadOnlyStorageException::cannotStore('only drafts can be changed');
        }

        $layoutId = (int) $this->loadLayoutRow($zone->layoutId, Status::Draft)['id'];

        $this->getLayoutWriter()->changeBlocks(
            $layoutId,
            function () use ($layoutId, $zone, $zoneUpdateStruct): void {
                $layoutRow = $this->loadLayoutRow($layoutId, Status::Draft);

                $this->getLayoutWriter()->updateZone(
                    (int) $this->loadZoneRow($layoutRow, $zone->identifier)['id'],
                    $this->getLinkValues($layoutRow, $zoneUpdateStruct->linkedZone instanceof Zone ? $zoneUpdateStruct->linkedZone : null),
                );
            },
        );

        return $this->loadZone($layoutId, Status::Draft, $zone->identifier);
    }

    public function copyLayout(Layout $layout, LayoutCopyStruct $layoutCopyStruct): Layout
    {
        if (!in_array($layout->status, [Status::Draft, Status::Published], true)) {
            throw ReadOnlyStorageException::cannotStore('an old version can only be copied after it was made the draft again');
        }

        $layoutRow = $this->loadLayoutRow($layout->id, $layout->status);
        $descriptionValues = $this->getDescriptionValues($layoutCopyStruct->description, array_key_exists('description', $layoutRow));
        $zoneIdentifiers = array_column($this->gateway->loadZones((int) $layoutRow['id'], (int) $layoutRow['status']), 'identifier');
        if (count($zoneIdentifiers) !== count(array_unique($zoneIdentifiers))) {
            throw ReadOnlyStorageException::cannotStore('the layout has a zone more than once, and a copy made there puts them together');
        }

        $layoutId = $this->getLayoutWriter()->copyLayout(
            $layoutRow,
            [
                'identifier' => UuidFactory::getLayoutIdentifier(Uuid::v4()->toString()),
                'name' => mb_trim($layoutCopyStruct->name),
            ] + $descriptionValues,
            array_values(array_diff(IdentifierMap::getExponentialZones((string) $layoutRow['layout_type']), $zoneIdentifiers)),
        );

        return $this->loadLayout($layoutId, Status::Draft);
    }

    public function changeLayoutType(Layout $layout, string $targetLayoutType, array $zoneMappings): Layout
    {
        throw ReadOnlyStorageException::cannotWrite('changeLayoutType');
    }

    public function createLayoutStatus(Layout $layout, Status $newStatus): Layout
    {
        if (!in_array($layout->status, [Status::Published, Status::Archived], true) || $newStatus !== Status::Draft) {
            throw ReadOnlyStorageException::cannotStore('only a draft of a published layout can be created');
        }

        if ($this->layoutExists($layout->id, Status::Draft)) {
            throw ReadOnlyStorageException::cannotStore('the layout already has a draft');
        }

        $publishedRow = $this->loadLayoutRow($layout->id, Status::Published);

        if ($layout->status === Status::Archived) {
            $document = $this->gateway->loadLayoutVersionDocument(LayoutVersionRows::getVersionId($layout->id));
            if ($document === null) {
                throw new NotFoundException('layout', $layout->uuid);
            }

            $this->getLayoutWriter()->restoreVersion($document, $publishedRow);

            return $this->loadLayout((int) $publishedRow['id'], Status::Draft);
        }

        $this->getLayoutWriter()->createDraft($publishedRow);

        return $this->loadLayout($layout->id, Status::Draft);
    }

    public function publishLayout(Layout $layout): Layout
    {
        if ($layout->status !== Status::Draft) {
            throw ReadOnlyStorageException::cannotStore('only drafts can be published');
        }

        $draftRow = $this->loadLayoutRow($layout->id, Status::Draft);
        $publishedRow = $this->layoutLoader->loadLayoutData((int) $draftRow['id'], Status::Published);

        $this->getLayoutWriter()->publish($draftRow, $publishedRow);

        return $this->loadLayout((int) ($publishedRow ?? $draftRow)['id'], Status::Published);
    }

    public function deleteLayout(int $layoutId, ?Status $status = null): void
    {
        $isPublished = $this->layoutExists($layoutId, Status::Published);
        if ($isPublished && $status !== Status::Draft) {
            throw ReadOnlyStorageException::cannotStore('a published layout can be used by mappings and by other layouts, which are changed when it is deleted there');
        }

        $draftRow = $this->layoutLoader->loadLayoutData($layoutId, Status::Draft);
        if ($draftRow !== null) {
            $this->getLayoutWriter()->deleteDraft($draftRow, !$isPublished);
        }
    }

    public function deleteLayoutTranslation(Layout $layout, string $locale): Layout
    {
        throw ReadOnlyStorageException::cannotWrite('deleteLayoutTranslation');
    }

    /**
     * @return array<string, mixed>
     */
    private function loadLayoutRow(int $layoutId, Status $status): array
    {
        $row = $this->layoutLoader->loadLayoutData($layoutId, $status);

        if ($row === null) {
            throw new NotFoundException('layout', $layoutId);
        }

        return $row;
    }

    /**
     * @param array<string, mixed> $layoutRow
     *
     * @return array<string, mixed>
     */
    private function loadZoneRow(array $layoutRow, string $identifier): array
    {
        $zoneRows = $this->layoutLoader->loadZoneGroups($layoutRow)[$identifier] ?? [];

        if (count($zoneRows) === 0) {
            throw new NotFoundException('zone', $identifier);
        }

        if (count($zoneRows) > 1) {
            throw ReadOnlyStorageException::cannotStore(
                sprintf('the zone "%s" stands for more than one zone of the layout there (%s)', $identifier, implode(', ', array_column($zoneRows, 'identifier'))),
            );
        }

        return $zoneRows[0];
    }

    /**
     * Returns the values which link a zone of the layout to the published zone, or which remove the link.
     *
     * @param array<string, mixed> $layoutRow
     *
     * @return array{linked_layout_id: int|null, linked_zone_identifier: string|null}
     */
    private function getLinkValues(array $layoutRow, ?Zone $linkedZone): array
    {
        if ($linkedZone === null) {
            return ['linked_layout_id' => null, 'linked_zone_identifier' => null];
        }

        $linkedLayoutRow = $this->loadLayoutRow($linkedZone->layoutId, Status::Published);
        if (!(bool) ($linkedLayoutRow['shared'] ?? false) || $linkedLayoutRow['identifier'] === $layoutRow['identifier']) {
            throw ReadOnlyStorageException::cannotStore('zones can only be linked to zones of another layout, which is shared');
        }

        return [
            'linked_layout_id' => (int) $linkedLayoutRow['id'],
            'linked_zone_identifier' => (string) $this->loadZoneRow($linkedLayoutRow, $linkedZone->identifier)['identifier'],
        ];
    }

    /**
     * Older versions of the extension have no description of layouts.
     *
     * @return array<string, string>
     */
    private function getDescriptionValues(?string $description, bool $hasDescription): array
    {
        if (!$hasDescription && mb_trim($description ?? '') !== '') {
            throw ReadOnlyStorageException::cannotStore('layouts do not have a description there');
        }

        return $hasDescription && $description !== null ? ['description' => mb_trim($description)] : [];
    }

    /**
     * @return array<string, \Netgen\Layouts\Persistence\Values\Layout\Zone>
     */
    private function loadZones(int|string|Uuid $layoutId, Status $status): array
    {
        $layoutRow = $this->layoutLoader->loadLayoutData($layoutId, $status);
        if ($layoutRow === null) {
            return [];
        }

        $zones = [];
        foreach ($this->layoutLoader->loadZoneGroups($layoutRow) as $identifier => $zoneRows) {
            // Linked zones shown together with other zones provide their blocks through the root block
            [$linkedLayoutUuid, $linkedZoneIdentifier] = count($zoneRows) === 1 ?
                $this->getLinkedZone($zoneRows[0]) :
                [null, null];

            $zones[$identifier] = Zone::fromArray(
                [
                    'identifier' => $identifier,
                    'layoutId' => (int) $layoutRow['id'],
                    'layoutUuid' => UuidFactory::createForLayout((string) $layoutRow['identifier']),
                    'status' => $status,
                    'rootBlockId' => -(int) $zoneRows[0]['id'],
                    'linkedLayoutUuid' => $linkedLayoutUuid,
                    'linkedZoneIdentifier' => $linkedZoneIdentifier,
                ],
            );
        }

        return $zones;
    }

    /**
     * Returns the UUID of the layout and the identifier of the zone to which provided zone is linked.
     *
     * @param array<string, mixed> $zoneRow
     *
     * @return array{string|null, string|null}
     */
    private function getLinkedZone(array $zoneRow): array
    {
        $linkedZoneRow = $this->layoutLoader->loadLinkedZone($zoneRow);
        if ($linkedZoneRow === null) {
            return [null, null];
        }

        $layoutRow = $this->layoutLoader->loadLayoutData((int) $linkedZoneRow['layout_id'], Status::Published);
        if ($layoutRow === null) {
            return [null, null];
        }

        return [
            UuidFactory::createForLayout((string) $layoutRow['identifier']),
            $this->identifierMap->getZone((string) $layoutRow['layout_type'], (string) $linkedZoneRow['identifier']),
        ];
    }

    /**
     * Returns the published layouts and, if asked for, the drafts of layouts which are not published.
     *
     * @return array<int, array<string, mixed>>
     */
    private function loadRows(bool $includeDrafts, ?bool $shared = null): array
    {
        $rows = $this->gateway->loadLayouts();

        $published = [];
        foreach ($rows as $row) {
            if ((int) $row['status'] === Gateway::STATUS_PUBLISHED) {
                $published[(string) $row['identifier']] = true;
            }
        }

        return array_values(
            array_filter(
                $rows,
                static fn (array $row): bool => ($shared === null || (bool) ($row['shared'] ?? false) === $shared)
                    && ((int) $row['status'] === Gateway::STATUS_PUBLISHED
                        || ($includeDrafts && !isset($published[(string) $row['identifier']]))),
            ),
        );
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function loadRelatedRows(Layout $sharedLayout): array
    {
        // The links always lead to the published version of the layout
        $layoutRow = $this->layoutLoader->loadLayoutData($sharedLayout->id, Status::Published);
        $layoutIds = $layoutRow !== null ? $this->gateway->loadRelatedLayoutIds((int) $layoutRow['id']) : [];

        return array_values(
            array_filter(
                $this->loadRows(false, false),
                static fn (array $row): bool => in_array((int) $row['id'], $layoutIds, true),
            ),
        );
    }

    /**
     * @param array<int, array<string, mixed>> $rows
     *
     * @return \Netgen\Layouts\Persistence\Values\Layout\Layout[]
     */
    private function mapLayouts(array $rows, int $offset = 0, ?int $limit = null): array
    {
        return $this->layoutLoader->mapLayouts(array_slice($rows, $offset, $limit > 0 ? $limit : null));
    }

    /**
     * The layout writer is missing only if the container was compiled by a version which could not write yet, as it is
     * while the cache is cleared after an update.
     */
    private function getLayoutWriter(): LayoutWriter
    {
        if ($this->layoutWriter === null) {
            throw ReadOnlyStorageException::cannotStore('the application was updated and its cache is not cleared yet');
        }

        return $this->layoutWriter;
    }
}
