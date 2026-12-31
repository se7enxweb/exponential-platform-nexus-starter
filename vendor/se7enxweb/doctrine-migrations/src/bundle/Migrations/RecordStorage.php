<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineMigrations\Migrations;

use DateTimeImmutable;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception\DriverException;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\DBAL\Types\Types;
use Doctrine\Migrations\Metadata\ExecutedMigration;
use Doctrine\Migrations\Metadata\ExecutedMigrationsList;
use Doctrine\Migrations\Metadata\Storage\MetadataStorage;
use Doctrine\Migrations\Metadata\Storage\TableMetadataStorage;
use Doctrine\Migrations\Metadata\Storage\TableMetadataStorageConfiguration;
use Doctrine\Migrations\MigrationsRepository;
use Doctrine\Migrations\Version\Comparator;
use Doctrine\Migrations\Version\ExecutionResult;
use Doctrine\Migrations\Version\Version;

/**
 * Records finished platform migrations in a table of their own.
 *
 * It has no getSql() method on purpose: Doctrine would add the statements to the file of "--write-sql", which is meant for
 * databases that may not have this table yet.
 *
 * Releases 4.6.33 and 5.0.11 recorded them in the project's table. A migration found there counts as finished, and its record
 * moves over with the first command that writes. The new record is always written before the old one is deleted, so an
 * interrupted move leaves two records at worst, and the next run cleans up.
 */
final class RecordStorage implements MetadataStorage
{
    public const string TABLE_NAME = 'ibexa_doctrine_migration_versions';

    private readonly TableMetadataStorageConfiguration $table;

    private readonly TableMetadataStorage $storage;

    private bool $skipInitialization = false;

    /**
     * @param TableMetadataStorageConfiguration|null $projectTable null if the project does not record in a table
     */
    public function __construct(
        private readonly Connection $connection,
        private readonly MigrationsRepository $repository,
        private readonly Comparator $comparator,
        private readonly ?TableMetadataStorageConfiguration $projectTable,
    ) {
        $this->table = self::createTableConfiguration();
        $this->storage = new TableMetadataStorage($connection, $comparator, $this->table);
    }

    public static function createTableConfiguration(): TableMetadataStorageConfiguration
    {
        $configuration = new TableMetadataStorageConfiguration();
        $configuration->setTableName(self::TABLE_NAME);

        return $configuration;
    }

    /**
     * Doctrine's commands initialize the storage for a dry run too. Announcing the dry run makes the next
     * initialization do nothing, so that the database stays as it is.
     */
    public function announceRun(bool $dryRun): void
    {
        $this->skipInitialization = $dryRun;
    }

    public function ensureInitialized(): void
    {
        if ($this->skipInitialization) {
            $this->skipInitialization = false;

            return;
        }

        $this->withoutSchemaFilter(function (): void {
            $this->initialize();
        });
    }

    public function getExecutedMigrations(): ExecutedMigrationsList
    {
        return $this->withoutSchemaFilter(function (): ExecutedMigrationsList {
            $migrations = [];
            foreach ($this->getProjectRecords() as $version => $record) {
                $migrations[$version] = $this->createExecutedMigration($version, $record);
            }
            foreach ($this->storage->getExecutedMigrations()->getItems() as $migration) {
                $migrations[(string)$migration->getVersion()] = $migration;
            }

            // Doctrine takes the last one for the current version.
            uasort(
                $migrations,
                fn (ExecutedMigration $a, ExecutedMigration $b): int => $this->comparator->compare(
                    $a->getVersion(),
                    $b->getVersion(),
                ),
            );

            return new ExecutedMigrationsList($migrations);
        });
    }

    public function complete(ExecutionResult $result): void
    {
        $this->withoutSchemaFilter(function () use ($result): void {
            $this->initialize();
            $this->storage->complete($result);
        });
    }

    public function reset(): void
    {
        $this->withoutSchemaFilter(function (): void {
            $this->initialize();
            $this->storage->reset();
        });
    }

