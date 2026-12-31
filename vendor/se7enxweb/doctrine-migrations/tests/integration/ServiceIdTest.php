<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Integration;

use Ibexa\Bundle\DoctrineMigrations\Migrations\RecordStorage;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\AdjustNothing;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateInvoices;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateOrders;

/**
 * Migrations whose service id is not their class name. The id is what is recorded.
 */
final class ServiceIdTest extends IntegrationTestCase
{
    private const array SERVICES = ['app.z_orders' => CreateOrders::class, 'app.a_invoices' => CreateInvoices::class];
    private const array RECORDS = [
        'app.a_invoices' => ['2026-11-10 10:00:01', 34],
        'app.z_orders' => ['2026-11-10 10:00:00', 12],
    ];

    protected function setUp(): void
    {
        parent::setUp();
        $this->useSite(self::SERVICES);
    }

    public function testTheIdIsRecordedAndTheClassGivesTheOrder(): void
    {
        [$exitCode, $output] = $this->platform('migrate');

        self::assertSame(0, $exitCode, $output);
        self::assertSame(array_keys(self::RECORDS), array_keys($this->getRecords()));
        self::assertStringContainsString('app.a_invoices', $this->platform('current')[1]);
        self::assertSame(0, $this->platform('up-to-date')[0]);
    }

    public function testARecordInTheOwnTableCounts(): void
    {
        $this->createRecordTable(RecordStorage::TABLE_NAME, self::RECORDS);

        $this->assertNothingIsLeftToDo();
    }

    public function testARecordInTheTableOfTheProjectCounts(): void
    {
        $this->createRecordTable(self::PROJECT_TABLE, self::RECORDS);

        self::assertSame(0, $this->platform('up-to-date')[0]);
        self::assertSame(self::RECORDS, $this->getRecords(self::PROJECT_TABLE));

        // Records move with the first migration that runs.
        $this->useSite(self::SERVICES + ['app.last' => AdjustNothing::class]);
        self::assertSame(0, $this->platform('migrate')[0]);
        self::assertRecorded([], self::PROJECT_TABLE, $this);

        $records = $this->getRecords();
        self::assertSame(['app.a_invoices', 'app.last', 'app.z_orders'], array_keys($records));
        unset($records['app.last']);
        self::assertSame(self::RECORDS, $records);
        self::assertNotContains('test_order', $this->getTables());
    }

    public function testMigrateDoesNothingWithRecordsInTheTableOfTheProject(): void
    {
        $this->createRecordTable(self::PROJECT_TABLE, self::RECORDS);

        $this->assertNothingIsLeftToDo();
    }

    public function testTwoServicesOfOneClassAreTwoMigrations(): void
    {
        $this->useSite(['app.first' => AdjustNothing::class, 'app.second' => AdjustNothing::class]);
        $this->createRecordTable(RecordStorage::TABLE_NAME, ['app.first' => ['2026-11-10 10:00:00', 12]]);

        self::assertStringContainsString('1 migration is available', $this->platform('up-to-date')[1]);
        self::assertSame(0, $this->platform('migrate')[0]);
        self::assertSame(['app.first', 'app.second'], array_keys($this->getRecords()));
    }

    private function assertNothingIsLeftToDo(): void
    {
        self::assertSame(0, $this->platform('up-to-date')[0]);
        [$exitCode, $output] = $this->platform('migrate');
        self::assertSame(0, $exitCode, $output);
        self::assertSame(self::RECORDS, $this->getRecords());
        self::assertNotContains('test_order', $this->getTables());
    }
}
