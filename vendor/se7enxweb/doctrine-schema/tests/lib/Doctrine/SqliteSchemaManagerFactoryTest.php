<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Doctrine;

use Doctrine\Bundle\DoctrineBundle\DoctrineBundle;
use Doctrine\DBAL\Configuration;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Exception\DriverException;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Schema\AbstractSchemaManager;
use Doctrine\DBAL\Schema\DefaultSchemaManagerFactory;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\DBAL\Schema\SchemaManagerFactory;
use Doctrine\DBAL\Schema\SQLiteSchemaManager as DoctrineSqliteSchemaManager;
use Doctrine\DBAL\Schema\Table;
use Doctrine\DBAL\Types\Type;
use Doctrine\DBAL\Types\Types;
use Ibexa\Bundle\DoctrineSchema\Doctrine\SqliteSchemaManagerFactory;
use Ibexa\Bundle\DoctrineSchema\DoctrineSchemaBundle;
use Ibexa\DoctrineSchema\Database\DbPlatform\OracleDbPlatform;
use Ibexa\DoctrineSchema\Database\DbPlatform\SqlServerDbPlatform;
use Ibexa\DoctrineSchema\Database\Oracle\OracleSchemaManager;
use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSchemaManager;
use Ibexa\DoctrineSchema\Database\SqlServer\SqlServerSchemaManager;
use Ibexa\Tests\DoctrineSchema\Driver\Sqlite\TemporaryDirectoryTrait;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Symfony\Bundle\FrameworkBundle\FrameworkBundle;
use Symfony\Component\Config\Loader\LoaderInterface;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\HttpKernel\Kernel;

final class SqliteSchemaManagerFactoryTest extends TestCase
{
    use TemporaryDirectoryTrait;

    /**
     * @param string[] $contentTables
     */
    #[DataProvider('provideVirtualTables')]
    public function testVirtualTablesAreNoPartOfTheSchema(
        string $definition,
        array $contentTables
    ): void {
        $connection = $this->createConnection();
        try {
            $connection->executeStatement('CREATE VIRTUAL TABLE Audit_Search USING ' . $definition);
        } catch (DriverException $exception) {
            self::markTestSkipped($exception->getMessage());
        }
        $connection->executeStatement('CREATE TABLE article (id INTEGER PRIMARY KEY, title VARCHAR(20) NOT NULL)');
        $connection->executeStatement('CREATE TABLE audit_search_note (id INTEGER PRIMARY KEY)');
        $connection->executeStatement('CREATE INDEX article_title ON article (title)');
        $connection->executeStatement('ANALYZE');

        $schemaManager = $connection->createSchemaManager();
        self::assertSame(['article', 'audit_search_note'], $this->getTableNames($schemaManager->introspectSchema()->getTables()));
        self::assertSame(['article', 'audit_search_note'], $this->getTableNames($schemaManager->listTables()));
        self::assertSame(['article', 'audit_search_note'], $this->getTableNames($schemaManager->introspectTables()));
        $names = array_map(strtolower(...), $schemaManager->listTableNames());
        foreach ($contentTables as $table) {
            self::assertContains($table, $names, 'the names of all tables are listed');
        }
        self::assertTrue($schemaManager->tablesExist(['audit_search', 'article']));
        self::assertArrayHasKey('article_title', $schemaManager->listTableIndexes('article'), 'indexes of one table');
    }

    /**
     * @return iterable<string, array{string, string[]}>
     */
    public static function provideVirtualTables(): iterable
    {
        yield 'FTS5' => [
            "fts5(search_text, content='', columnsize=1)",
            ['audit_search_config', 'audit_search_data', 'audit_search_docsize', 'audit_search_idx'],
        ];
        yield 'FTS5 with its own content' => ['fts5(search_text)', ['audit_search_content']];
        yield 'FTS4' => ['fts4(search_text)', ['audit_search_content', 'audit_search_segdir', 'audit_search_segments']];
        yield 'module in quotes' => ['"fts5"(search_text)', ['audit_search_content']];
        yield 'R-Tree' => ['rtree(id, x1, x2)', ['audit_search_node', 'audit_search_parent', 'audit_search_rowid']];
    }

