<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

/**
 * Inserts rows into the tables of Exponential Layouts. How the ID of the new row is found out depends on the database.
 *
 * @internal
 */
interface RowInserterInterface
{
    /**
     * Inserts the row, which does not have an ID, and returns the ID which the database gave it.
     *
     * @param array<string, mixed> $row
     *
     * @throws \Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException If it is not known how to find out the ID
     */
    public function insert(string $table, array $row): int;
}
