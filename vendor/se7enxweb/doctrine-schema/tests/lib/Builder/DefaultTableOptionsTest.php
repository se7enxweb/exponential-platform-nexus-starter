<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Builder;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Schema\Schema;
use Ibexa\Bundle\DoctrineSchema\Command\DumpSqlCommand;
use Ibexa\Bundle\DoctrineSchema\DependencyInjection\DoctrineSchemaExtension;
use Ibexa\Contracts\DoctrineSchema\Database\DefaultTableOptions;
use Ibexa\Contracts\DoctrineSchema\Event\SchemaBuilderEvent;
use Ibexa\Contracts\DoctrineSchema\SchemaBuilderEvents;
use Ibexa\Contracts\DoctrineSchema\SchemaImporterInterface;
use Ibexa\DoctrineSchema\Builder\SchemaBuilder;
use Ibexa\Tests\DoctrineSchema\Database\Builder\MySqlTestDatabaseBuilder;
use Ibexa\Tests\DoctrineSchema\Database\TestDatabaseConfigurationException;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Console\Tester\CommandTester;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\EventDispatcher\EventDispatcher;

/**
 * The tests with a server need MYSQL_DATABASE_URL, which can be MySQL or MariaDB.
 */
final class DefaultTableOptionsTest extends TestCase
{
    private const string FOUR_BYTE_CHARACTER = "\u{1F600}";

    public function testAProjectWithoutASettingGetsTheDefaults(): void
    {
        self::assertSame(DefaultTableOptions::AS_ARRAY, $this->loadTableOptions([]));
    }

    public function testTheSettingOfAProjectReplacesTheDefaults(): void
    {
        $options = ['charset' => 'utf8mb4', 'collation' => 'utf8mb4_unicode_ci'];

        self::assertSame($options, $this->loadTableOptions([['tables' => ['options' => $options]]]));
    }

    public function testANewTableKeepsCharactersOfFourBytes(): void
    {
        $connection = $this->connect();
        $this->createTables($connection, $this->loadTableOptions([]), ['new_table']);

        self::assertSame(DefaultTableOptions::COLLATION, $this->getCollation($connection, 'new_table'));

        $connection->insert('new_table', ['name' => self::FOUR_BYTE_CHARACTER, 'body' => self::FOUR_BYTE_CHARACTER]);
        self::assertSame(
            [self::FOUR_BYTE_CHARACTER, self::FOUR_BYTE_CHARACTER],
            $connection->fetchNumeric('SELECT name, body FROM new_table')
        );
    }

    public function testANewTableGetsTheSettingOfTheProject(): void
    {
        $connection = $this->connect();
        $options = $this->loadTableOptions([
            ['tables' => ['options' => ['charset' => 'utf8mb4', 'collation' => 'utf8mb4_unicode_ci']]],
        ]);
        $this->createTables($connection, $options, ['new_table']);

        self::assertSame('utf8mb4_unicode_ci', $this->getCollation($connection, 'new_table'));
    }

    /**
     * A site from before the defaults: its tables are in "utf8".
     */
    public function testNoChangeIsProposedForExistingTables(): void
    {
        $connection = $this->connect();
        $this->createTables($connection, [], ['existing_table']);
        $collation = $this->getCollation($connection, 'existing_table');
        self::assertMatchesRegularExpression('/^utf8(mb3)?_unicode_ci$/', $collation);

        foreach ([[], $this->loadTableOptions([])] as $options) {
            $builder = $this->createSchemaBuilder($options, ['existing_table']);

            self::assertSame([], $this->generateMigration($connection, $builder->buildSchema()));
            self::assertSame('', $this->dumpDifference($connection, $builder));
        }
        self::assertSame($collation, $this->getCollation($connection, 'existing_table'));
    }

