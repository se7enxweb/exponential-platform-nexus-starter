<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Integration;

use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Ibexa\Bundle\DoctrineMigrations\Migrations\RecordStorage;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\AdjustNothing;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateAddresses;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateBySchema;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateInvoices;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateOrders;
use Symfony\Component\Console\Output\OutputInterface;

/**
 * A site whose database has no migration recorded yet.
 */
final class NewSiteTest extends IntegrationTestCase
{
    private const array TABLES = ['test_address', 'test_invoice', 'test_order', 'test_order_item'];

    public function testUpToDateCountsWaitingMigrationsAndRunsNone(): void
    {
        [$exitCode, $output] = $this->platform('up-to-date');

        self::assertSame(1, $exitCode, $output);
        self::assertStringContainsString('4 migrations are available to execute', $output);
        self::assertSame([], $this->getTables());
    }

    public function testUpToDateListsWaitingMigrations(): void
    {
        [$exitCode, $output] = $this->platform('up-to-date', ['--list-migrations' => true]);
        self::assertSame(1, $exitCode);
        self::assertInOrder(self::MIGRATIONS, $output);

        $this->platform('migrate');
        [$exitCode] = $this->platform('up-to-date', ['--list-migrations' => true]);
        self::assertSame(0, $exitCode);
    }

    public function testDryRunShowsStatementsAndChangesNothing(): void
    {
        [$exitCode, $output] = $this->platform(
            'migrate',
            ['--dry-run' => true],
            OutputInterface::VERBOSITY_VERY_VERBOSE,
        );

        self::assertSame(0, $exitCode, $output);
        self::assertInOrder([
            'CREATE TABLE test_order ',
            'CREATE TABLE test_order_item ',
            'CREATE TABLE test_invoice ',
            'CREATE TABLE test_address ',
        ], $output);
        self::assertStringContainsString('AdjustNothing skipped during Execution. Reason: "It found nothing', $output);
        self::assertSame([], $this->getTables());
    }

    public function testDryRunShowsStatementsOfTheSchemaObject(): void
    {
        $this->useSite([CreateBySchema::class]);
        [$exitCode, $output] = $this->platform(
            'migrate',
            ['--dry-run' => true],
            OutputInterface::VERBOSITY_VERY_VERBOSE,
        );

        self::assertSame(0, $exitCode, $output);
        self::assertStringContainsString('CREATE TABLE test_by_schema', $output);
        self::assertStringNotContainsString('skipped', $output);
    }

    public function testDryRunWritesStatementsToAFile(): void
    {
        $file = sys_get_temp_dir() . '/platform-migrations/preview.sql';
        [$exitCode, $output] = $this->platform('migrate', ['--dry-run' => true, '--write-sql' => $file]);

        self::assertSame(0, $exitCode, $output);
        self::assertInOrder(
            ['TABLE test_order ', 'TABLE test_order_item', 'TABLE test_invoice', 'TABLE test_address'],
            (string)file_get_contents($file),
        );
        self::assertSame([], $this->getTables());
    }

    public function testMigrateRunsStepByStepAndThenTheRest(): void
    {
        [$exitCode, $output] = $this->platform('migrate', ['version' => 'next']);
        self::assertSame(0, $exitCode, $output);
        self::assertRecorded([CreateOrders::class], RecordStorage::TABLE_NAME, $this);
        self::assertSame([RecordStorage::TABLE_NAME, 'test_order', 'test_order_item'], $this->getTables());

        [$exitCode, $output] = $this->platform('migrate', [], OutputInterface::VERBOSITY_VERBOSE);
        self::assertSame(0, $exitCode, $output);
        self::assertInOrder([
            'migrating ' . CreateInvoices::class,
            'migrating ' . CreateAddresses::class,
            'migrating ' . AdjustNothing::class,
        ], $output);
        self::assertRecorded(self::MIGRATIONS, RecordStorage::TABLE_NAME, $this);
        self::assertSame([RecordStorage::TABLE_NAME, ...self::TABLES], $this->getTables());

        $records = $this->getRecords();
        [$exitCode, $output] = $this->platform('migrate', [], OutputInterface::VERBOSITY_VERY_VERBOSE);
        self::assertSame(0, $exitCode, $output);
        self::assertStringContainsString('Already at the latest version', $output);
        self::assertStringNotContainsString('CREATE', $output);
        self::assertSame($records, $this->getRecords());

        [$exitCode] = $this->platform('up-to-date');
        self::assertSame(0, $exitCode);
        self::assertNotContains(self::PROJECT_TABLE, $this->getTables());
    }

    public function testRecordTableHasTheKnownColumns(): void
    {
        $this->platform('sync-metadata-storage');

        $connection = $this->getConnection();
        $platform = $connection->getDatabasePlatform();
        $table = RecordStorage::TABLE_NAME;

        if ($platform instanceof SQLitePlatform) {
            self::assertSame([
                ['name' => 'version', 'type' => 'VARCHAR(191)', 'notnull' => 1, 'pk' => 1],
                ['name' => 'executed_at', 'type' => 'DATETIME', 'notnull' => 0, 'pk' => 0],
                ['name' => 'execution_time', 'type' => 'INTEGER', 'notnull' => 0, 'pk' => 0],
            ], $connection->fetchAllAssociative("SELECT name, type, \"notnull\", pk FROM pragma_table_info('$table')"));

            return;
        }

        $isPostgreSQL = $platform instanceof PostgreSQLPlatform;
        $columns = $connection->fetchAllNumeric(
            'SELECT column_name, data_type, character_maximum_length, is_nullable FROM information_schema.columns'
            . ' WHERE table_name = ? AND table_schema = ' . ($isPostgreSQL ? 'current_schema()' : 'DATABASE()')
            . ' ORDER BY ordinal_position',
            [$table],
        );
        self::assertEquals([
            ['version', $isPostgreSQL ? 'character varying' : 'varchar', 191, 'NO'],
            ['executed_at', $isPostgreSQL ? 'timestamp without time zone' : 'datetime', null, 'YES'],
            ['execution_time', $isPostgreSQL ? 'integer' : 'int', null, 'YES'],
        ], $columns);
    }

    public function testDryRunAndRealRunShareAProcess(): void
    {
        foreach ([true, false] as $dryRun) {
            [$exitCode, $output] = $this->runInOneProcess($dryRun);
            self::assertSame(0, $exitCode, $output);
        }

        self::assertRecorded(self::MIGRATIONS, RecordStorage::TABLE_NAME, $this);
    }

    /**
     * @return array{int, string}
     */
    private function runInOneProcess(bool $dryRun): array
    {
        $factory = $this->getDependencyFactory();
        $command = new \Doctrine\Migrations\Tools\Console\Command\MigrateCommand($factory);
        $tester = new \Symfony\Component\Console\Tester\CommandTester($command);

        return [$tester->execute(['--dry-run' => $dryRun], ['interactive' => false]), $tester->getDisplay()];
    }

    /**
     * @param list<string> $parts
     */
    private static function assertInOrder(array $parts, string $text): void
    {
        $position = 0;
        foreach ($parts as $part) {
            $found = strpos($text, $part, $position);
            self::assertNotFalse($found, sprintf('"%s" is missing or out of order in: %s', $part, $text));
            $position = $found + strlen($part);
        }
    }
}
