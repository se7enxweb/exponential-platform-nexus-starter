<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\SqlServer;

use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Configuration;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\ConnectionException;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Exception\DatabaseObjectNotFoundException;
use Doctrine\DBAL\Exception\DriverException;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\DBAL\ParameterType;
use Doctrine\DBAL\Tools\DsnParser;
use Ibexa\Contracts\DoctrineSchema\Database\Capabilities\DatabaseCapabilitiesResolver;
use Ibexa\Contracts\DoctrineSchema\Database\Capabilities\SqlServerCapabilities;
use Ibexa\DoctrineSchema\Database\DbPlatform\SqlServerDbPlatform;
use Ibexa\DoctrineSchema\Database\SqlServer\SqlServerDriver;
use Ibexa\DoctrineSchema\Importer\SchemaImporter;
use PHPUnit\Framework\TestCase;

/**
 * Needs a server: SQLSERVER_DATABASE_URL=sqlsrv://user:password@host:1433/database.
 *
 * @covers \Ibexa\DoctrineSchema\Database\SqlServer\SqlServerDriver
 *
 * @requires extension sqlsrv
 */
final class SqlServerDriverTest extends TestCase
{
    private const string SCHEMA = <<<'YAML'
        tables:
            ds_parent:
                id:
                    id: { type: integer, nullable: false, options: { autoincrement: true } }
                fields:
                    name: { type: string, nullable: false, length: 100, options: { default: '' } }
                    size: { type: bigint, nullable: false, options: { default: '0' } }
                    ratio: { type: float, nullable: false, options: { default: '0' } }
                    is_hidden: { type: boolean, nullable: false, options: { default: false } }
                    action: { type: text, nullable: false, length: 0, options: { default: '' } }
                    data: { type: text, nullable: true, length: 0 }
                    parent_id: { type: integer, nullable: true }
                indexes:
                    ds_parent_action: { fields: [action] }
                    ds_parent_id: { fields: [id] }
                    ds_parent_size: { fields: [size, name] }
                    ds_parent_widest: { fields: [action, size, parent_id] }
                uniqueConstraints:
                    ds_parent_name: { fields: [name] }
            ds_child:
                id:
                    parent_id: { type: integer, nullable: false }
                    lang: { type: string, length: 20, nullable: false }
                foreignKeys:
                    ds_child_fk:
                        fields: [parent_id]
                        foreignTable: ds_parent
                        foreignFields: [id]
                        options: { onDelete: CASCADE, onUpdate: CASCADE }
        YAML;

    private static ?Connection $connection = null;

    protected function setUp(): void
    {
        $url = getenv('SQLSERVER_DATABASE_URL');
        if ($url === false || $url === '') {
            self::markTestSkipped('SQLSERVER_DATABASE_URL is not set.');
        }

        self::$connection ??= $this->connect($url);
        $platform = self::$connection->getDatabasePlatform();
        foreach (['ds_child', 'ds_parent'] as $table) {
            try {
                self::$connection->executeStatement($platform->getDropTableSQL($table));
            } catch (DatabaseObjectNotFoundException) {
                // the first test
            }
        }

        foreach ((new SchemaImporter())->importFromSource(self::SCHEMA)->toSql($platform) as $statement) {
            self::$connection->executeStatement($statement);
        }
    }

