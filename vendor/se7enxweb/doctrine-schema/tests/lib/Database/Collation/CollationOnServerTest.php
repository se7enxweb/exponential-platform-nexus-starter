<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Collation;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception\DriverException;
use Doctrine\DBAL\Platforms\MySQLPlatform;
use Doctrine\DBAL\Schema\Column;
use Doctrine\DBAL\Schema\Table;
use Doctrine\DBAL\Types\Types;
use Ibexa\Contracts\DoctrineSchema\Database\DefaultTableOptions;
use Ibexa\DoctrineSchema\Database\Collation\CollationCheck;
use Ibexa\DoctrineSchema\Database\Collation\SiteCollationReader;
use Ibexa\Tests\DoctrineSchema\Database\TestDatabaseConfigurationException;
use Ibexa\Tests\DoctrineSchema\Database\TestDatabaseFactory;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Group;
use PHPUnit\Framework\TestCase;

/**
 * On the server of MYSQL_DATABASE_URL, which can be MariaDB.
 */
#[CoversClass(SiteCollationReader::class)]
#[CoversClass(CollationCheck::class)]
#[Group('collation')]
final class CollationOnServerTest extends TestCase
{
    /** Stands for the collation the server gives a table that names none */
    private const string OF_THE_SERVER = '';

    private const string NEW_TABLE = 'exp_new';

    private Connection $connection;

    protected function setUp(): void
    {
        try {
            $this->connection = (new TestDatabaseFactory())->prepareAndConnect(new MySQLPlatform());
        } catch (TestDatabaseConfigurationException $e) {
            self::markTestSkipped($e->getMessage());
        }
    }

    protected function tearDown(): void
    {
        if (!isset($this->connection)) {
            return;
        }
        foreach ($this->connection->createSchemaManager()->introspectTableNames() as $table) {
            $this->connection->executeStatement('DROP TABLE ' . $table->toSQL($this->connection->getDatabasePlatform()));
        }
        $this->connection->close();
    }

    #[DataProvider('provideSites')]
    public function testANewTableCanBeComparedWithTheContent(
        string $contentTable,
        string $collation
    ): void {
        $collation = $this->createContentTable($contentTable, $collation);

        $siteCollation = (new SiteCollationReader())->read($this->connection);
        self::assertNotNull($siteCollation);
        self::assertSame($collation, $siteCollation->collation);
        self::assertSame('utf8mb4', $siteCollation->charset);

        $this->createNewTable($siteCollation->toTableOptions());
        self::assertSame(1, $this->countSameNames($contentTable));
        self::assertSame([], $this->findDifferences([$contentTable, self::NEW_TABLE]));
    }

    /**
     * The fault the reader is for. It also proves that the comparison in this class would notice a wrong collation.
     */
    #[DataProvider('provideSites')]
    public function testTheDefaultOptionsFitOnlyASiteThatHasThem(
        string $contentTable,
        string $collation
    ): void {
        $collation = $this->createContentTable($contentTable, $collation);
        $this->createNewTable([]);

        if ($collation === DefaultTableOptions::COLLATION) {
            self::assertSame(1, $this->countSameNames($contentTable));
            self::assertSame([], $this->findDifferences([$contentTable, self::NEW_TABLE]));

            return;
        }

        self::assertSame(
            [self::NEW_TABLE => [DefaultTableOptions::COLLATION]],
            $this->findDifferences([$contentTable, self::NEW_TABLE])
        );
        $this->expectException(DriverException::class);
        $this->expectExceptionMessage('Illegal mix of collations');
        $this->countSameNames($contentTable);
    }

    /**
     * @return iterable<string, array{string, string}> table of the content items, its collation
     */
    public static function provideSites(): iterable
    {
        yield 'the collation of the platform' => ['ibexa_content', DefaultTableOptions::COLLATION];
        yield 'the collation of the server' => ['ibexa_content', self::OF_THE_SERVER];
        yield 'shared with Exponential' => ['ezcontentobject', 'utf8mb4_general_ci'];
        yield 'shared with Exponential, the collation of the server' => ['ezcontentobject', self::OF_THE_SERVER];
    }

    public function testTheColumnDecidesAndNotTheDefaultOfTheTable(): void
    {
        $this->createContentTable('ibexa_content', 'utf8mb4_general_ci');
        $this->connection->executeStatement(
            'ALTER TABLE ibexa_content DEFAULT CHARACTER SET utf8mb4 COLLATE ' . DefaultTableOptions::COLLATION
        );

        self::assertSame('utf8mb4_general_ci', (new SiteCollationReader())->read($this->connection)?->collation);
        // a column that is added to the table later would get the other one
        self::assertSame(
            ['ibexa_content' => [DefaultTableOptions::COLLATION]],
            $this->findDifferences(['ibexa_content'])
        );
    }

