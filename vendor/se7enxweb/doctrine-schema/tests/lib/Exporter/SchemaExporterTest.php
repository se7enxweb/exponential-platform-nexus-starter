<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Exporter;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Platforms\MySQLPlatform;
use Doctrine\DBAL\Platforms\OraclePlatform;
use Doctrine\DBAL\Types\JsonType;
use Doctrine\DBAL\Types\StringType;
use Doctrine\DBAL\Types\TextType;
use Ibexa\Contracts\DoctrineSchema\Database\DatabasePlatformResolver;
use Ibexa\DoctrineSchema\Database\DbPlatform\OracleDbPlatform;
use Ibexa\DoctrineSchema\Database\DbPlatform\SqliteDbPlatform;
use Ibexa\DoctrineSchema\Database\DbPlatform\SqlServerDbPlatform;
use Ibexa\DoctrineSchema\Exporter\SchemaExporter;
use Ibexa\DoctrineSchema\Exporter\Table\SchemaTableExporter;
use Ibexa\DoctrineSchema\Importer\SchemaImporter;
use Ibexa\Tests\DoctrineSchema\Database\TestDatabaseConfigurationException;
use Ibexa\Tests\DoctrineSchema\Database\TestDatabaseFactory;
use PHPUnit\Framework\TestCase;

class SchemaExporterTest extends TestCase
{
    private SchemaExporter $exporter;

    private TestDatabaseFactory $testDatabaseFactory;

    public function setUp(): void
    {
        $this->exporter = new SchemaExporter(
            new SchemaTableExporter()
        );
        $this->testDatabaseFactory = new TestDatabaseFactory();
    }

    /**
     * Load expected input/output fixtures for SchemaExporter.
     *
     * @see testExport
     */
    public static function providerForTestExport(): array
    {
        $data = [];

        $databasePlatforms = [new SqliteDbPlatform(), new MySQLPlatform(), new OracleDbPlatform(), new SqlServerDbPlatform()];

        // iterate over output files to avoid loading it for each platform
        $directoryIterator = new \DirectoryIterator(__DIR__ . '/_fixtures/output');
        foreach ($directoryIterator as $outputFile) {
            if (!$outputFile->isFile() || $outputFile->getExtension() !== 'yaml') {
                continue;
            }

            $outputFilePath = $outputFile->getRealPath();
            $expectedSchemaDefinition = file_get_contents($outputFilePath);

            foreach ($databasePlatforms as $databasePlatform) {
                $platformName = DatabasePlatformResolver::resolveName($databasePlatform)->value ?? $databasePlatform::class;
                $name = basename($outputFile->getFilename(), '.yaml');
                $inputFilePath = sprintf('%s/_fixtures/input/%s/%s.sql', __DIR__, $platformName, $name);
                // what a database cannot store is missing in its export
                $platformOutputFilePath = sprintf('%s/_fixtures/output/%s/%s.yaml', __DIR__, $platformName, $name);
                $hasOwnOutput = file_exists($platformOutputFilePath);
                $inputSchemaSQL = file_exists($inputFilePath)
                    ? file_get_contents($inputFilePath)
                    : null;

                $data[$platformName . ' ' . $name] = [
                    $databasePlatform,
                    $inputSchemaSQL,
                    $hasOwnOutput ? file_get_contents($platformOutputFilePath) : $expectedSchemaDefinition,
                    $inputFilePath,
                    $hasOwnOutput ? $platformOutputFilePath : $outputFilePath,
                ];
            }
        }

        return $data;
    }

    /**
     * @throws Exception
     *
     * @dataProvider providerForTestExport
     */
    public function testExport(
        AbstractPlatform $databasePlatform,
        ?string $inputSchemaSQL,
        string $expectedSchemaDefinition,
        string $inputFilePath,
        string $outputFilePath
    ): void {
        if (null === $inputSchemaSQL) {
            self::markTestIncomplete(
                sprintf(
                    'Missing input SQL for %s output available in %s',
                    DatabasePlatformResolver::resolveName($databasePlatform)->value ?? $databasePlatform::class,
                    $outputFilePath
                )
            );
        }

        try {
            $connection = $this->getDatabaseConnection($databasePlatform);
            // Oracle takes one statement at a time
            $statements = $databasePlatform instanceof OraclePlatform
                ? array_filter(array_map(trim(...), explode(';', $inputSchemaSQL)))
                : [$inputSchemaSQL];
            foreach ($statements as $statement) {
                $connection->executeStatement($statement);
            }
            $inputSchema = $connection->createSchemaManager()->introspectSchema();
            $rootDir = dirname(__DIR__, 3);

            self::assertEquals(
                $expectedSchemaDefinition,
                $this->exporter->export($inputSchema),
                sprintf(
                    "%s database export: SQL file\n\t%s\ndid not create expected yaml defined in\n\t%s",
                    DatabasePlatformResolver::resolveName($databasePlatform)->value ?? $databasePlatform::class,
                    // left-trim name to make it more readable for debugging purposes
                    str_replace($rootDir, '.', $inputFilePath),
                    str_replace($rootDir, '.', $outputFilePath)
                )
            );

            // manually rollback changes, as some DBMS don't allow to rollback DDL
            foreach ($inputSchema->toDropSql($databasePlatform) as $dropSql) {
                $connection->executeStatement($dropSql);
            }
        } catch (TestDatabaseConfigurationException $e) {
            self::markTestSkipped($e->getMessage());
        }
    }

