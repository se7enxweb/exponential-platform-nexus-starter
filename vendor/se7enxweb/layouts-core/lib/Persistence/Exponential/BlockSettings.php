<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use DateTimeImmutable;
use DateTimeZone;
use Netgen\Layouts\API\Values\Status;
use Netgen\Layouts\Persistence\Values\Status as PersistenceStatus;
use stdClass;
use Throwable;

use function array_key_exists;
use function array_shift;
use function count;
use function is_array;
use function is_numeric;
use function is_string;
use function json_decode;
use function json_encode;
use function max;
use function mb_strtolower;
use function mb_trim;
use function min;
use function time;

use const JSON_INVALID_UTF8_SUBSTITUTE;
use const JSON_THROW_ON_ERROR;
use const JSON_UNESCAPED_SLASHES;
use const JSON_UNESCAPED_UNICODE;

/**
 * The settings which blocks and items of Exponential Layouts have besides their parameters: the configuration (visibility
 * and HTTP cache), the availability in other languages, and the view type of a single item.
 *
 * They are columns of newer versions of the extension. Servers with an older version do not know them, and leave them NULL in
 * the rows which they write. The settings are therefore stored a second time, in a parameter of the block which every
 * version copies. This copy is read only for the rows which have NULL.
 *
 * @internal
 */
final class BlockSettings
{
    /**
     * The parameter with the copy of the settings. It is not a parameter of the block definition.
     */
    public const string PARAMETER = '_exp_fields';

    private const int MINIMUM_LIFETIME = 60;

    private const int JSON_FLAGS = JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR;

    /**
     * Settings of blocks and items which were read, by their UUID and status.
     *
     * @var array<string, array<string, mixed>>
     */
    private array $settings = [];

    public function __construct(
        private Gateway $gateway,
    ) {}

    public function reset(): void
    {
        $this->settings = [];
    }

    /**
     * Returns if the version of the extension which made the row has the settings.
     *
     * @param array<string, mixed> $row Row of a block or of an item
     */
    public static function isSupported(array $row): bool
    {
        return array_key_exists('config', $row);
    }

    /**
     * Returns the settings of the block.
     *
     * @param array<string, mixed> $row
     * @param array<string, string|null> $parameters Stored parameters of the block, with the copy of the settings
     *
     * @return array{config: array<string, mixed>, always_available: bool, translatable: bool}
     */
    public function getBlockSettings(array $row, array $parameters): array
    {
        $isSupported = self::isSupported($row);
        $source = $isSupported && $row['config'] === null ? self::decode($parameters[self::PARAMETER] ?? null) : $row;
        $config = $isSupported ? $source['config'] ?? [] : [];

        return [
            'config' => is_array($config) ? $config : self::decode($config),
            'always_available' => !$isSupported || (int) ($source['always_available'] ?? 1) === 1,
            'translatable' => !$isSupported || (int) ($source['translatable'] ?? 1) === 1,
        ];
    }

    /**
     * Returns the settings of the items of a collection by the ID of the item.
     *
     * @param array<int, array<string, mixed>> $itemRows All items of the collection, ordered by position
     * @param array<string, string|null> $parameters Stored parameters of the block, with the copy of the settings
     *
     * @return array<int, array{view_type: string, config: array<string, mixed>}>
     */
    public function getItemSettings(array $itemRows, array $parameters): array
    {
        // Items are recognized by their value. If a value is there more than once, their order decides.
        $copies = [];
        foreach ((array) (self::decode($parameters[self::PARAMETER] ?? null)['items'] ?? []) as $copy) {
            if (is_array($copy)) {
                $copies[$this->getItemKey($copy)][] = $copy;
            }
        }

        $settings = [];
        foreach ($itemRows as $row) {
            $key = $this->getItemKey($row);
            $copy = isset($copies[$key]) ? array_shift($copies[$key]) : null;
            $source = self::isSupported($row) ? ($row['config'] !== null ? $row : $copy ?? $row) : [];
            $config = $source['config'] ?? null;

            $settings[(int) $row['id']] = [
                'view_type' => mb_trim((string) ($source['view_type'] ?? '')),
                'config' => is_array($config) ? $config : self::decode($config),
            ];
        }

        return $settings;
    }

    /**
     * Returns the values of the columns of a block.
     *
     * @param array{config: array<string, mixed>, always_available: bool, translatable: bool} $settings
     *
     * @return array<string, int|string>
     */
    public function getBlockColumns(array $settings): array
    {
        return [
            'config' => self::encode($settings['config']),
            'always_available' => (int) $settings['always_available'],
            'translatable' => (int) $settings['translatable'],
        ];
    }

    /**
     * Returns the values of the columns of an item.
     *
     * @param array{view_type: string, config: array<string, mixed>} $settings
     *
     * @return array<string, string>
     */
    public function getItemColumns(array $settings): array
    {
        return ['view_type' => $settings['view_type'], 'config' => self::encode($settings['config'])];
    }