    public function testANewTableWorksNextToAnExistingOne(): void
    {
        $connection = $this->connect();
        $this->createTables($connection, [], ['existing_table']);
        $collation = $this->getCollation($connection, 'existing_table');

        $builder = $this->createSchemaBuilder($this->loadTableOptions([]), ['existing_table', 'new_table']);
        $statements = $this->generateMigration($connection, $builder->buildSchema());
        self::assertCount(1, $statements);
        self::assertStringStartsWith('CREATE TABLE new_table ', $statements[0]);
        $connection->executeStatement($statements[0]);

        self::assertSame($collation, $this->getCollation($connection, 'existing_table'));
        self::assertSame(DefaultTableOptions::COLLATION, $this->getCollation($connection, 'new_table'));

        // texts of both character sets can be compared
        $connection->insert('existing_table', ['name' => 'Zürich', 'body' => '']);
        $connection->insert('new_table', ['name' => 'Zürich', 'body' => self::FOUR_BYTE_CHARACTER]);
        self::assertSame(
            self::FOUR_BYTE_CHARACTER,
            $connection->fetchOne(
                'SELECT n.body FROM new_table n INNER JOIN existing_table e ON e.name = n.name'
            )
        );
    }

    private function connect(): Connection
    {
        try {
            $connection = (new MySqlTestDatabaseBuilder())->buildDatabase();
        } catch (TestDatabaseConfigurationException $e) {
            self::markTestSkipped($e->getMessage());
        }
        $connection->executeStatement('SET NAMES utf8mb4');

        return $connection;
    }

    /**
     * @param array<array<string, mixed>> $configs
     *
     * @return array<string, string>
     */
    private function loadTableOptions(array $configs): array
    {
        $container = new ContainerBuilder();
        (new DoctrineSchemaExtension())->load($configs, $container);

        /** @var array<string, string> $options */
        $options = $container->getParameter('ibexa.schema.default_table_options');

        return $options;
    }

    /**
     * @param array<string, string> $options
     * @param list<string> $tableNames
     */
    private function createSchemaBuilder(
        array $options,
        array $tableNames
    ): SchemaBuilder {
        $eventDispatcher = new EventDispatcher();
        $eventDispatcher->addListener(
            SchemaBuilderEvents::BUILD_SCHEMA,
            static function (SchemaBuilderEvent $event) use ($tableNames): void {
                foreach ($tableNames as $tableName) {
                    $table = $event->getSchema()->createTable($tableName);
                    $table->addColumn('id', 'integer', ['autoincrement' => true]);
                    $table->addColumn('name', 'string', ['length' => 255]);
                    $table->addColumn('body', 'text');
                    $table->setPrimaryKey(['id']);
                    $table->addIndex(['name'], $tableName . '_name');
                }
            }
        );

        return new SchemaBuilder($eventDispatcher, $this->createMock(SchemaImporterInterface::class), $options);
    }

    /**
     * @param array<string, string> $options
     * @param list<string> $tableNames
     */
    private function createTables(
        Connection $connection,
        array $options,
        array $tableNames
    ): void {
        $schema = $this->createSchemaBuilder($options, $tableNames)->buildSchema();
        foreach ($schema->toSql($connection->getDatabasePlatform()) as $sql) {
            $connection->executeStatement($sql);
        }
    }

    private function getCollation(
        Connection $connection,
        string $tableName
    ): string {
        return (string)$connection->fetchOne(
            'SELECT table_collation FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ?',
            [$tableName]
        );
    }

    /**
     * As a generated migration does it.
     *
     * @return list<string>
     */
    private function generateMigration(
        Connection $connection,
        Schema $schema
    ): array {
        $schemaManager = $connection->createSchemaManager();

        return array_values($connection->getDatabasePlatform()->getAlterSchemaSQL(
            $schemaManager->createComparator()->compareSchemas($schemaManager->introspectSchema(), $schema)
        ));
    }

    private function dumpDifference(
        Connection $connection,
        SchemaBuilder $builder
    ): string {
        $tester = new CommandTester(new DumpSqlCommand($connection, $builder));
        $tester->execute(['--compare' => true], ['capture_stderr_separately' => true]);

        return trim($tester->getDisplay());
    }
}