    /**
     * @return iterable<string, array{AbstractPlatform}>
     */
    public static function providerForTestExportOfAnImportedSchema(): iterable
    {
        yield 'oracle' => [new OracleDbPlatform()];
        yield 'sqlserver' => [new SqlServerDbPlatform()];
    }

    /**
     * Every type the repository uses: the tables made of a schema file match it, and so do the tables of their export.
     *
     * @dataProvider providerForTestExportOfAnImportedSchema
     */
    public function testExportOfAnImportedSchema(AbstractPlatform $databasePlatform): void
    {
        try {
            $connection = $this->getDatabaseConnection($databasePlatform);
        } catch (TestDatabaseConfigurationException $e) {
            self::markTestSkipped($e->getMessage());
        }

        $platform = $connection->getDatabasePlatform();
        $importer = new SchemaImporter();
        $schema = $importer->importFromFile(__DIR__ . '/_fixtures/roundtrip/schema.yaml');
        $statements = $schema->toSql($platform);
        foreach ($statements as $statement) {
            $connection->executeStatement($statement);
        }

        $schemaManager = $connection->createSchemaManager();
        $tables = $schemaManager->introspectSchema();
        self::assertSame(
            [],
            $platform->getAlterSchemaSQL($schemaManager->createComparator()->compareSchemas($tables, $schema)),
            'The tables differ from the schema they were made of.'
        );

        self::assertInstanceOf(JsonType::class, $tables->getTable('my_content')->getColumn('payload')->getType());

        $exported = $importer->importFromSource($this->exporter->export($tables))->toSql($platform);
        if ($databasePlatform instanceof OracleDbPlatform) {
            // Oracle does not keep the case of a name: IDX_3C449C5384A0A3ED comes back in lower case
            $statements = array_map('strtolower', $statements);
            $exported = array_map('strtolower', $exported);
        }

        // in the order of the schema file or in the one of the database
        self::assertEqualsCanonicalizing($statements, $exported);
    }

    /**
     * @return iterable<string, array{AbstractPlatform, string, string}>
     */
    public static function providerForTestTextOfTheLengthOfAnIndexedOne(): iterable
    {
        yield 'oracle' => [new OracleDbPlatform(), 'VARCHAR2(3000 BYTE)', 'VARCHAR2(2999 BYTE)'];
        yield 'sqlserver' => [new SqlServerDbPlatform(), 'NVARCHAR(840)', 'NVARCHAR(839)'];
    }

    /**
     * A known limit: such a column cannot be told from a long text that is part of an index.
     *
     * @dataProvider providerForTestTextOfTheLengthOfAnIndexedOne
     */
    public function testTextOfTheLengthOfAnIndexedOne(
        AbstractPlatform $databasePlatform,
        string $sameType,
        string $otherType
    ): void {
        try {
            $connection = $this->getDatabaseConnection($databasePlatform);
        } catch (TestDatabaseConfigurationException $e) {
            self::markTestSkipped($e->getMessage());
        }

        $connection->executeStatement(
            sprintf('CREATE TABLE my_table (same_length %s, other_length %s)', $sameType, $otherType)
        );
        $table = $connection->createSchemaManager()->introspectSchema()->getTable('my_table');

        self::assertInstanceOf(TextType::class, $table->getColumn('same_length')->getType());
        self::assertInstanceOf(StringType::class, $table->getColumn('other_length')->getType());
    }

    /**
     * @throws TestDatabaseConfigurationException
     * @throws Exception
     */
    private function getDatabaseConnection(AbstractPlatform $databasePlatform): Connection
    {
        return $this->testDatabaseFactory->prepareAndConnect($databasePlatform);
    }
}