    private function initialize(): void
    {
        try {
            $this->storage->ensureInitialized();
        } catch (DriverException $exception) {
            // Another process may have created the table meanwhile. PostgreSQL reports that in several ways: as an existing
            // table, as an existing type or as a duplicate key.
            if (!$this->hasTable($this->table->getTableName())) {
                throw $exception;
            }

            $this->storage->ensureInitialized();
        }

        $this->takeOverProjectRecords();
    }

    private function takeOverProjectRecords(): void
    {
        $projectRecords = $this->getProjectRecords();
        if ($projectRecords === [] || $this->projectTable === null) {
            return;
        }

        $executedMigrations = $this->storage->getExecutedMigrations();
        foreach ($projectRecords as $version => $record) {
            if (!$executedMigrations->hasMigration(new Version($version))) {
                $this->takeOver($version, $record);
            }

            $this->connection->delete($this->projectTable->getTableName(), [
                $this->projectTable->getVersionColumnName() => $version,
            ]);
        }
    }

    /**
     * @param array{executed_at: string|null, execution_time: int|string|null} $record
     */
    private function takeOver(string $version, array $record): void
    {
        try {
            $this->connection->insert($this->table->getTableName(), [
                $this->table->getVersionColumnName() => $version,
                $this->table->getExecutedAtColumnName() => $record['executed_at'],
                $this->table->getExecutionTimeColumnName() => $record['execution_time'],
            ]);
        } catch (UniqueConstraintViolationException) {
            // Another process has written the same record meanwhile.
        }
    }

    /**
     * Reads the platform migrations recorded in the project's table, with the values as the database returns them.
     *
     * @return array<string, array{executed_at: string|null, execution_time: int|string|null}>
     */
    private function getProjectRecords(): array
    {
        if ($this->projectTable === null || !$this->hasProjectTable($this->projectTable->getTableName())) {
            return [];
        }

        $versionColumn = strtolower($this->projectTable->getVersionColumnName());
        $executedAtColumn = strtolower($this->projectTable->getExecutedAtColumnName());
        $executionTimeColumn = strtolower($this->projectTable->getExecutionTimeColumnName());

        $records = [];
        foreach ($this->connection->iterateAssociative('SELECT * FROM ' . $this->projectTable->getTableName()) as $row) {
            /** @var array<string, string|null> $row */
            $row = array_change_key_case($row, CASE_LOWER);
            $version = (string)$row[$versionColumn];
            if ($this->repository->hasMigration($version)) {
                $records[$version] = [
                    'executed_at' => $row[$executedAtColumn] ?? null,
                    'execution_time' => $row[$executionTimeColumn] ?? null,
                ];
            }
        }

        return $records;
    }

    private function hasProjectTable(string $name): bool
    {
        return strcasecmp($name, $this->table->getTableName()) !== 0
            && $this->hasTable($name);
    }

    private function hasTable(string $name): bool
    {
        return $this->connection->createSchemaManager()->tablesExist([$name]);
    }

    /**
     * @param array{executed_at: string|null, execution_time: int|string|null} $record
     */
    private function createExecutedMigration(string $version, array $record): ExecutedMigration
    {
        $executedAt = $this->connection->convertToPHPValue($record['executed_at'], Types::DATETIME_IMMUTABLE);

        return new ExecutedMigration(
            new Version($version),
            $executedAt instanceof DateTimeImmutable ? $executedAt : null,
            $record['execution_time'] === null ? null : (float)$record['execution_time'] / 1000,
        );
    }

    /**
     * A site may hide the platform's tables from Doctrine's schema tools, but not from this class.
     *
     * @template T
     *
     * @param callable(): T $task
     *
     * @return T
     */
    private function withoutSchemaFilter(callable $task): mixed
    {
        return SchemaFilter::replaceDuring($this->connection->getConfiguration(), static fn (): bool => true, $task);
    }
}
