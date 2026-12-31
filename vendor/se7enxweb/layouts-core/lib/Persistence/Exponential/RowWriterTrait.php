<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use Closure;
use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;

use function array_chunk;
use function count;
use function sprintf;

/**
 * Writes rows in one transaction and makes sure that the database holds what was written.
 *
 * @internal
 */
trait RowWriterTrait
{
    private Connection $connection;

    private Gateway $gateway;

    private RowInserterInterface $rowInserter;

    /**
     * Makes all of the changes, or none of them. Rows which were read before the change are forgotten.
     *
     * @param \Closure(): void $changes
     */
    private function write(Closure $changes): void
    {
        try {
            $this->connection->isTransactionActive() ? $changes() : $this->connection->transactional($changes);
        } finally {
            $this->gateway->reset();
        }
    }

    /**
     * @param array<string, mixed> $values
     */
    private function updateRow(string $table, int $id, array $values): void
    {
        $this->write(
            function () use ($table, $id, $values): void {
                $this->connection->update($table, $values, ['id' => $id]);
                $this->checkRow($table, $id, $values);
            },
        );
    }

    /**
     * MySQL can shorten a value which is too long without an error.
     *
     * @param array<string, mixed> $values
     */
    private function checkRow(string $table, int $id, array $values): void
    {
        $row = $this->fetchRows($table, 'id', [$id])[0] ?? [];
        foreach ($values as $column => $value) {
            if ((string) ($row[$column] ?? '') !== (string) $value) {
                throw ReadOnlyStorageException::cannotStore(sprintf('the database cannot hold the value of "%s"', $column));
            }
        }
    }

    /**
     * Inserts the copy of the row with the provided values changed, and returns its ID.
     *
     * @param array<string, mixed> $row
     * @param array<string, mixed> $values
     */
    private function insertCopy(string $table, array $row, array $values): int
    {
        $row = $values + $row;
        unset($row['id']);

        return $this->rowInserter->insert($table, $row);
    }

    /**
     * @param int[] $values
     *
     * @return array<int, array<string, mixed>>
     */
    private function fetchRows(string $table, string $column, array $values, string $order = 'id ASC'): array
    {
        if (count($values) === 0) {
            return [];
        }

        $rows = [];
        foreach (array_chunk($values, 500) as $chunk) {
            $chunkRows = $this->connection->executeQuery(
                sprintf('SELECT * FROM %s WHERE %s IN (?) ORDER BY %s', $table, $column, $order),
                [$chunk],
                [ArrayParameterType::INTEGER],
            )->fetchAllAssociative();

            $rows = [...$rows, ...$chunkRows];
        }

        return $rows;
    }

    /**
     * @param int[] $values
     */
    private function deleteRows(string $table, string $column, array $values): void
    {
        foreach (array_chunk($values, 500) as $chunk) {
            $this->connection->executeStatement(
                sprintf('DELETE FROM %s WHERE %s IN (?)', $table, $column),
                [$chunk],
                [ArrayParameterType::INTEGER],
            );
        }
    }
}