    /**
     * Its new tables keep the default options, and can still be compared with the content.
     */
    #[DataProvider('provideContentTables')]
    public function testASiteInTheOlderCharacterSetIsNotFollowed(string $contentTable): void
    {
        $this->connection->executeStatement(
            "CREATE TABLE $contentTable (id INT NOT NULL, name VARCHAR(255))"
            . ' DEFAULT CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci'
        );
        $this->connection->insert($contentTable, ['id' => 1, 'name' => 'Home']);

        self::assertNull((new SiteCollationReader())->read($this->connection));

        $this->createNewTable([]);
        self::assertSame(1, $this->countSameNames($contentTable));
        self::assertSame([], $this->findDifferences([$contentTable, self::NEW_TABLE]), 'Nothing is checked');
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function provideContentTables(): iterable
    {
        yield 'platform' => ['ibexa_content'];
        yield 'Exponential' => ['ezcontentobject'];
    }

    public function testTheCheckNamesColumnsAndLeavesOutOthersAndBinaryOnes(): void
    {
        $this->createContentTable('ibexa_content', DefaultTableOptions::COLLATION);
        $options = ' DEFAULT CHARACTER SET utf8mb4 COLLATE ' . DefaultTableOptions::COLLATION;
        foreach ([
            'one_column' => 'locale VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci',
            'binary_column' => 'path VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin',
            'not_asked_for' => 'locale VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci',
        ] as $table => $column) {
            $this->connection->executeStatement("CREATE TABLE $table (id INT NOT NULL, $column)$options");
        }
        $before = $this->readStructure();

        self::assertSame(
            ['one_column' => ['utf8mb4_general_ci']],
            $this->findDifferences(['ibexa_content', 'one_column', 'binary_column', 'missing_table'])
        );
        self::assertSame($before, $this->readStructure(), 'The check changes nothing');
    }

    public function testAnEmptyDatabaseHasNoCollationToFollow(): void
    {
        self::assertNull((new SiteCollationReader())->read($this->connection));

        $this->createNewTable([]);
        self::assertSame([], $this->findDifferences([self::NEW_TABLE]));
    }

    /**
     * @return string its collation
     */
    private function createContentTable(
        string $table,
        string $collation
    ): string {
        $this->connection->executeStatement(
            "CREATE TABLE $table (id INT NOT NULL, name VARCHAR(255)) DEFAULT CHARACTER SET utf8mb4"
            . ($collation === self::OF_THE_SERVER ? '' : " COLLATE $collation")
        );
        $this->connection->insert($table, ['id' => 1, 'name' => 'Home']);

        return (string)$this->connection->fetchOne(
            'SELECT table_collation FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ?',
            [$table]
        );
    }

    /**
     * As the platform creates a table: with its default options, unless others are given.
     *
     * @param array<string, string> $options
     */
    private function createNewTable(array $options): void
    {
        $table = Table::editor()
            ->setUnquotedName(self::NEW_TABLE)
            ->setColumns(
                Column::editor()->setUnquotedName('name')->setTypeName(Types::STRING)->setLength(255)->create()
            )
            ->setOptions(array_merge(DefaultTableOptions::AS_ARRAY, $options))
            ->create();
        foreach ($this->connection->getDatabasePlatform()->getCreateTableSQL($table) as $statement) {
            $this->connection->executeStatement($statement);
        }
        $this->connection->insert(self::NEW_TABLE, ['name' => 'Home']);
    }

    private function countSameNames(string $contentTable): int
    {
        return (int)$this->connection->fetchOne(sprintf(
            'SELECT COUNT(*) FROM %s c INNER JOIN %s n ON n.name = c.name',
            $contentTable,
            self::NEW_TABLE
        ));
    }

    /**
     * @param list<string> $tables
     *
     * @return array<string, non-empty-list<string>>
     */
    private function findDifferences(array $tables): array
    {
        return (new CollationCheck(new SiteCollationReader()))->findDifferences($this->connection, $tables);
    }

    /**
     * @return list<string>
     */
    private function readStructure(): array
    {
        $statements = [];
        foreach ($this->connection->fetchFirstColumn('SHOW TABLES') as $table) {
            $statements[] = implode(' ', (array)$this->connection->fetchNumeric("SHOW CREATE TABLE $table"));
        }

        return $statements;
    }
}