    /**
     * An export of the same database has to look the same every time.
     */
    public function testTablesColumnsAndForeignKeysHaveAFixedOrder(): void
    {
        $connection = $this->getConnection();
        $names = ['ds_order_c', 'ds_order_a', 'ds_order_b'];
        $connection->executeStatement(
            'CREATE TABLE ds_order_c (z INT, a INT, m INT,'
            . ' CONSTRAINT ds_order_2 FOREIGN KEY (z) REFERENCES ds_parent (id),'
            . ' CONSTRAINT ds_order_1 FOREIGN KEY (a) REFERENCES ds_parent (id))'
        );
        $connection->executeStatement('CREATE TABLE ds_order_a (id INT)');
        $connection->executeStatement('CREATE TABLE ds_order_b (id INT)');
        try {
            $schemaManager = $connection->createSchemaManager();
            $tables = [];
            foreach ($schemaManager->listTables() as $table) {
                $tables[$table->getName()] = $table;
            }

            self::assertSame($schemaManager->listTableNames(), array_keys($tables));
            self::assertSame(
                ['ds_order_a', 'ds_order_b', 'ds_order_c'],
                array_values(array_intersect(array_keys($tables), $names))
            );
            foreach ([$tables['ds_order_c'], $schemaManager->introspectTable('dbo.ds_order_c')] as $table) {
                self::assertSame(['z', 'a', 'm'], array_keys($table->getColumns()));
                self::assertSame(['ds_order_1', 'ds_order_2'], array_keys($table->getForeignKeys()));
            }
        } finally {
            foreach ($names as $name) {
                $connection->executeStatement("DROP TABLE $name");
            }
        }
    }

    /**
     * As a PHP integer, the value would be 9223372036854775807 and find the row.
     */
    public function testANumberTooLongForPhpIsNotCut(): void
    {
        $connection = $this->getConnection();
        $connection->insert('ds_parent', ['name' => 'x', 'size' => PHP_INT_MAX]);

        self::assertSame(
            [],
            $connection->fetchFirstColumn(
                'SELECT name FROM ds_parent WHERE CAST(size AS DECIMAL(20)) = ?',
                ['9223372036854775808'],
                [ParameterType::INTEGER]
            )
        );
        self::assertSame(
            ['x'],
            $connection->fetchFirstColumn(
                'SELECT name FROM ds_parent WHERE size = ?',
                ['9223372036854775807'],
                [ParameterType::INTEGER]
            )
        );
    }

    public function testAnInsertGivesTheRowsOfItsOutput(): void
    {
        $connection = $this->getConnection();
        $result = $connection->executeQuery(
            'INSERT INTO ds_parent (name) OUTPUT INSERTED.id, INSERTED.name VALUES (?), (?)',
            ['a', 'b']
        );

        self::assertSame([['id' => 1, 'name' => 'a'], ['id' => 2, 'name' => 'b']], $result->fetchAllAssociative());
        self::assertSame(2, $result->rowCount());
        self::assertSame(2, $connection->lastInsertId());

        // with an id of its own, the statement needs others before and behind it
        self::assertSame(
            7,
            $connection->fetchOne('INSERT INTO ds_parent (id, name) OUTPUT INSERTED.id VALUES (?, ?)', [7, 'c'])
        );
        self::assertSame(1, $connection->executeStatement("INSERT INTO ds_parent (name) VALUES ('d')"));
        self::assertSame(8, $connection->lastInsertId());
    }

    /**
     * The first trigger reports a number of rows, the second one returns rows.
     *
     * @testWith ["UPDATE ds_parent SET size = size + 1"]
     *           ["SELECT CAST(98 AS BIGINT) UNION ALL SELECT 99"]
     */
    public function testAnInsertIntoATableWithATriggerGivesItsOwnIdAndNumberOfRows(string $trigger): void
    {
        $connection = $this->getConnection();
        $connection->insert('ds_parent', ['name' => 'a']);
        $native = $connection->getNativeConnection();
        self::assertIsResource($native);
        // goes with the table
        self::assertNotFalse(
            sqlsrv_query($native, 'CREATE TRIGGER ds_parent_new ON ds_parent AFTER INSERT AS ' . $trigger)
        );

        self::assertSame(1, $connection->executeStatement("INSERT INTO ds_parent (name) VALUES ('b')"));
        self::assertSame(2, $connection->lastInsertId());
        self::assertSame(['a', 'b'], $connection->fetchFirstColumn('SELECT name FROM ds_parent ORDER BY id'));
    }

