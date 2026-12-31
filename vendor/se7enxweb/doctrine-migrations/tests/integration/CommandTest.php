<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Integration;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Ibexa\Bundle\DoctrineMigrations\Migrations\RecordStorage;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateAddresses;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateInvoices;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateOrders;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\FailInTheMiddle;

final class CommandTest extends IntegrationTestCase
{
    public function testRecordsAreDeletedAndAddedByHand(): void
    {
        $this->platform('migrate');

        self::assertSame(0, $this->platform('version', ['version' => CreateAddresses::class, '--delete' => true])[0]);
        self::assertArrayNotHasKey(CreateAddresses::class, $this->getRecords());

        self::assertSame(0, $this->platform('version', ['version' => CreateAddresses::class, '--add' => true])[0]);
        self::assertArrayHasKey(CreateAddresses::class, $this->getRecords());

        [$exitCode, $output] = $this->platform('version', ['version' => CreateAddresses::class, '--add' => true]);
        self::assertNotSame(0, $exitCode);
        self::assertStringContainsString('already exists', $output);

        [$exitCode] = $this->platform('version', ['version' => 'No\Such\Migration', '--add' => true]);
        self::assertNotSame(0, $exitCode);
    }

    public function testAMigrationCanBeSkippedOnANewSite(): void
    {
        [$exitCode, $output] = $this->platform('version', ['version' => CreateOrders::class, '--add' => true]);
        self::assertSame(0, $exitCode, $output);

        $this->platform('migrate');
        self::assertNotContains('test_order', $this->getTables());
        self::assertRecorded(self::MIGRATIONS, RecordStorage::TABLE_NAME, $this);
    }

    public function testExecuteRunsTheNamedMigrationOnly(): void
    {
        [$exitCode, $output] = $this->platform('execute', ['versions' => [CreateInvoices::class], '--up' => true]);

        self::assertSame(0, $exitCode, $output);
        self::assertRecorded([CreateInvoices::class], RecordStorage::TABLE_NAME, $this);
        self::assertSame([RecordStorage::TABLE_NAME, 'test_invoice'], $this->getTables());

        $records = $this->getRecords();
        [$exitCode] = $this->platform('execute', ['versions' => [CreateInvoices::class], '--down' => true]);
        self::assertNotSame(0, $exitCode);
        self::assertSame($records, $this->getRecords());
    }

    public function testAMigrationThatSortsBeforeAFinishedOneStillRuns(): void
    {
        $this->useSite([CreateAddresses::class]);
        $this->platform('migrate');

        $this->useSite([CreateAddresses::class, CreateOrders::class]);
        self::assertSame(1, $this->platform('up-to-date')[0]);
        self::assertSame(0, $this->platform('migrate')[0]);
        self::assertRecorded([CreateAddresses::class, CreateOrders::class], RecordStorage::TABLE_NAME, $this);
    }

    public function testARecordWithoutItsClassIsReported(): void
    {
        $this->platform('migrate');
        $this->getConnection()->insert(RecordStorage::TABLE_NAME, ['version' => 'Vendor\Gone\Migration']);

        self::assertSame(0, $this->platform('up-to-date')[0]);
        self::assertSame(2, $this->platform('up-to-date', ['--fail-on-unregistered' => true])[0]);

        [$exitCode, $output] = $this->platform('migrate');
        self::assertSame(0, $exitCode);
        self::assertStringContainsString('Already at the latest version', $output);

        // Doctrine warns when it goes through the finished migrations, which it does when there is something to run.
        $this->getConnection()->delete(RecordStorage::TABLE_NAME, ['version' => self::MIGRATIONS[3]]);
        [$exitCode, $output] = $this->platform('migrate');
        self::assertSame(0, $exitCode, $output);
        self::assertStringContainsString('previously executed migrations in the database that are not registered', $output);
        self::assertStringContainsString('Vendor\Gone\Migration', $output);
    }

    public function testMigrateWithoutAnyMigration(): void
    {
        $this->useSite([]);

        self::assertSame(1, $this->platform('migrate')[0]);
        self::assertSame(0, $this->platform('migrate', ['--allow-no-migration' => true])[0]);
    }

    public function testUnknownVersion(): void
    {
        [$exitCode, $output] = $this->platform('migrate', ['version' => 'No\Such\Migration']);

        self::assertSame(1, $exitCode);
        self::assertStringContainsString('Unknown version', $output);
    }