    /**
     * Doctrine drops every table nobody describes to it. The tables of a full-text index are never among them.
     */
    public function testNoComparisonDropsAFullTextIndex(): void
    {
        $connection = $this->createConnection();
        $connection->executeStatement('CREATE VIRTUAL TABLE audit_search USING fts5(search_text)');
        $connection->executeStatement("INSERT INTO audit_search (search_text) VALUES ('signed in')");
        $connection->executeStatement('CREATE TABLE article (id INTEGER PRIMARY KEY)');

        $schemaManager = $connection->createSchemaManager();
        $wanted = new Schema();
        $wanted->createTable('page')->addColumn('id', Types::INTEGER);
        $diff = $schemaManager->createComparator()->compareSchemas($schemaManager->introspectSchema(), $wanted);
        $statements = $connection->getDatabasePlatform()->getAlterSchemaSQL($diff);

        self::assertSame(['CREATE TABLE page (id INTEGER NOT NULL)', 'DROP TABLE article'], $statements);
        foreach ($statements as $statement) {
            $connection->executeStatement($statement);
        }
        self::assertSame(
            1,
            (int)$connection->fetchOne("SELECT COUNT(*) FROM audit_search WHERE audit_search MATCH 'signed'")
        );
    }

    public function testAColumnWithoutATypeIsRead(): void
    {
        $connection = $this->createConnection();
        $connection->executeStatement("CREATE TABLE setting (id INTEGER PRIMARY KEY, value, note TEXT DEFAULT 'x')");

        $table = $connection->createSchemaManager()->introspectTable('setting');

        self::assertSame(
            [Types::INTEGER, Types::BLOB, Types::TEXT],
            [
                Type::lookupName($table->getColumn('id')->getType()),
                Type::lookupName($table->getColumn('value')->getType()),
                Type::lookupName($table->getColumn('note')->getType()),
            ]
        );
    }

    /**
     * A table belongs to a full-text index by the name of that index, not by how its own name ends.
     */
    public function testOrdinaryTablesWithSuchNamesStay(): void
    {
        $connection = $this->createConnection();
        $connection->executeStatement('CREATE VIRTUAL TABLE audit_search USING fts5(search_text)');
        $ordinary = ['audit_config', 'audit_search_segments', 'exp_config', 'my_audit_search_idx', 'something_data'];
        foreach ($ordinary as $table) {
            $connection->executeStatement('CREATE TABLE ' . $table . ' (id INTEGER PRIMARY KEY)');
        }

        $schema = $connection->createSchemaManager()->introspectSchema();

        self::assertSame($ordinary, $this->getTableNames($schema->getTables()));
    }

    /**
     * From the schema of the database to the wanted one, and back, as a migration needs it.
     */
    public function testNoStatementOfAMigrationNamesAFullTextIndex(): void
    {
        $connection = $this->createConnection();
        $connection->executeStatement('CREATE VIRTUAL TABLE audit_search USING fts5(search_text)');
        $connection->executeStatement('CREATE TABLE article (id INTEGER PRIMARY KEY)');
        $schemaManager = $connection->createSchemaManager();
        $platform = $connection->getDatabasePlatform();
        $comparator = $schemaManager->createComparator();

        $up = $platform->getAlterSchemaSQL(
            $comparator->compareSchemas($schemaManager->introspectSchema(), new Schema())
        );
        $down = $platform->getAlterSchemaSQL(
            $comparator->compareSchemas(new Schema(), $schemaManager->introspectSchema())
        );

        self::assertSame(['DROP TABLE article'], $up);
        self::assertStringNotContainsString('audit_search', implode(PHP_EOL, $down));
        self::assertStringContainsString('CREATE TABLE article', implode(PHP_EOL, $down));
    }

    public function testNoChangeIsProposedForAColumnWithoutAType(): void
    {
        $connection = $this->createConnection();
        $connection->executeStatement('CREATE TABLE setting (amount INTEGER NOT NULL, value)');
        $schemaManager = $connection->createSchemaManager();
        $wanted = new Schema();
        $table = $wanted->createTable('setting');
        $table->addColumn('amount', Types::INTEGER);
        $table->addColumn('value', Types::BLOB, ['notnull' => false]);

        $diff = $schemaManager->createComparator()->compareSchemas($schemaManager->introspectSchema(), $wanted);

        self::assertSame([], $connection->getDatabasePlatform()->getAlterSchemaSQL($diff));
    }