    public function testMergeChangesAndAddsRows(): void
    {
        $connection = $this->getConnection();
        $connection->insert('ds_parent', ['name' => 'a', 'size' => 1]);

        self::assertSame(2, $connection->executeStatement(
            'MERGE INTO ds_parent AS t USING (VALUES (?, 5), (?, 6)) AS s (name, new_size) ON t.name = s.name'
            . ' WHEN MATCHED THEN UPDATE SET size = s.new_size'
            . ' WHEN NOT MATCHED THEN INSERT (name, size) VALUES (s.name, s.new_size);',
            ['a', 'b']
        ));
        self::assertSame(
            [['a', 5], ['b', 6]],
            $connection->fetchAllNumeric('SELECT name, size FROM ds_parent ORDER BY name')
        );
    }

    public function testDriverAndPlatform(): void
    {
        $connection = $this->getConnection();

        self::assertInstanceOf(SqlServerDriver::class, $connection->getDriver());
        self::assertInstanceOf(SqlServerDbPlatform::class, $connection->getDatabasePlatform());
        self::assertInstanceOf(
            SqlServerCapabilities::class,
            DatabaseCapabilitiesResolver::resolve($connection->getDatabasePlatform())
        );

        // Doctrine DBAL 3 keeps the version of its connection private
        self::assertMatchesRegularExpression(
            '/^\d+\.\d+\.\d+/',
            $connection->getDriver()->connect($connection->getParams())->getServerVersion()
        );
    }

    public function testValuesComeBackAsWritten(): void
    {
        $connection = $this->getConnection();
        $text = str_repeat("Zeile mit Umlaut \u{e4} und 'Hochkomma'\n", 1000);
        $connection->insert(
            'ds_parent',
            [
                'name' => 'erster',
                'size' => 9000000000,
                'ratio' => 0.25,
                'is_hidden' => true,
                'action' => 'eznode:2',
                'data' => $text,
            ],
            ['is_hidden' => ParameterType::BOOLEAN]
        );

        self::assertSame(1, $connection->lastInsertId());
        self::assertSame(
            [
                'id' => 1,
                'name' => 'erster',
                'size' => 9000000000,
                'ratio' => 0.25,
                'is_hidden' => 1,
                'action' => 'eznode:2',
                'data' => $text,
                'parent_id' => null,
            ],
            $connection->fetchAssociative('SELECT * FROM ds_parent WHERE action = :action', ['action' => 'eznode:2'])
        );
        self::assertSame(
            ['size' => 9000000000, 'Zahl' => 1],
            $connection->fetchAssociative('SELECT p.size, COUNT(*) AS Zahl FROM ds_parent p GROUP BY p.size')
        );
        self::assertSame(1, $connection->fetchOne('SELECT 1'));
    }

    /**
     * The Doctrine bundle sets "utf8" when the configuration names no encoding.
     *
     * @testWith ["utf8"]
     *           ["utf8mb4"]
     *           ["UTF-8"]
     */
    public function testEveryNameOfUnicodeKeepsEveryCharacter(string $charset): void
    {
        $text = "\u{e4} \u{4e2d} \u{1f600}";
        $connection = DriverManager::getConnection(
            ['charset' => $charset] + $this->getConnection()->getParams(),
            $this->getConnection()->getConfiguration()
        );
        $connection->insert('ds_parent', ['name' => $text, 'action' => 'a', 'data' => $text]);

        foreach ([$connection, $this->getConnection()] as $reader) {
            self::assertSame(
                ['name' => $text, 'data' => $text],
                $reader->fetchAssociative('SELECT name, data FROM ds_parent WHERE name = ?', [$text])
            );
        }
        $connection->close();
    }

    public function testEmptyTextIsFound(): void
    {
        $connection = $this->getConnection();
        $connection->insert('ds_parent', ['name' => 'a', 'action' => '']);
        $connection->insert('ds_parent', ['name' => 'b', 'action' => 'x']);

        self::assertSame(
            ['a'],
            $connection->fetchFirstColumn('SELECT name FROM ds_parent WHERE action = ?', [''])
        );
        self::assertSame(
            ['b'],
            $connection->fetchFirstColumn('SELECT name FROM ds_parent WHERE action <> :empty', ['empty' => ''])
        );
        self::assertSame('', $connection->fetchOne("SELECT action FROM ds_parent WHERE name = 'a'"));
    }