    /**
     * Returns the values of the columns of those items which only have the copy, or nothing at all.
     *
     * @param array<int, array<string, mixed>> $itemRows
     * @param array<int, array{view_type: string, config: array<string, mixed>}> $itemSettings
     *
     * @return array<int, array<string, string>>
     */
    public function getMissingItemColumns(array $itemRows, array $itemSettings): array
    {
        $columns = [];
        foreach ($itemRows as $row) {
            if (self::isSupported($row) && $row['config'] === null) {
                $columns[(int) $row['id']] = $this->getItemColumns($itemSettings[(int) $row['id']]);
            }
        }

        return $columns;
    }

    /**
     * Returns the copy of the settings for older versions of the extension, or null if there is nothing to copy.
     *
     * @param array{config: array<string, mixed>, always_available: bool, translatable: bool} $settings
     * @param array<int, array<string, mixed>> $itemRows All items of the block, ordered by collection and position
     * @param array<int, array{view_type: string, config: array<string, mixed>}> $itemSettings
     */
    public function createCopy(array $settings, array $itemRows, array $itemSettings): ?string
    {
        if (($this->gateway->loadSharedSettings()['older_servers'] ?? true) === false) {
            return null;
        }

        $items = [];
        $hasItemSettings = false;
        foreach ($itemRows as $row) {
            ['view_type' => $viewType, 'config' => $config] = $itemSettings[(int) $row['id']];
            $hasItemSettings = $hasItemSettings || $viewType !== '' || count($config) > 0;

            $items[] = [
                'value_id' => (int) $row['value_id'],
                'value_type' => (string) $row['value_type'],
                'view_type' => $viewType,
                'config' => count($config) > 0 ? $config : new stdClass(),
            ];
        }

        if (!$hasItemSettings && count($settings['config']) === 0 && $settings['always_available'] && $settings['translatable']) {
            return null;
        }

        return json_encode(
            [
                'config' => count($settings['config']) > 0 ? $settings['config'] : new stdClass(),
                'always_available' => (int) $settings['always_available'],
                'translatable' => (int) $settings['translatable'],
                'items' => $hasItemSettings ? $items : [],
            ],
            self::JSON_FLAGS,
        );
    }

    /**
     * Remembers the settings of a block or an item, for those who only have its public value.
     *
     * @param array<string, mixed> $settings
     */
    public function remember(string $uuid, PersistenceStatus $status, array $settings): void
    {
        $this->settings[mb_strtolower($uuid) . '/' . $status->name] = $settings;
    }

    /**
     * Returns the settings of a block or an item which was read from the tables of Exponential, or null for others.
     *
     * @return array<string, mixed>|null
     */
    public function recall(string $uuid, Status|PersistenceStatus $status = Status::Published): ?array
    {
        return $this->settings[mb_strtolower($uuid) . '/' . $status->name] ?? null;
    }

    /**
     * Returns if a block or an item with the configuration is shown at the time, and the time of the next change.
     *
     * @param array<string, mixed> $config
     *
     * @return array{bool, int|null}
     */
    public static function getVisibility(array $config, ?int $now = null): array
    {
        $visibility = is_array($config['visibility'] ?? null) ? $config['visibility'] : [];
        $status = $visibility['visibility_status'] ?? 'visible';

        if ($status !== 'scheduled') {
            return [$status !== 'hidden', null];
        }

        $now ??= time();
        $from = self::getTimestamp($visibility['visible_from'] ?? null);
        $to = self::getTimestamp($visibility['visible_to'] ?? null);

        $nextChange = null;
        // It is still visible in the last second
        foreach ([$from, $to !== null ? $to + 1 : null] as $change) {
            if ($change !== null && $change > $now) {
                $nextChange = min($nextChange ?? $change, $change);
            }
        }

        return [($from === null || $now >= $from) && ($to === null || $now <= $to), $nextChange];
    }

    /**
     * Returns for how many seconds a page with the block can be cached, or null if the block does not limit it.
     *
     * @param array<string, mixed> $config
     */
    public static function getLifetime(array $config): ?int
    {
        $httpCache = is_array($config['http_cache'] ?? null) ? $config['http_cache'] : [];

        if (($httpCache['use_http_cache'] ?? null) === false) {
            return 0;
        }

        return is_numeric($httpCache['shared_max_age'] ?? null) ? max(self::MINIMUM_LIFETIME, (int) $httpCache['shared_max_age']) : null;
    }

    private static function getTimestamp(mixed $value): ?int
    {
        $dateTime = is_array($value) ? $value['datetime'] ?? null : $value;
        if (!is_string($dateTime) || mb_trim($dateTime) === '') {
            return null;
        }

        $timeZone = is_array($value) ? $value['timezone'] ?? null : null;

        try {
            return new DateTimeImmutable($dateTime, is_string($timeZone) && $timeZone !== '' ? new DateTimeZone($timeZone) : null)->getTimestamp();
        } catch (Throwable) {
            return null;
        }
    }

    /**
     * @return array<string, mixed>
     */
    private static function decode(mixed $json): array
    {
        $data = is_string($json) ? json_decode($json, true) : null;

        return is_array($data) ? $data : [];
    }

    /**
     * @param array<string, mixed> $config
     */
    private static function encode(array $config): string
    {
        return count($config) > 0 ? json_encode($config, self::JSON_FLAGS) : '{}';
    }

    /**
     * @param array<string, mixed> $item
     */
    private function getItemKey(array $item): string
    {
        return (int) ($item['value_id'] ?? 0) . ':' . ($item['value_type'] ?? '');
    }
}
