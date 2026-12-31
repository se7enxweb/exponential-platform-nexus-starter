<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Integration;

use Doctrine\DBAL\Platforms\SQLitePlatform;
use Ibexa\Bundle\DoctrineMigrations\Migrations\RecordStorage;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\AdjustNothing;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateAddresses;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateInvoices;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateOrders;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * A site whose finished platform migrations are recorded in the project's table by an older release.
 */
final class UpdatedSiteTest extends IntegrationTestCase
{
    private const array ORDERS_RECORD = ['2026-11-10 10:00:00', 12];
    private const array INVOICES_RECORD = ['2026-11-10 10:00:01', 34];
    private const array PROJECT_RECORD = ['2026-11-10 10:00:02', 56];

    private const array OLD_RECORDS = [
        CreateOrders::class => self::ORDERS_RECORD,
        CreateInvoices::class => self::INVOICES_RECORD,
        self::PROJECT_MIGRATION => self::PROJECT_RECORD,
    ];

    public function testOldRecordsCountAsFinishedBeforeAnythingIsWritten(): void
    {
        $this->createSite(self::OLD_RECORDS);

        [$exitCode, $output] = $this->platform('up-to-date');
        self::assertSame(1, $exitCode);
        self::assertStringContainsString('2 migrations are available to execute', $output);

        [$exitCode, $output] = $this->platform('versions');
        self::assertSame(0, $exitCode);
        self::assertMatchesRegularExpression('/CreateOrders \| migrated \| 2026-11-10 10:00:00 \| 0\.012s/', $output);
        self::assertMatchesRegularExpression('/CreateInvoices \| migrated \| 2026-11-10 10:00:01 \| 0\.034s/', $output);
        self::assertMatchesRegularExpression('/CreateAddresses \| not migrated/', $output);
        self::assertMatchesRegularExpression('/AdjustNothing \| not migrated/', $output);
        self::assertStringNotContainsString(self::PROJECT_MIGRATION, $output);

        [$exitCode, $output] = $this->platform('status');
        self::assertSame(0, $exitCode);
        self::assertMatchesRegularExpression('/Executed \| 2 /', $output);
        self::assertMatchesRegularExpression('/New \| 2 /', $output);

        [$exitCode] = $this->platform('migrate', ['--dry-run' => true]);
        self::assertSame(0, $exitCode);

        $this->assertNothingWasWritten();
    }

    public function testMigrateMovesOldRecordsAndRunsTheRest(): void
    {
        $this->createSite(self::OLD_RECORDS);

        [$exitCode, $output] = $this->platform('migrate');

        self::assertSame(0, $exitCode, $output);
        $this->assertOldRecordsHaveMoved();
        self::assertNotContains('test_order', $this->getTables());
        self::assertNotContains('test_invoice', $this->getTables());
        self::assertContains('test_address', $this->getTables());

        $records = $this->getRecords();
        [$exitCode, $output] = $this->platform('migrate');
        self::assertSame(0, $exitCode);
        self::assertStringContainsString('Already at the latest version', $output);
        self::assertSame($records, $this->getRecords());
    }

    public function testMigrateMovesOldRecordsWhenNothingIsLeftToRun(): void
    {
        $this->useSite([CreateOrders::class, CreateInvoices::class]);
        $this->createSite(self::OLD_RECORDS);

        [$exitCode, $output] = $this->platform('migrate');

        self::assertSame(0, $exitCode, $output);
        self::assertSame([self::PROJECT_MIGRATION => self::PROJECT_RECORD], $this->getRecords(self::PROJECT_TABLE));
        self::assertRecorded([CreateOrders::class, CreateInvoices::class], RecordStorage::TABLE_NAME, $this);
    }

    public function testOldRecordsCountWhenTheNewTableHasRowsAlready(): void
    {
        $this->createSite(self::OLD_RECORDS);
        $this->createRecordTable(RecordStorage::TABLE_NAME, [CreateOrders::class => self::ORDERS_RECORD]);

        [$exitCode, $output] = $this->platform('up-to-date');
        self::assertSame(1, $exitCode);
        self::assertStringContainsString('2 migrations are available to execute', $output);

        [$exitCode, $output] = $this->platform('migrate');
        self::assertSame(0, $exitCode, $output);
        $this->assertOldRecordsHaveMoved();
    }

    public function testTheNewRecordWinsAfterAnInterruptedMove(): void
    {
        $this->createSite(self::OLD_RECORDS);
        $newRecord = ['2026-12-01 08:00:00', 99];
        $this->createRecordTable(RecordStorage::TABLE_NAME, [CreateOrders::class => $newRecord]);

        $this->platform('migrate');

        self::assertSame($newRecord, $this->getRecords()[CreateOrders::class]);
        self::assertSame(self::INVOICES_RECORD, $this->getRecords()[CreateInvoices::class]);
        self::assertSame([self::PROJECT_MIGRATION => self::PROJECT_RECORD], $this->getRecords(self::PROJECT_TABLE));
    }

    public function testRecordsOfTheLastReleaseStayAsTheyAre(): void
    {
        $records = [];
        foreach (self::MIGRATIONS as $second => $migration) {
            $records[$migration] = ['2026-12-01 08:00:0' . $second, $second];
        }
        ksort($records);
        $this->createRecordTable(RecordStorage::TABLE_NAME, $records);

        [$exitCode, $output] = $this->platform('migrate');

        self::assertSame(0, $exitCode, $output);
        self::assertStringContainsString('Already at the latest version', $output);
        self::assertSame($records, $this->getRecords());
        self::assertSame([RecordStorage::TABLE_NAME], $this->getTables());
    }