    public function testIdsCountOnAfterFixedIds(): void
    {
        $connection = $this->getConnection();
        $connection->insert('ds_parent', ['id' => 41, 'name' => 'fixed']);
        DatabaseCapabilitiesResolver::resolve($connection->getDatabasePlatform())->resetIdCounters($connection);
        $connection->insert('ds_parent', ['name' => 'next']);

        self::assertSame(42, $connection->lastInsertId());
    }

    /**
     * The table of the file cluster as Exponential creates it.
     */
    public function testColumnsOfExponentialHaveTheirPlatformNames(): void
    {
        $connection = $this->getConnection();
        $connection->executeStatement('CREATE TABLE ezdfsfile (name_hash VARCHAR(34) NOT NULL PRIMARY KEY, filesize BIGINT NOT NULL)');
        try {
            $connection->insert('ezdfsfile', ['name_hash' => 'a', 'size' => 12]);
            $connection->update('ezdfsfile', ['size' => 34], ['name_hash' => 'a']);

            self::assertEquals(
                ['name_hash' => 'a', 'size' => 34],
                $connection->fetchAssociative('SELECT e.name_hash, e.size FROM ezdfsfile e WHERE e.size > 20')
            );
            self::assertEquals(
                ['name_hash' => 'a', 'size' => 34],
                $connection->fetchAssociative('SELECT * FROM ezdfsfile')
            );
            self::assertEquals(['total' => 34], $connection->fetchAssociative('SELECT SUM(size) AS total FROM ezdfsfile'));
        } finally {
            $connection->executeStatement('DROP TABLE ezdfsfile');
        }
    }

    public function testNoRowIsAskedForOrAColumnIsSortedTwice(): void
    {
        $connection = $this->getConnection();
        $connection->insert('ds_parent', ['name' => 'a']);
        $connection->insert('ds_parent', ['name' => 'b']);

        $query = $connection->createQueryBuilder()->select('p.name')->from('ds_parent', 'p');
        self::assertSame([], (clone $query)->setMaxResults(0)->fetchFirstColumn());
        self::assertSame([], (clone $query)->distinct()->setMaxResults(0)->setFirstResult(1)->fetchFirstColumn());

        $query->orderBy('p.name', 'DESC')->addOrderBy('p.name', 'ASC');
        self::assertSame([], (clone $query)->setMaxResults(0)->fetchFirstColumn());
        self::assertSame(['b', 'a'], $query->fetchFirstColumn());
        self::assertSame(['a'], $query->setFirstResult(1)->setMaxResults(5)->fetchFirstColumn());
    }

    public function testRollback(): void
    {
        $connection = $this->getConnection();
        $connection->beginTransaction();
        $connection->insert('ds_parent', ['name' => 'x']);
        $connection->rollBack();

        self::assertSame(0, $connection->fetchOne('SELECT COUNT(*) FROM ds_parent'));
    }

    /**
     * "abc" is no number: this error ends the transaction, and a TRUNCATE of a table with children does it too.
     *
     * @testWith ["SELECT id FROM ds_parent WHERE id = 'abc'"]
     *           ["TRUNCATE TABLE ds_parent"]
     */
    public function testNothingIsSavedAfterTheServerEndedTheTransaction(string $sql): void
    {
        $connection = $this->getConnection();
        $connection->setNestTransactionsWithSavepoints(true);
        $connection->beginTransaction();
        $connection->insert('ds_parent', ['name' => 'before']);
        // a transaction inside the first one has a savepoint
        $connection->beginTransaction();
        $this->assertStatementFails($connection, $sql);
        $connection->rollBack();

        $this->assertStatementFails($connection, "INSERT INTO ds_parent (name) VALUES ('after')");

        try {
            $connection->commit();
            self::fail('The transaction was saved.');
        } catch (DriverException $exception) {
            self::assertStringContainsString('SQL Server ended the transaction', $exception->getMessage());
        }

        self::assertSame(0, $connection->fetchOne('SELECT COUNT(*) FROM ds_parent'));

        $connection->beginTransaction();
        $connection->insert('ds_parent', ['name' => 'later']);
        $connection->commit();
        self::assertSame('later', $connection->fetchOne('SELECT name FROM ds_parent'));
    }

