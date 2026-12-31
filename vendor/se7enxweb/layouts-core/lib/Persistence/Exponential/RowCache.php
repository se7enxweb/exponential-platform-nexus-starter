<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use Symfony\Component\HttpFoundation\Request;

use function array_diff_key;
use function array_keys;
use function array_slice;

/**
 * Rows of Exponential Layouts tables which were read while serving a single request.
 *
 * @internal
 */
final class RowCache
{
    /**
     * The most IDs to look up together.
     */
    private const int MAX_IDS = 500;

    /**
     * Results of queries by the query and its parameters.
     *
     * @var array<string, array<int, array<string, mixed>>>
     */
    public array $results = [];

    /**
     * Rows by the name of the table, the name of the column and its value.
     *
     * @var array<string, array<int, array<int, array<string, mixed>>>>
     */
    private array $rows = [];

    /**
     * IDs which appeared in the rows, by the name of the table to which they belong.
     *
     * @var array<string, array<int, true>>
     */
    private array $knownIds = [];

    public function __construct(
        private Request $request,
    ) {}

    public function isFor(Request $request): bool
    {
        return $this->request === $request;
    }

    /**
     * Remembers the ID, so the rows which belong to it are read together with those of other known IDs.
     */
    public function addId(string $table, int $id): void
    {
        $this->knownIds[$table][$id] = true;
    }

    /**
     * Returns the IDs whose rows need to be read: the missing ones out of provided IDs, together with other known
     * IDs from the table to which the column refers. There are none if all provided IDs were already looked up.
     *
     * @param int[] $ids
     *
     * @return int[]
     */
    public function getMissingIds(string $table, string $column, string $referencedTable, array $ids): array
    {
        $cachedRows = $this->rows[$table . '.' . $column] ?? [];

        $missingIds = [];
        foreach ($ids as $id) {
            if (!isset($cachedRows[$id])) {
                $missingIds[$id] = true;
            }
        }

        if ($missingIds === []) {
            return [];
        }

        $otherIds = array_diff_key($this->knownIds[$referencedTable] ?? [], $cachedRows, $missingIds);

        return [...array_keys($missingIds), ...array_slice(array_keys($otherIds), 0, self::MAX_IDS)];
    }

    /**
     * @param array<int, array<string, mixed>> $rows
     */
    public function setRows(string $table, string $column, int $id, array $rows): void
    {
        $this->rows[$table . '.' . $column][$id] = $rows;
    }

    /**
     * @return array<int, array<string, mixed>>|null
     */
    public function getRows(string $table, string $column, int $id): ?array
    {
        return $this->rows[$table . '.' . $column][$id] ?? null;
    }
}
