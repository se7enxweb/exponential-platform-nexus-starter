<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Platforms\SQLServerPlatform;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;

use function array_fill;
use function array_keys;
use function array_values;
use function count;
use function implode;
use function sprintf;

/**
 * Knows the databases which return the ID of a new row. Other databases need a service of their own in its place.
 *
 * @internal
 */
final class RowInserter implements RowInserterInterface
{
    public function __construct(
        private Connection $connection,
    ) {}

    public function insert(string $table, array $row): int
    {
        $platform = $this->connection->getDatabasePlatform();

        return match (true) {
            // The names of the sequences are not known
            $platform instanceof PostgreSQLPlatform => $this->insertReturningId($table, $row),
            $platform instanceof AbstractMySQLPlatform,
            $platform instanceof SQLitePlatform,
            $platform instanceof SQLServerPlatform => $this->insertWithLastId($table, $row),
            default => throw ReadOnlyStorageException::cannotStore('it is not known how this database returns the ID of a new row'),
        };
    }

    /**
     * @param array<string, mixed> $row
     */
    private function insertReturningId(string $table, array $row): int
    {
        return (int) $this->connection->fetchOne(
            sprintf(
                'INSERT INTO %s (%s) VALUES (%s) RETURNING id',
                $table,
                implode(', ', array_keys($row)),
                implode(', ', array_fill(0, count($row), '?')),
            ),
            array_values($row),
        );
    }

    /**
     * @param array<string, mixed> $row
     */
    private function insertWithLastId(string $table, array $row): int
    {
        $this->connection->insert($table, $row);

        return (int) $this->connection->lastInsertId();
    }
}
