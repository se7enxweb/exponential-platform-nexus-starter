<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineMigrations\Migrations;

use Doctrine\DBAL\Connection;
use Doctrine\Migrations\Configuration\Configuration;
use Doctrine\Migrations\Configuration\Connection\ExistingConnection;
use Doctrine\Migrations\Configuration\Migration\ExistingConfiguration;
use Doctrine\Migrations\DependencyFactory;
use Doctrine\Migrations\Generator\DiffGenerator;
use Doctrine\Migrations\Generator\FileBuilder;
use Doctrine\Migrations\Generator\Generator;
use Doctrine\Migrations\InlineParameterFormatter;
use Doctrine\Migrations\Metadata\Storage\MetadataStorage;
use Doctrine\Migrations\Metadata\Storage\TableMetadataStorageConfiguration;
use Doctrine\Migrations\MigrationsRepository;
use Doctrine\Migrations\Provider\EmptySchemaProvider;
use Doctrine\Migrations\SchemaDumper;
use Doctrine\Migrations\Tools\Console\ConsoleInputMigratorConfigurationFactory;
use Doctrine\Migrations\Tools\Console\MigratorConfigurationFactory;
use Doctrine\Migrations\Version\Comparator;
use Doctrine\Migrations\Version\DbalExecutor;
use Doctrine\Migrations\Version\Executor;
use Ibexa\Bundle\DoctrineMigrations\Comparator\IbexaMigrationComparator;
use Ibexa\Bundle\DoctrineMigrations\Generator\PlatformMigrationGenerator;
use Ibexa\Bundle\DoctrineMigrations\Generator\SqlFileBuilder;
use Ibexa\Bundle\DoctrineMigrations\Generator\VersionTablesDiffGenerator;
use Ibexa\Contracts\DoctrineMigrations\Migrations\MigrationRunContext;
use Psr\Log\LoggerInterface;

/**
 * Builds a Doctrine Migrations setup of its own for platform migrations.
 *
 * It only reads the project's configuration: where to write new classes, how to use transactions, and where older
 * releases recorded.
 */
final class DependencyFactoryBuilder
{
    private const string TEMPLATE = __DIR__ . '/../Resources/templates/migration.php.tpl';

    /**
     * @param array<string, class-string> $classes classes of the migrations by service id
     */
    public function __construct(
        private readonly Connection $connection,
        private readonly Configuration $projectConfiguration,
        private readonly MigrationsRepository $repository,
        private readonly MigrationRunContext $runContext,
        private readonly ?LoggerInterface $logger = null,
        private readonly array $classes = [],
    ) {
    }

    /**
     * Everything is registered as a definition, so the factory is still unused and open for other services.
     */
    public function build(): DependencyFactory
    {
        $factory = DependencyFactory::fromConnection(
            new ExistingConfiguration($this->createConfiguration()),
            new ExistingConnection($this->connection),
            $this->logger,
        );

        $definitions = [
            Comparator::class => fn (): Comparator => new IbexaMigrationComparator(null, $this->classes),
            MigrationsRepository::class => fn (): MigrationsRepository => $this->repository,
            MetadataStorage::class => $this->createStorage(...),
            MigratorConfigurationFactory::class => static fn (DependencyFactory $factory): MigratorConfigurationFactory => new DryRunConfigurationFactory(
                new ConsoleInputMigratorConfigurationFactory($factory->getConfiguration()),
                $factory->getMetadataStorage(),
            ),
            Executor::class => $this->createExecutor(...),
            FileBuilder::class => fn (): FileBuilder => new SqlFileBuilder($this->connection),
            Generator::class => static fn (DependencyFactory $factory): Generator => new PlatformMigrationGenerator($factory->getConfiguration()),
            DiffGenerator::class => $this->createDiffGenerator(...),
            SchemaDumper::class => $this->createSchemaDumper(...),
        ];
        foreach ($definitions as $id => $definition) {
            $factory->setDefinition($id, $definition);
        }

        return $factory;
    }

    private function createConfiguration(): Configuration
    {
        $configuration = new Configuration();
        $configuration->setMetadataStorageConfiguration(RecordStorage::createTableConfiguration());
        $configuration->setCustomTemplate(self::TEMPLATE);
        $configuration->setCheckDatabasePlatform($this->projectConfiguration->isDatabasePlatformChecked());
        $configuration->setAllOrNothing($this->projectConfiguration->isAllOrNothing());
        $configuration->setTransactional($this->projectConfiguration->isTransactional());

        foreach ($this->projectConfiguration->getMigrationDirectories() as $namespace => $directory) {
            $configuration->addMigrationsDirectory($namespace, $directory);
        }

        if ($this->projectConfiguration->areMigrationsOrganizedByYearAndMonth()) {
            $configuration->setMigrationsAreOrganizedByYearAndMonth();
        } elseif ($this->projectConfiguration->areMigrationsOrganizedByYear()) {
            $configuration->setMigrationsAreOrganizedByYear();
        }

        return $configuration;
    }

    private function getProjectTable(): ?TableMetadataStorageConfiguration
    {
        $configuration = $this->projectConfiguration->getMetadataStorageConfiguration()
            ?? new TableMetadataStorageConfiguration();

        return $configuration instanceof TableMetadataStorageConfiguration ? $configuration : null;
    }

    /**
     * @return list<string>
     */
    private function getVersionTables(): array
    {
        $projectTable = $this->getProjectTable();

        return $projectTable === null
            ? [RecordStorage::TABLE_NAME]
            : [RecordStorage::TABLE_NAME, $projectTable->getTableName()];
    }

    private function createStorage(DependencyFactory $factory): MetadataStorage
    {
        return new RecordStorage(
            $this->connection,
            $factory->getMigrationRepository(),
            $factory->getVersionComparator(),
            $this->getProjectTable(),
        );
    }

    private function createExecutor(DependencyFactory $factory): Executor
    {
        $schemaDiffProvider = new DryRunSchemaDiffProvider($factory->getSchemaDiffProvider());

        return new PlatformExecutor(
            new DbalExecutor(
                $factory->getMetadataStorage(),
                $factory->getEventDispatcher(),
                $factory->getConnection(),
                $schemaDiffProvider,
                $factory->getLogger(),
                new InlineParameterFormatter($factory->getConnection()),
                $factory->getStopwatch(),
            ),
            $schemaDiffProvider,
            $this->runContext,
            $factory->getLogger(),
        );
    }

    private function createDiffGenerator(DependencyFactory $factory): DiffGenerator
    {
        $schemaManager = $this->connection->createSchemaManager();

        return new VersionTablesDiffGenerator(
            $this->connection->getConfiguration(),
            $schemaManager,
            $factory->getSchemaProvider(),
            $this->connection->getDatabasePlatform(),
            $factory->getMigrationGenerator(),
            $factory->getMigrationSqlGenerator(),
            new EmptySchemaProvider($schemaManager),
            $this->getVersionTables(),
        );
    }

    private function createSchemaDumper(DependencyFactory $factory): SchemaDumper
    {
        return new SchemaDumper(
            $this->connection->getDatabasePlatform(),
            $this->connection->createSchemaManager(),
            $factory->getMigrationGenerator(),
            $factory->getMigrationSqlGenerator(),
            array_map(
                static fn (string $table): string => '/^' . preg_quote($table, '/') . '$/',
                $this->getVersionTables(),
            ),
        );
    }
}