    public function testOtherSchemaManagersAreReturnedAsTheyAre(): void
    {
        $connection = DriverManager::getConnection(['driver' => 'pdo_mysql', 'serverVersion' => '8.0.36']);
        $factory = new SqliteSchemaManagerFactory(new DefaultSchemaManagerFactory());
        self::assertSame(
            (new DefaultSchemaManagerFactory())->createSchemaManager($connection)::class,
            $factory->createSchemaManager($connection)::class
        );

        $connection = DriverManager::getConnection(['driver' => 'pdo_sqlite', 'memory' => true]);
        $ofTheProject = new class($connection, new SQLitePlatform()) extends DoctrineSqliteSchemaManager {};
        $inner = self::createStub(SchemaManagerFactory::class);
        $inner->method('createSchemaManager')->willReturn($ofTheProject);
        self::assertSame($ofTheProject, (new SqliteSchemaManagerFactory($inner))->createSchemaManager($connection));
    }

    public function testAProjectNeedsNoConfiguration(): void
    {
        self::assertInstanceOf(SqliteSchemaManager::class, $this->createSchemaManagerOfAProject([], []));
        self::assertInstanceOf(
            SqliteSchemaManager::class,
            $this->createSchemaManagerOfAProject([], ['sqlite' => ['enabled' => false]]),
            'without the driver of the package as well'
        );
    }

    #[DataProvider('provideOtherPlatforms')]
    public function testTheSchemaManagersOfThisPackageAreReturnedAsTheyAre(
        AbstractPlatform $platform,
        string $expectedClass
    ): void {
        $connection = self::createStub(Connection::class);
        $connection->method('getDatabasePlatform')->willReturn($platform);
        $factory = new SqliteSchemaManagerFactory(new DefaultSchemaManagerFactory());

        self::assertSame($expectedClass, $factory->createSchemaManager($connection)::class);
    }

    /**
     * @return iterable<string, array{AbstractPlatform, class-string}>
     */
    public static function provideOtherPlatforms(): iterable
    {
        yield 'Oracle' => [new OracleDbPlatform(), OracleSchemaManager::class];
        yield 'SQL Server' => [new SqlServerDbPlatform(), SqlServerSchemaManager::class];
    }

    /**
     * @param array<string, mixed> $dbal
     * @param array<string, mixed> $schemaConfig
     *
     * @return AbstractSchemaManager<AbstractPlatform>
     */
    private function createSchemaManagerOfAProject(
        array $dbal,
        array $schemaConfig
    ): AbstractSchemaManager {
        $kernel = new class($this->createTemporaryDirectory(), $dbal, $schemaConfig) extends Kernel {
            /**
             * @param array<string, mixed> $dbal
             * @param array<string, mixed> $schemaConfig
             */
            public function __construct(
                private readonly string $directory,
                private readonly array $dbal,
                private readonly array $schemaConfig
            ) {
                parent::__construct('test' . substr(md5($directory), 0, 8), false);
            }

            public function registerBundles(): iterable
            {
                return [new FrameworkBundle(), new DoctrineBundle(), new DoctrineSchemaBundle()];
            }

            public function registerContainerConfiguration(LoaderInterface $loader): void
            {
                $loader->load(function (ContainerBuilder $container): void {
                    $container->loadFromExtension('framework', ['secret' => 'test', 'http_method_override' => false]);
                    $url = 'sqlite:///' . $this->directory . '/data.db';
                    $container->loadFromExtension('doctrine', ['dbal' => ['url' => $url] + $this->dbal]);
                    $container->loadFromExtension('ibexa_doctrine_schema', $this->schemaConfig);
                });
            }

            public function getProjectDir(): string
            {
                return $this->directory;
            }

            public function getCacheDir(): string
            {
                return $this->directory . '/cache';
            }

            public function getLogDir(): string
            {
                return $this->directory . '/log';
            }
        };
        $kernel->boot();
        $connection = $kernel->getContainer()->get('doctrine.dbal.default_connection');
        self::assertInstanceOf(Connection::class, $connection);

        // the kernel's error handler would outlive the test
        restore_exception_handler();

        return $connection->createSchemaManager();
    }

    private function createConnection(): Connection
    {
        $configuration = new Configuration();
        $configuration->setSchemaManagerFactory(new SqliteSchemaManagerFactory(new DefaultSchemaManagerFactory()));

        return DriverManager::getConnection(['driver' => 'pdo_sqlite', 'memory' => true], $configuration);
    }

    /**
     * @param Table[] $tables
     *
     * @return string[]
     */
    private function getTableNames(array $tables): array
    {
        $names = array_map(static fn (Table $table): string => $table->getObjectName()->getUnqualifiedName()->getValue(), $tables);
        sort($names);

        return $names;
    }
}