    public function testProjectAndPlatformStayApart(): void
    {
        self::assertSame(0, $this->platform('migrate')[0]);
        self::assertNotContains('test_project', $this->getTables());

        [$exitCode, $output] = $this->console('doctrine:migrations:migrate');
        self::assertSame(0, $exitCode, $output);
        self::assertContains('test_project', $this->getTables());
        self::assertRecorded([self::PROJECT_MIGRATION], self::PROJECT_TABLE, $this);
        self::assertRecorded(self::MIGRATIONS, RecordStorage::TABLE_NAME, $this);
    }

    public function testTheProjectRunsItsOwnMigrationsOnly(): void
    {
        // The setting makes Doctrine's bundle collect every autoconfigured migration service.
        $this->useSite(projectConfig: ['enable_service_migrations' => true, 'migrations_paths' => []]);

        [, $output] = $this->console('doctrine:migrations:up-to-date');
        self::assertStringNotContainsString('available to execute', $output);
        self::assertStringContainsString('4 migrations are available', $this->platform('up-to-date')[1]);
    }

    public function testRollupIsNotOffered(): void
    {
        [, $output] = $this->console('list', ['namespace' => 'ibexa:doctrine:migrations']);

        self::assertStringNotContainsString('rollup', $output);
        self::assertStringNotContainsString('[migrate]', $output, 'Short names belong to the commands of the project.');
        foreach (['current', 'latest', 'migrate', 'versions', 'version', 'sync-metadata-storage'] as $name) {
            self::assertStringContainsString('ibexa:doctrine:migrations:' . $name . ' ', $output);
        }
    }

    public function testCurrentAndLatest(): void
    {
        $this->platform('migrate', ['version' => 'next']);

        self::assertStringContainsString(CreateOrders::class, $this->platform('current')[1]);
        self::assertStringContainsString(self::MIGRATIONS[3], $this->platform('latest')[1]);
    }

    public function testAFailedMigrationIsNotRecorded(): void
    {
        $this->useSite([CreateOrders::class, FailInTheMiddle::class]);

        [$exitCode, $output] = $this->platform('migrate');

        self::assertNotSame(0, $exitCode);
        self::assertRecorded([CreateOrders::class], RecordStorage::TABLE_NAME, $this);
        if ($this->getConnection()->getDatabasePlatform() instanceof AbstractMySQLPlatform) {
            self::assertContains('test_partial', $this->getTables());
            self::assertStringContainsString('on one server only', $output);
        } else {
            self::assertNotContains('test_partial', $this->getTables());
            self::assertStringNotContainsString('on one server only', $output);
        }
    }

    public function testAllOrNothingOfTheProjectCounts(): void
    {
        $this->useSite([CreateOrders::class, FailInTheMiddle::class], projectConfig: ['all_or_nothing' => true]);

        [$exitCode, $output] = $this->platform('migrate');

        self::assertNotSame(0, $exitCode);
        self::assertRecorded([], RecordStorage::TABLE_NAME, $this);
        self::assertSame([RecordStorage::TABLE_NAME], $this->getTables());
        if ($this->getConnection()->getDatabasePlatform() instanceof AbstractMySQLPlatform) {
            // Doctrine refuses what these databases cannot do, before anything has run.
            self::assertStringContainsString('all-or-nothing', $output);
        }

        // The option wins over the setting.
        $this->platform('migrate', ['--no-all-or-nothing' => true]);
        self::assertRecorded([CreateOrders::class], RecordStorage::TABLE_NAME, $this);
    }

    public function testTheAllOrNothingOptionCounts(): void
    {
        $this->useSite([CreateOrders::class, FailInTheMiddle::class]);

        self::assertNotSame(0, $this->platform('migrate', ['--all-or-nothing' => null])[0]);
        self::assertRecorded([], RecordStorage::TABLE_NAME, $this);
    }

    /**
     * The kernel of the test site is a compiler pass. Symfony runs it after those of all bundles.
     */
    public function testACompilerPassOfTheSiteCanAddTheTag(): void
    {
        foreach ([false, true] as $enabled) {
            $this->useSite(
                projectConfig: ['enable_service_migrations' => $enabled, 'migrations_paths' => []],
                tagLate: true,
            );

            self::assertStringContainsString('4 migrations are available', $this->platform('up-to-date')[1]);
            [, $output] = $this->console('doctrine:migrations:up-to-date');
            self::assertStringNotContainsString('available to execute', $output);
        }

        [$exitCode, $output] = $this->platform('migrate');
        self::assertSame(0, $exitCode, $output);
        self::assertRecorded(self::MIGRATIONS, RecordStorage::TABLE_NAME, $this);
    }
}
