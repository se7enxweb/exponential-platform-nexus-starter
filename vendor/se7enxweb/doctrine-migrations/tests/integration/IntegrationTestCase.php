<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Integration;

use Doctrine\DBAL\Connection;
use Doctrine\Migrations\DependencyFactory;
use Ibexa\Bundle\DoctrineMigrations\Migrations\RecordStorage;
use Ibexa\Contracts\DoctrineMigrations\Migrations\IbexaOnlyDependencyFactory;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\AdjustNothing;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateAddresses;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateInvoices;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateOrders;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Project\Version20260101000000;
use PHPUnit\Framework\TestCase;
use Psr\Container\ContainerInterface;
use Symfony\Bundle\FrameworkBundle\Console\Application;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Tester\ApplicationTester;

abstract class IntegrationTestCase extends TestCase
{
    /** In running order, while the order of the names is the other way round. */
    protected const array MIGRATIONS = [
        CreateOrders::class,
        CreateInvoices::class,
        CreateAddresses::class,
        AdjustNothing::class,
    ];

    protected const string PROJECT_TABLE = 'doctrine_migration_versions';
    protected const string PROJECT_MIGRATION = Version20260101000000::class;
    protected const string PROJECT_DIRECTORY = __DIR__ . '/Fixtures/Project';

    private ?TestKernel $kernel = null;

    protected function setUp(): void
    {
        $this->useSite();
        $connection = $this->getConnection();
        foreach ($this->getTables() as $table) {
            $connection->executeStatement('DROP TABLE ' . $table);
        }
    }

    protected function tearDown(): void
    {
        $this->kernel?->shutdown();
        $this->kernel = null;
        restore_exception_handler();
    }

    /**
     * @param array<class-string> $migrations
     * @param mixed ...$settings further arguments of the test kernel, by name
     */
    protected function useSite(
        array $migrations = self::MIGRATIONS,
        string $projectDirectory = self::PROJECT_DIRECTORY,
        mixed ...$settings,
    ): TestKernel {
        $this->kernel?->shutdown();
        $this->kernel = new TestKernel($migrations, $projectDirectory, ...$settings); // @phpstan-ignore argument.type
        $this->kernel->boot();

        return $this->kernel;
    }

    /**
     * Runs one console command in a process state of its own, as a shell would.
     *
     * @param array<string, mixed> $input
     *
     * @return array{int, string} exit code and output, with line breaks and padding reduced to single spaces
     */
    protected function console(
        string $command,
        array $input = [],
        int $verbosity = OutputInterface::VERBOSITY_NORMAL,
    ): array {
        assert($this->kernel !== null);
        $this->kernel->shutdown();
        $this->kernel->boot();

        $application = new Application($this->kernel);
        $application->setAutoExit(false);
        $tester = new ApplicationTester($application);
        $exitCode = $tester->run(['command' => $command] + $input, ['interactive' => false, 'verbosity' => $verbosity]);

        return [$exitCode, (string)preg_replace('/\s+/', ' ', $tester->getDisplay())];
    }

    /**
     * @param array<string, mixed> $input
     *
     * @return array{int, string}
     */
    protected function platform(
        string $command,
        array $input = [],
        int $verbosity = OutputInterface::VERBOSITY_NORMAL,
    ): array {
        return $this->console('ibexa:doctrine:migrations:' . $command, $input, $verbosity);
    }

    protected function getConnection(): Connection
    {
        assert($this->kernel !== null);
        $connection = $this->kernel->getContainer()->get('ibexa.persistence.connection');
        assert($connection instanceof Connection);

        return $connection;
    }

    protected function getDependencyFactory(): DependencyFactory
    {
        assert($this->kernel !== null);
        $container = $this->kernel->getContainer()->get('test.service_container');
        assert($container instanceof ContainerInterface);
        $factory = $container->get(IbexaOnlyDependencyFactory::SERVICE_ID);
        assert($factory instanceof DependencyFactory);

        return $factory;
    }

    /**
     * @return list<string>
     */
    protected function getTables(): array
    {
        $tables = $this->getConnection()->createSchemaManager()->listTableNames();
        sort($tables);

        return array_map(static fn (string $table): string => (string)preg_replace('/^public\./', '', $table), $tables);
    }

    /**
     * @return array<string, array{string|null, int|null}> date and duration by version, sorted by version
     */
    protected function getRecords(string $table = RecordStorage::TABLE_NAME): array
    {
        /** @var list<array{string, string|null, int|string|null}> $rows */
        $rows = $this->getConnection()->fetchAllNumeric('SELECT * FROM ' . $table);

        $records = [];
        foreach ($rows as [$version, $date, $duration]) {
            $records[$version] = [$date, $duration === null ? null : (int)$duration];
        }
        ksort($records);

        return $records;
    }

    /**
     * @param array<string, array{string|null, int|null}> $records
     * @param array{string, string, string} $columns
     */
    protected function createRecordTable(
        string $table,
        array $records,
        array $columns = ['version', 'executed_at', 'execution_time'],
    ): void {
        $connection = $this->getConnection();
        $connection->executeStatement(sprintf(
            'CREATE TABLE %s (%s VARCHAR(191) NOT NULL, %s %s DEFAULT NULL, %s INTEGER DEFAULT NULL, PRIMARY KEY (%2$s))',
            $table,
            $columns[0],
            $columns[1],
            $connection->getDatabasePlatform()->getDateTimeTypeDeclarationSQL([]),
            $columns[2],
        ));
        foreach ($records as $version => [$date, $duration]) {
            $connection->insert($table, array_combine($columns, [$version, $date, $duration]));
        }
    }

    /**
     * @param list<class-string> $expected
     */
    protected static function assertRecorded(array $expected, string $table, self $test): void
    {
        sort($expected);
        self::assertSame($expected, array_keys($test->getRecords($table)));
    }
}