    /**
     * The default of Doctrine DBAL 3: a transaction inside another one takes the outer one with it.
     */
    public function testNothingIsSavedWithoutSavepoints(): void
    {
        $connection = $this->connect((string)getenv('SQLSERVER_DATABASE_URL'));
        $connection->beginTransaction();
        $connection->insert('ds_parent', ['name' => 'before']);
        $connection->beginTransaction();
        $this->assertStatementFails($connection, "SELECT id FROM ds_parent WHERE id = 'abc'");
        $connection->rollBack();

        try {
            $connection->commit();
            self::fail('The transaction was saved.');
        } catch (ConnectionException) {
            $connection->rollBack();
        }

        self::assertSame(0, $connection->fetchOne('SELECT COUNT(*) FROM ds_parent'));

        $connection->beginTransaction();
        $connection->insert('ds_parent', ['name' => 'later']);
        $connection->commit();
        self::assertSame('later', $connection->fetchOne('SELECT name FROM ds_parent'));
        $connection->close();
    }

    public function testATransactionGoesOnAfterAnErrorOfOneStatement(): void
    {
        $connection = $this->getConnection();
        $connection->beginTransaction();
        $connection->insert('ds_parent', ['id' => 7, 'name' => 'a']);
        $this->assertStatementFails($connection, "INSERT INTO ds_parent (id, name) VALUES (7, 'b')");
        $connection->insert('ds_parent', ['id' => 8, 'name' => 'c']);
        $connection->commit();

        self::assertSame(['a', 'c'], $connection->fetchFirstColumn('SELECT name FROM ds_parent ORDER BY name'));
    }

    private function assertStatementFails(
        Connection $connection,
        string $sql
    ): void {
        try {
            $connection->executeStatement($sql);
        } catch (DriverException) {
            return;
        }

        self::fail('The statement was accepted: ' . $sql);
    }

    public function testUniqueConstraint(): void
    {
        $connection = $this->getConnection();
        $connection->insert('ds_parent', ['name' => 'x']);

        $this->expectException(UniqueConstraintViolationException::class);
        $connection->insert('ds_parent', ['name' => 'x']);
    }

    public function testMoreThanAThousandValues(): void
    {
        $connection = $this->getConnection();
        $connection->insert('ds_parent', ['name' => 'x']);
        $query = $connection->createQueryBuilder();
        $query
            ->select('p.name')
            ->from('ds_parent', 'p')
            ->where($query->expr()->in('p.id', array_map('strval', range(1, 2500))))
            ->setMaxResults(5);

        self::assertSame(['x'], $query->executeQuery()->fetchFirstColumn());
    }

    public function testMoreTextsThanParametersAreAllowed(): void
    {
        $connection = $this->getConnection();
        $connection->insert('ds_parent', ['name' => "it's \u{e4}"]);
        $names = array_map(static fn (int $number): string => "name'" . $number, range(1, 2500));

        $sql = 'SELECT name FROM ds_parent WHERE name IN (?)';
        foreach ([["it's \u{e4}", ...$names], [...$names, "it's \u{e4}"]] as $list) {
            self::assertSame(
                ["it's \u{e4}"],
                $connection->fetchFirstColumn($sql, [$list], [ArrayParameterType::STRING])
            );
        }
        self::assertSame([], $connection->fetchFirstColumn($sql, [$names], [ArrayParameterType::STRING]));
    }