    public function testNamesOfTheProjectTableAreRespected(): void
    {
        $this->useSite(projectConfig: ['storage' => ['table_storage' => [
            'table_name' => 'site_versions',
            'version_column_name' => 'migration',
            'executed_at_column_name' => 'finishedAt',
            'execution_time_column_name' => 'duration',
        ]]]);
        $this->createRecordTable('site_versions', self::OLD_RECORDS, ['migration', 'finishedAt', 'duration']);

        [$exitCode, $output] = $this->platform('up-to-date');
        self::assertSame(1, $exitCode);
        self::assertStringContainsString('2 migrations are available to execute', $output);

        [$exitCode, $output] = $this->platform('migrate');
        self::assertSame(0, $exitCode, $output);
        $this->assertOldRecordsHaveMoved('site_versions');
    }

    public function testRecordsSurviveWhenTheProjectUsesTheSameTable(): void
    {
        $this->useSite(projectConfig: ['storage' => ['table_storage' => ['table_name' => RecordStorage::TABLE_NAME]]]);
        $this->createRecordTable(RecordStorage::TABLE_NAME, self::OLD_RECORDS);

        [$exitCode, $output] = $this->platform('migrate');

        self::assertSame(0, $exitCode, $output);
        self::assertSame(self::ORDERS_RECORD, $this->getRecords()[CreateOrders::class]);
        self::assertSame(self::PROJECT_RECORD, $this->getRecords()[self::PROJECT_MIGRATION]);
        self::assertCount(5, $this->getRecords());
    }

    public function testRecordsWithoutDateAndDurationAreMoved(): void
    {
        $this->createSite([CreateOrders::class => [null, null]] + self::OLD_RECORDS);

        [$exitCode] = $this->platform('versions');
        self::assertSame(0, $exitCode);

        $this->platform('migrate');
        self::assertSame([null, null], $this->getRecords()[CreateOrders::class]);
    }

    public function testASchemaFilterDoesNotHideTheRecords(): void
    {
        $this->useSite(connection: ['schema_filter' => '~^(?!ibexa_|doctrine_)~']);
        $this->createSite(self::OLD_RECORDS);

        [$exitCode, $output] = $this->platform('migrate');
        self::assertSame(0, $exitCode, $output);
        $this->assertOldRecordsHaveMoved();

        [$exitCode, $output] = $this->platform('migrate');
        self::assertSame(0, $exitCode, $output);
        self::assertStringContainsString('Already at the latest version', $output);
    }

    #[DataProvider('provideMarkCommands')]
    public function testMarkingAMigrationKnowsOldRecords(string $option, int $expectedExitCode, bool $recorded): void
    {
        $this->createSite(self::OLD_RECORDS);

        [$exitCode] = $this->platform('version', ['version' => CreateOrders::class, $option => true]);

        self::assertSame($expectedExitCode, $exitCode);
        [, $output] = $this->platform('versions');
        self::assertStringContainsString('CreateOrders | ' . ($recorded ? 'migrated' : 'not migrated'), $output);
    }

    /**
     * @return iterable<string, array{string, int, bool}>
     */
    public static function provideMarkCommands(): iterable
    {
        yield 'a second record is refused' => ['--add', 1, true];
        yield 'an old record can be deleted' => ['--delete', 0, false];
    }

    /**
     * @param array<string, array{string|null, int|null}> $records
     */
    private function createSite(array $records): void
    {
        $this->createRecordTable(self::PROJECT_TABLE, $records);
    }

    private function assertNothingWasWritten(): void
    {
        self::assertSame([self::PROJECT_TABLE], $this->getTables());
        $expected = self::OLD_RECORDS;
        ksort($expected);
        self::assertSame($expected, $this->getRecords(self::PROJECT_TABLE));
    }

    private function assertOldRecordsHaveMoved(string $projectTable = self::PROJECT_TABLE): void
    {
        $records = $this->getRecords();
        self::assertCount(4, $records);
        self::assertSame(self::ORDERS_RECORD, $records[CreateOrders::class]);
        self::assertSame(self::INVOICES_RECORD, $records[CreateInvoices::class]);
        self::assertArrayHasKey(CreateAddresses::class, $records);
        self::assertArrayHasKey(AdjustNothing::class, $records);
        self::assertSame([self::PROJECT_MIGRATION => self::PROJECT_RECORD], $this->getRecords($projectTable));
    }

    /**
     * Oracle returns names in capitals.
     */
    public function testNamesInCapitalsAreFound(): void
    {
        $columns = ['VERSION', 'EXECUTED_AT', 'EXECUTION_TIME'];
        if (!$this->getConnection()->getDatabasePlatform() instanceof SQLitePlatform) {
            self::markTestSkipped('Only SQLite keeps capitals and finds the table by any spelling, like Oracle.');
        }
        $this->createRecordTable(strtoupper(self::PROJECT_TABLE), self::OLD_RECORDS, $columns);

        self::assertStringContainsString('2 migrations are available to execute', $this->platform('up-to-date')[1]);
        self::assertSame(0, $this->platform('migrate')[0]);
        self::assertRecorded(self::MIGRATIONS, RecordStorage::TABLE_NAME, $this);
        self::assertRecorded([self::PROJECT_MIGRATION], self::PROJECT_TABLE, $this);
    }
}
