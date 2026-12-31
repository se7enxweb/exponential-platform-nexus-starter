<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use Netgen\Layouts\Persistence\Values\Layout\Layout;
use Netgen\Layouts\Persistence\Values\Status;
use Symfony\Component\Uid\Uuid;

use function array_map;
use function array_unique;
use function array_values;
use function is_int;
use function mb_trim;
use function sort;

/**
 * Loads the layouts and the zones of Exponential Layouts, as the platform sees them.
 *
 * @internal
 */
final class LayoutLoader
{
    public function __construct(
        private Gateway $gateway,
        private IdentifierMap $identifierMap,
        private LocaleMapper $localeMapper,
    ) {}

    /**
     * Returns the status used by Exponential.
     */
    public static function getExponentialStatus(Status $status): int
    {
        return match ($status) {
            Status::Draft => Gateway::STATUS_DRAFT,
            Status::Published => Gateway::STATUS_PUBLISHED,
            Status::Archived => Gateway::STATUS_ARCHIVED,
        };
    }

    public static function getPlatformStatus(int $status): Status
    {
        return match ($status) {
            Gateway::STATUS_PUBLISHED => Status::Published,
            Gateway::STATUS_ARCHIVED => Status::Archived,
            default => Status::Draft,
        };
    }

    /**
     * Returns the data of the layout in the provided status.
     *
     * @return array<string, mixed>|null
     */
    public function loadLayoutData(int|string|Uuid $layoutId, Status $status): ?array
    {
        $exponentialStatus = self::getExponentialStatus($status);
        if ($exponentialStatus === Gateway::STATUS_ARCHIVED && !(is_int($layoutId) && LayoutVersionRows::isVersionRowId($layoutId))) {
            // Only the versions of a published layout can be restored
            $publishedRow = $this->loadLayoutData($layoutId, Status::Published);

            return $publishedRow !== null ? $this->gateway->loadArchivedLayout($publishedRow) : null;
        }

        if (is_int($layoutId)) {
            $row = $this->gateway->loadLayout($layoutId);

            // Draft and published version of the layout have different IDs in Exponential
            return $row === null || (int) $row['status'] === $exponentialStatus ?
                $row :
                $this->gateway->loadLayoutByIdentifier((string) $row['identifier'], $exponentialStatus);
        }

        $uuid = $layoutId instanceof Uuid ? $layoutId->toString() : $layoutId;

        $row = $this->gateway->loadLayoutByIdentifier(UuidFactory::getLayoutIdentifier($uuid), $exponentialStatus);
        if ($row !== null) {
            return $row;
        }

        foreach ($this->gateway->loadLayouts() as $layoutRow) {
            if (
                (int) $layoutRow['status'] === $exponentialStatus
                && UuidFactory::createForLayout((string) $layoutRow['identifier']) === $uuid
            ) {
                return $layoutRow;
            }
        }

        return null;
    }

    /**
     * @param array<int, array<string, mixed>> $rows
     *
     * @return \Netgen\Layouts\Persistence\Values\Layout\Layout[]
     */
    public function mapLayouts(array $rows): array
    {
        $languages = $this->gateway->loadLayoutLanguages(
            array_map(static fn (array $row): int => (int) $row['id'], $rows),
        );

        // Blocks of a draft can be translated to any language of the site, the languages do not belong to the layout
        foreach ($rows as $row) {
            if ((int) $row['status'] === Gateway::STATUS_DRAFT && $this->gateway->hasBlockTranslations()) {
                $languages[(int) $row['id']] = [...$languages[(int) $row['id']] ?? [], ...$this->gateway->loadLanguageCodes()];
            }
        }

        return array_values(
            array_map(
                function (array $row) use ($languages): Layout {
                    $mainLocale = $this->localeMapper->getLocale((string) ($row['main_language_code'] ?? ''));

                    $availableLocales = [$mainLocale];
                    foreach ($languages[(int) $row['id']] ?? [] as $language) {
                        $availableLocales[] = $this->localeMapper->getLocale($language);
                    }

                    $availableLocales = array_values(array_unique($availableLocales));
                    sort($availableLocales);

                    return Layout::fromArray(
                        [
                            'id' => (int) $row['id'],
                            'uuid' => UuidFactory::createForLayout((string) $row['identifier']),
                            'type' => $this->identifierMap->getLayoutType((string) $row['layout_type']),
                            'name' => (string) $row['name'],
                            'description' => mb_trim((string) ($row['description'] ?? '')),
                            'created' => (int) $row['created'],
                            'modified' => (int) $row['modified'],
                            'status' => self::getPlatformStatus((int) $row['status']),
                            'isShared' => (bool) ($row['shared'] ?? false),
                            'mainLocale' => $mainLocale,
                            'availableLocales' => $availableLocales,
                        ],
                    );
                },
                $rows,
            ),
        );
    }

    /**
     * Returns the data of the zones of the layout, by the identifier of the zone in which the platform shows them.
     *
     * More than one zone is shown in the same platform zone only if the layout type is not registered.
     *
     * @param array<string, mixed> $layoutRow
     *
     * @return array<string, non-empty-list<array<string, mixed>>>
     */
    public function loadZoneGroups(array $layoutRow): array
    {
        $zoneGroups = [];

        foreach ($this->gateway->loadZones((int) $layoutRow['id'], (int) $layoutRow['status']) as $zoneRow) {
            $identifier = $this->identifierMap->getZone((string) $layoutRow['layout_type'], (string) $zoneRow['identifier']);
            $zoneGroups[$identifier][] = $zoneRow;
        }

        return $zoneGroups;
    }

    /**
     * Returns the published zone which provides the blocks of the zone, or null if the zone has its own blocks.
     *
     * A zone is linked only if both the layout and the zone are set. The link can lead to a zone which is linked too.
     *
     * @param array<string, mixed> $zoneRow
     *
     * @return array<string, mixed>|null
     */
    public function loadLinkedZone(array $zoneRow): ?array
    {
        $visitedZones = [(int) $zoneRow['id'] => true];
        $linkedZone = null;

        while ((int) ($zoneRow['linked_layout_id'] ?? 0) > 0 && (string) ($zoneRow['linked_zone_identifier'] ?? '') !== '') {
            $zoneRow = $this->loadPublishedZone((int) $zoneRow['linked_layout_id'], (string) $zoneRow['linked_zone_identifier']);

            if ($zoneRow === null || isset($visitedZones[(int) $zoneRow['id']])) {
                break;
            }

            $visitedZones[(int) $zoneRow['id']] = true;
            $linkedZone = $zoneRow;
        }

        return $linkedZone;
    }

    /**
     * @return array<string, mixed>|null
     */
    private function loadPublishedZone(int $layoutId, string $zoneIdentifier): ?array
    {
        $layoutRow = $this->loadLayoutData($layoutId, Status::Published);

        return $layoutRow !== null ?
            $this->gateway->loadLayoutZone((int) $layoutRow['id'], $zoneIdentifier, Gateway::STATUS_PUBLISHED) :
            null;
    }
}