    public function testSeveralRowsInOneInsert(): void
    {
        $connection = $this->getConnection();
        $values = [];
        for ($number = 1; $number <= 900; ++$number) {
            array_push($values, 'name ' . $number, -$number, $number % 2 === 0 ? null : 'data');
        }
        $connection->executeStatement(
            'INSERT INTO ds_parent (name, size, data) VALUES ' . implode(', ', array_fill(0, 900, '(?, ?, ?)')),
            $values
        );

        self::assertSame(900, $connection->fetchOne('SELECT COUNT(*) FROM ds_parent'));
        self::assertSame(-405450, $connection->fetchOne('SELECT SUM(size) FROM ds_parent'));
        self::assertSame(450, $connection->fetchOne('SELECT COUNT(*) FROM ds_parent WHERE data IS NULL'));

        $connection->executeStatement(
            "INSERT INTO ds_parent (id, name) VALUES (2001, 'fixed 1'), (2002, 'fixed 2')"
        );
        self::assertSame(
            [2001, 2002],
            $connection->fetchFirstColumn("SELECT id FROM ds_parent WHERE name LIKE 'fixed%' ORDER BY id")
        );
    }

    public function testLongTextsAreComparedSortedAndGrouped(): void
    {
        $connection = $this->getConnection();
        $text = str_repeat("\u{e4}", 9000);
        $connection->insert('ds_parent', ['name' => 'b', 'data' => $text . 'b']);
        $connection->insert('ds_parent', ['name' => 'a', 'data' => $text . 'a']);
        $connection->insert('ds_parent', ['name' => 'c', 'data' => $text . 'b']);

        self::assertSame(
            ['a'],
            $connection->fetchFirstColumn('SELECT name FROM ds_parent WHERE data = ?', [$text . 'a'])
        );
        self::assertSame(
            ['a', 'b', 'c'],
            $connection->fetchFirstColumn('SELECT name FROM ds_parent ORDER BY data, name')
        );
        self::assertCount(2, $connection->fetchFirstColumn('SELECT DISTINCT data FROM ds_parent'));
        self::assertSame(
            2,
            $connection->fetchOne('SELECT COUNT(*) FROM ds_parent GROUP BY data HAVING COUNT(*) > 1')
        );
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function provideTextsWithABackslashBeforeALineBreak(): iterable
    {
        yield 'LF' => ["a\\\nb"];
        yield 'CRLF' => ["a\\\r\nb"];
        yield 'several' => ["it's\\\\\n\\\n\\\r\n\\\n\u{e4}\\"];
        yield 'long' => [str_repeat('x', 3000) . "\\\n" . str_repeat('y', 3000) . "\\\r\n" . str_repeat('z', 9000)];
    }

    /**
     * @dataProvider provideTextsWithABackslashBeforeALineBreak
     */
    public function testBackslashBeforeALineBreakIsKept(string $text): void
    {
        $connection = $this->getConnection();
        $written = "'" . str_replace("'", "''", $text) . "'";

        // what the server makes of it without the driver
        $native = $connection->getNativeConnection();
        self::assertIsResource($native);
        $statement = sqlsrv_query($native, 'SELECT N' . $written);
        self::assertIsResource($statement);
        self::assertTrue(sqlsrv_fetch($statement));
        self::assertNotSame($text, sqlsrv_get_field($statement, 0));
        sqlsrv_free_stmt($statement);

        self::assertSame($text, $connection->fetchOne('SELECT ' . $connection->quote($text)));
        self::assertSame($text, $connection->fetchOne('SELECT ' . $written));
        self::assertSame($text, $connection->fetchOne('SELECT ?', [$text]));

        $connection->executeStatement(sprintf("INSERT INTO ds_parent (name, data) VALUES ('a', %s)", $connection->quote($text)));
        self::assertSame('a', $connection->fetchOne('SELECT name FROM ds_parent WHERE data = ?', [$text]));

        // the first values of a list too long for parameters are written into the statement
        self::assertSame(
            ['a'],
            $connection->fetchFirstColumn(
                'SELECT name FROM ds_parent WHERE data IN (?)',
                [[$text, ...array_map(strval(...), range(1, 2500))]],
                [ArrayParameterType::STRING]
            )
        );
    }

    public function testIdOfAnEarlierInsertIsNotTheIdOfTheLast(): void
    {
        $connection = $this->getConnection();
        foreach (["INSERT INTO ds_child (parent_id, lang) VALUES (1, 'a')", 'INSERT INTO ds_child (parent_id, lang) VALUES (?, ?)'] as $sql) {
            $connection->executeStatement('DELETE FROM ds_parent');
            $connection->insert('ds_parent', ['id' => 1, 'name' => 'parent']);
            self::assertSame(1, $connection->lastInsertId());
            $connection->executeStatement($sql, str_contains($sql, '?') ? [1, 'b'] : []);

            try {
                $connection->lastInsertId();
                self::fail('The table has no identity column.');
            } catch (DriverException) {
                self::assertSame(1, $connection->fetchOne('SELECT COUNT(*) FROM ds_child'));
            }
        }
    }

    public function testErrorOfAnInsertWithAFixedIdReachesTheCaller(): void
    {
        $connection = $this->getConnection();
        $connection->insert('ds_parent', ['id' => 5, 'name' => 'a']);
        try {
            $connection->insert('ds_parent', ['id' => 5, 'name' => 'b']);
            self::fail('The id exists already.');
        } catch (UniqueConstraintViolationException) {
            $connection->insert('ds_parent', ['name' => 'c']);
            self::assertSame(6, $connection->lastInsertId());
        }

        // without the table, switching IDENTITY_INSERT off fails as well
        $this->expectException(DriverException::class);
        $this->expectExceptionMessageMatches('/the first error/');
        $connection->executeStatement(
            "INSERT INTO ds_parent (id, name) VALUES (7, 'd');"
            . " DROP TABLE ds_child; DROP TABLE ds_parent; RAISERROR('the first error', 16, 1)"
        );
    }

    public function testLongestIndexedTexts(): void
    {
        $connection = $this->getConnection();
        $action = str_repeat("\u{4e2d}", 840);
        $row = ['name' => str_repeat("\u{e4}", 100), 'size' => PHP_INT_MAX, 'action' => $action, 'parent_id' => 2147483647];
        $connection->insert('ds_parent', $row);
        self::assertSame($action, $connection->fetchOne('SELECT action FROM ds_parent WHERE action = ?', [$action]));

        // a longer one is an error, never a shorter text
        $this->expectException(DriverException::class);
        $connection->insert('ds_parent', ['name' => 'b', 'action' => $action . 'x']);
    }

    public function testForeignKeyChecksAndEmptyTables(): void
    {
        $connection = $this->getConnection();
        $capabilities = DatabaseCapabilitiesResolver::resolve($connection->getDatabasePlatform());
        $connection->executeStatement($capabilities->getForeignKeyChecksSql(false) ?? '');
        $connection->insert('ds_child', ['parent_id' => 7, 'lang' => 'ger-DE']);
        foreach ($capabilities->getEmptyTablesSql(['"ds_parent"', '"ds_child"']) as $statement) {
            $connection->executeStatement($statement);
        }
        $connection->executeStatement($capabilities->getForeignKeyChecksSql(true) ?? '');

        self::assertSame(0, $connection->fetchOne('SELECT COUNT(*) FROM ds_child'));
    }

    public function testSchemaIsReadWithLowerCaseNames(): void
    {
        $schemaManager = $this->getConnection()->createSchemaManager();

        self::assertTrue($schemaManager->tablesExist(['ds_parent', 'ds_child']));
        self::assertContains('ds_parent', $schemaManager->listTableNames());

        $columns = [];
        foreach ($schemaManager->listTableColumns('ds_parent') as $column) {
            $columns[] = $column->getName();
        }
        self::assertSame(
            ['id', 'name', 'size', 'ratio', 'is_hidden', 'action', 'data', 'parent_id'],
            $columns
        );
        self::assertTrue($schemaManager->introspectSchema()->hasTable('ds_child'));
    }

    private function getConnection(): Connection
    {
        self::assertNotNull(self::$connection);

        return self::$connection;
    }

    private function connect(string $url): Connection
    {
        $configuration = new Configuration();
        (new SqlServerDbPlatform())->configure($configuration);

        $params = (new DsnParser(['sqlsrv' => 'sqlsrv']))->parse($url);
        $params['driverOptions'] = ['TrustServerCertificate' => true];

        return DriverManager::getConnection($params, $configuration);
    }
}
