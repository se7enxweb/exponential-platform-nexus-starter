<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use function array_column;
use function array_filter;
use function array_flip;
use function array_map;
use function array_values;
use function is_array;
use function json_decode;
use function preg_match;
use function usort;

/**
 * The rows of an old version of a layout, which Exponential keeps as a JSON document in a single row.
 *
 * They are read as if they were in the tables: under IDs which no row of the tables has, and with a status of their own.
 * The ID of the version is a part of these IDs, so a row can be found by its ID alone.
 *
 * @internal
 */
final class LayoutVersionRows
{
    /**
     * The format of the document. Other formats are not read.
     */
    public const int FORMAT = 1;

    /**
     * Parts of the document with their table, the column which refers to another part and the name of that part.
     * Every part is after the one to which it refers.
     */
    public const array PARTS = [
        'zones' => ['explayouts_zone', 'layout_id', 'layout'],
        'blocks' => ['explayouts_block', 'zone_id', 'zones'],
        'block_parameters' => ['explayouts_block_parameter', 'block_id', 'blocks'],
        'block_translations' => ['explayouts_block_parameter_translation', 'block_id', 'blocks'],
        'collections' => ['explayouts_collection', 'block_id', 'blocks'],
        'items' => ['explayouts_collection_item', 'collection_id', 'collections'],
        'queries' => ['explayouts_collection_query', 'collection_id', 'collections'],
    ];

    /**
     * IDs have to fit into 48 bits, as they are written into UUIDs.
     */
    private const int FIRST_ID = 1 << 47;

    private const int ROW_BITS = 20;

    /**
     * @var array<string, array<int, array<string, mixed>>>
     */
    private array $rows = [];

    /**
     * @param array<string, mixed> $document
     */
    public function __construct(
        private int $versionId,
        array $document,
    ) {
        $newIds = ['layout' => [(int) $document['layout']['id'] => $this->getId(0)]];
        $this->rows['explayouts_layout'] = [$this->changeRow($document['layout'], ['id' => $this->getId(0)])];

        foreach (self::PARTS as $part => [$table, $column, $parentPart]) {
            $partIds = [];
            foreach (array_flip(array_map('intval', array_column($document[$part], 'id'))) as $id => $index) {
                $partIds[$id] = $this->getId($index + 1);
            }

            $newIds[$part] = $partIds;

            $rows = [];
            foreach ($document[$part] as $row) {
                // Rows which belong to nothing are not restored either
                $parentId = $newIds[$parentPart][(int) $row[$column]] ?? null;
                $containerId = $part === 'blocks' && (int) $row['parent_id'] > 0 ? $partIds[(int) $row['parent_id']] ?? null : 0;
                if ($parentId === null || $containerId === null) {
                    continue;
                }

                $values = ['id' => $partIds[(int) $row['id']], $column => $parentId];
                if ($part === 'blocks') {
                    $values += ['layout_id' => $this->getId(0), 'parent_id' => $containerId];
                }

                $rows[] = $this->changeRow($row, $values);
            }

            usort(
                $rows,
                static fn (array $row1, array $row2): int => [(int) ($row1['position'] ?? 0), $row1['id']] <=> [(int) ($row2['position'] ?? 0), $row2['id']],
            );

            $this->rows[$table] = $rows;
        }
    }

    /**
     * Returns the content of a version, or null if it cannot be read.
     *
     * @return array<string, mixed>|null
     */
    public static function decode(string $data): ?array
    {
        $document = json_decode($data, true);
        if (!is_array($document) || ($document['format'] ?? null) !== self::FORMAT || !self::isRow($document['layout'] ?? null)) {
            return null;
        }

        foreach (self::PARTS as $part => [, $column]) {
            $document[$part] ??= [];
            if (!is_array($document[$part])) {
                return null;
            }

            foreach ($document[$part] as $row) {
                if (!self::isRow($row) || !isset($row[$column])) {
                    return null;
                }
            }

            $document[$part] = array_values($document[$part]);
        }

        return $document;
    }

    /**
     * Returns if the ID belongs to a row of an old version.
     */
    public static function isVersionRowId(int $id): bool
    {
        return $id >= self::FIRST_ID;
    }

    /**
     * Returns the ID of the version to which the row with the provided ID belongs.
     */
    public static function getVersionId(int $id): int
    {
        return ($id - self::FIRST_ID) >> self::ROW_BITS;
    }

    /**
     * Returns the ID of the row of the layout itself.
     */
    public function getLayoutId(): int
    {
        return $this->getId(0);
    }

    /**
     * Returns the rows whose column has the value, ordered by their position.
     *
     * @return array<int, array<string, mixed>>
     */
    public function find(string $table, string $column, int|string $value): array
    {
        return array_values(
            array_filter(
                $this->rows[$table] ?? [],
                static fn (array $row): bool => (string) ($row[$column] ?? '') === (string) $value,
            ),
        );
    }

    private static function isRow(mixed $row): bool
    {
        if (!is_array($row) || (int) ($row['id'] ?? 0) <= 0) {
            return false;
        }

        // The keys become names of columns when the version is restored
        foreach ($row as $column => $value) {
            if (preg_match('/^[a-z_][a-z0-9_]*$/D', (string) $column) !== 1 || is_array($value)) {
                return false;
            }
        }

        return true;
    }

    private function getId(int $row): int
    {
        return self::FIRST_ID + ($this->versionId << self::ROW_BITS) + $row;
    }

    /**
     * @param array<string, mixed> $row
     * @param array<string, mixed> $values
     *
     * @return array<string, mixed>
     */
    private function changeRow(array $row, array $values): array
    {
        if (isset($row['status'])) {
            $values['status'] = Gateway::STATUS_ARCHIVED;
        }

        return $values + $row;
    }
}
