<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Oracle;

use Doctrine\DBAL\Configuration;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Exception\DriverException;
use Doctrine\DBAL\Exception\TableNotFoundException;
use Doctrine\DBAL\Exception\TransactionRolledBack;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\DBAL\ParameterType;
use Doctrine\DBAL\Schema\Table;
use Doctrine\DBAL\Tools\DsnParser;
use Ibexa\Contracts\DoctrineSchema\Database\Capabilities\DatabaseCapabilitiesResolver;
use Ibexa\Contracts\DoctrineSchema\Database\Capabilities\OracleCapabilities;
use Ibexa\DoctrineSchema\Database\DbPlatform\OracleDbPlatform;
use Ibexa\DoctrineSchema\Database\Oracle\OracleDriver;
use Ibexa\DoctrineSchema\Importer\SchemaImporter;
use PHPUnit\Framework\TestCase;

require_once __DIR__ . '/_fixtures/oci_new_descriptor.php';

/**
 * Needs a server: ORACLE_DATABASE_URL=oci8://user:password@host:1521/SERVICE.
 *
 * @covers \Ibexa\DoctrineSchema\Database\Oracle\OracleDriver
 *
 * @requires extension oci8
 */
final class OracleDriverTest extends TestCase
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
                    action: { type: text, nullable: false, length: 0 }
                    data: { type: text, nullable: true, length: 0 }
                    parent_id: { type: integer, nullable: true }
                indexes:
                    ds_parent_action: { fields: [action] }
                    ds_parent_id: { fields: [id] }
                    ds_parent_size: { fields: [size, name] }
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
        $url = getenv('ORACLE_DATABASE_URL');
        if ($url === false || $url === '') {
            self::markTestSkipped('ORACLE_DATABASE_URL is not set.');
        }

        self::$connection ??= $this->connect($url);
        $platform = self::$connection->getDatabasePlatform();
        self::assertInstanceOf(OracleDbPlatform::class, $platform);
        foreach (['ds_child', 'ds_parent'] as $table) {
            try {
                self::$connection->executeStatement($platform->getDropTableForReinstallationSQL($table));
            } catch (TableNotFoundException) {
                // the first test
            }
        }

        foreach ((new SchemaImporter())->importFromSource(self::SCHEMA)->toSql($platform) as $statement) {
            self::$connection->executeStatement($statement);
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
                'SELECT name FROM ds_parent WHERE CAST(size AS NUMBER(20)) = ?',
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

    public function testDriverAndPlatform(): void
    {
        $connection = $this->getConnection();

        self::assertInstanceOf(OracleDriver::class, $connection->getDriver());
        self::assertInstanceOf(OracleDbPlatform::class, $connection->getDatabasePlatform());
        self::assertInstanceOf(
            OracleCapabilities::class,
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

    /**
     * Rows without a text count as rows with another text, as on every other database.
     */
    public function testComparisonsKnowTheEmptyText(): void
    {
        $connection = $this->getConnection();
        $connection->insert('ds_parent', ['name' => 'empty', 'action' => '', 'parent_id' => null]);
        $connection->insert('ds_parent', ['name' => 'x', 'action' => 'x', 'parent_id' => 1]);
        $connection->insert('ds_parent', ['name' => 'y', 'action' => 'y', 'parent_id' => 2]);

        foreach (
            [
                ["action <> 'x'", ['empty', 'y']],
                ['action <> :text', ['empty', 'y']],
                ['NOT (action = :text)', ['empty', 'y']],
                ['action NOT IN (:text)', ['empty', 'y']],
                ["action NOT IN (:text, '')", ['y']],
                ["action IN (:text, '')", ['empty', 'x']],
                ['action NOT LIKE :text', ['empty', 'y']],
                ["action LIKE '%'", ['empty', 'x', 'y']],
                ['LOWER(action) < :text', ['empty']],
                // nothing known about the number stays nothing known
                ['parent_id <> 1', ['y']],
                ['NOT (parent_id = 1)', ['y']],
                // neither when it is bound as a text
                ["parent_id <> '1'", ['y']],
                ["parent_id < '2'", ['x']],
                ["parent_id NOT IN ('1', '3')", ['y']],
            ] as [$condition, $names]
        ) {
            self::assertSame(
                $names,
                $connection->fetchFirstColumn(
                    "SELECT name FROM ds_parent WHERE $condition ORDER BY name",
                    str_contains($condition, ':text') ? ['text' => 'x'] : []
                ),
                $condition
            );
        }
    }

    public function testLongTextsAreComparedSortedAndGrouped(): void
    {
        $connection = $this->getConnection();
        $long = str_repeat("\u{e4}", 3000);
        foreach (['c' => 'b', 'b' => 'c', 'a' => 'b', 'd' => '', 'e' => $long . '1', 'f' => $long . '2'] as $name => $data) {
            $connection->insert('ds_parent', ['name' => $name, 'data' => $data]);
        }

        self::assertSame(
            ['a', 'c'],
            $connection->fetchFirstColumn('SELECT name FROM ds_parent WHERE data = ? ORDER BY name', ['b'])
        );
        self::assertSame(
            ['f'],
            $connection->fetchFirstColumn('SELECT name FROM ds_parent WHERE data = ?', [$long . '2'])
        );
        self::assertSame(
            ['b', 'd', 'e', 'f'],
            $connection->fetchFirstColumn('SELECT name FROM ds_parent WHERE data <> :data ORDER BY name', ['data' => 'b'])
        );
        self::assertSame(
            ['a', 'b', 'c'],
            $connection->fetchFirstColumn("SELECT name FROM ds_parent WHERE data IN ('b', 'c') ORDER BY name")
        );
        self::assertSame(
            ['a', 'c', 'b'],
            $connection->fetchFirstColumn("SELECT name FROM ds_parent WHERE data LIKE '_' ORDER BY data, name")
        );
        self::assertSame(
            ['b', 'c'],
            $connection->fetchFirstColumn("SELECT DISTINCT p.data FROM ds_parent p WHERE p.data LIKE '_' ORDER BY p.data")
        );
        self::assertSame(
            [['data' => 'b', 'number_of' => 2], ['data' => 'c', 'number_of' => 1]],
            $connection->fetchAllAssociative(
                "SELECT data, COUNT(*) AS number_of FROM ds_parent WHERE data LIKE '_' GROUP BY data ORDER BY data"
            )
        );
        // a text too long for DISTINCT is an error, never a shorter text
        $this->expectException(DriverException::class);
        $connection->fetchFirstColumn('SELECT DISTINCT data FROM ds_parent');
    }

    public function testLongTextThatCannotBeWrittenIsAnError(): void
    {
        $connection = $this->getConnection();
        FailingLob::$isUsed = true;
        FailingLob::$isFreed = false;
        try {
            $connection->insert('ds_parent', ['name' => 'long', 'data' => str_repeat('x', 5000)]);
            self::fail('A text was saved that never reached the server.');
        } catch (DriverException) {
            self::assertTrue(FailingLob::$isFreed);
        } finally {
            FailingLob::$isUsed = false;
        }

        self::assertSame(0, $connection->fetchOne('SELECT COUNT(*) FROM ds_parent'));
    }

    public function testSeveralRowsInOneInsert(): void
    {
        $connection = $this->getConnection();
        $sql = 'INSERT INTO ds_parent (name, size, data) VALUES (?, ?, NULL), (?, ?, ?), (?, 3, ?)';

        self::assertSame(3, $connection->executeStatement($sql, ['a', 1, 'b', 2, str_repeat('x', 5000), 'c', 'c']));
        self::assertSame(3, $connection->lastInsertId());
        self::assertSame(
            [[1, 'a', 1], [2, 'b', 2], [3, 'c', 3]],
            $connection->fetchAllNumeric('SELECT id, name, size FROM ds_parent ORDER BY id')
        );

        // all rows or none, in a transaction and without one
        foreach ([false, true] as $isInTransaction) {
            if ($isInTransaction) {
                $connection->beginTransaction();
                $connection->insert('ds_parent', ['name' => 'before']);
            }

            try {
                $connection->executeStatement("INSERT INTO ds_parent (name) VALUES ('d'), ('a')");
                self::fail('The name exists already.');
            } catch (UniqueConstraintViolationException) {
                // expected
            }

            if ($isInTransaction) {
                $connection->commit();
            }
            self::assertSame(
                $isInTransaction ? ['a', 'b', 'before', 'c'] : ['a', 'b', 'c'],
                $connection->fetchFirstColumn('SELECT name FROM ds_parent ORDER BY name')
            );
        }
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
     * Oracle keeps 20 ids in memory and says 21 is the last number after the first one, which is not the next.
     */
    public function testIdsCountOnWhenTheFixedOneIsTheLastOfThoseInMemory(): void
    {
        $connection = $this->getConnection();
        $connection->insert('ds_parent', ['name' => 'first']);

        $this->assertIdsCountOnAfter([20, 60, 45], $connection, 'ds_parent');
    }

    /**
     * Exponential fills its ids with a trigger and a sequence, not with an identity column.
     */
    public function testIdsOfATriggerCountOnAfterFixedIds(): void
    {
        $connection = $this->getConnection();
        $native = $connection->getNativeConnection();
        self::assertIsResource($native);
        foreach (['TABLE ds_counter', 'SEQUENCE se_ds_counter'] as $object) {
            // there after a test that failed only
            @oci_execute($this->parse($native, 'DROP ' . $object));
        }
        foreach ([
            'CREATE TABLE ds_counter (id NUMBER(10) NOT NULL PRIMARY KEY, name VARCHAR2(100))',
            'CREATE SEQUENCE se_ds_counter',
            'CREATE TRIGGER ds_counter_id_tr BEFORE INSERT ON ds_counter FOR EACH ROW WHEN (new.id IS NULL)'
                . ' BEGIN SELECT se_ds_counter.nextval INTO :new.id FROM dual; END;',
        ] as $sql) {
            // the driver would take :new for a value
            self::assertTrue(oci_execute($this->parse($native, $sql)));
        }

        $connection->insert('ds_counter', ['name' => 'first']);
        self::assertSame(1, $connection->lastInsertId());
        $this->assertIdsCountOnAfter([20, 60, 45], $connection, 'ds_counter');

        $connection->executeStatement('DROP TABLE ds_counter');
        $connection->executeStatement('DROP SEQUENCE se_ds_counter');
    }

    /**
     * An import after another one, and a deleted row at the end: no id is given out twice.
     *
     * @param list<int> $fixedIds
     */
    private function assertIdsCountOnAfter(
        array $fixedIds,
        Connection $connection,
        string $table
    ): void {
        $capabilities = DatabaseCapabilitiesResolver::resolve($connection->getDatabasePlatform());
        $usedIds = [1];
        foreach ($fixedIds as $id) {
            $connection->insert($table, ['id' => $id, 'name' => 'fixed ' . $id]);
            $usedIds[] = $id;
            $capabilities->resetIdCounters($connection);
            $connection->insert($table, ['name' => 'after ' . $id]);

            self::assertGreaterThan(max($usedIds), $connection->lastInsertId());
            $usedIds[] = $connection->lastInsertId();
        }

        $connection->delete($table, ['id' => max($usedIds)]);
        $capabilities->resetIdCounters($connection);
        $connection->insert($table, ['name' => 'after the deleted one']);
        self::assertGreaterThan(max($usedIds), $connection->lastInsertId());
    }

    /**
     * @param resource $native
     *
     * @return resource
     */
    private function parse(
        $native,
        string $sql
    ) {
        $statement = oci_parse($native, $sql);
        self::assertIsResource($statement);

        return $statement;
    }

    public function testTextIsFoundWithAFunctionBehindLike(): void
    {
        $connection = $this->getConnection();
        $connection->insert('ds_parent', ['name' => 'Sports Car', 'action' => 'x']);
        $connection->insert('ds_parent', ['name' => 'Truck', 'action' => '']);
        $find = static fn (string $column, string $pattern): array => $connection->fetchFirstColumn(
            sprintf('SELECT name FROM ds_parent WHERE LOWER(%s) LIKE LOWER(:pattern) ORDER BY id', $column),
            ['pattern' => $pattern]
        );

        self::assertSame(['Sports Car'], $find('name', '%CAR%'));
        self::assertSame(['Sports Car', 'Truck'], $find('action', '%'));
        self::assertSame(['Truck'], $find('action', ''));
    }

    /**
     * The table of the file cluster as Exponential creates it.
     */
    public function testColumnsOfExponentialHaveTheirPlatformNames(): void
    {
        $connection = $this->getConnection();
        $connection->executeStatement('CREATE TABLE ezdfsfile (name_hash VARCHAR(34) NOT NULL PRIMARY KEY, filesize NUMBER(20) NOT NULL)');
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

    public function testRollback(): void
    {
        $connection = $this->getConnection();
        $connection->beginTransaction();
        $connection->insert('ds_parent', ['name' => 'x']);
        $connection->rollBack();

        self::assertSame(0, $connection->fetchOne('SELECT COUNT(*) FROM ds_parent'));
    }

    /**
     * A constraint that is checked at the end makes the commit fail, not the statement.
     */
    public function testErrorOfACommitIsAnExceptionOfDoctrine(): void
    {
        $connection = $this->getConnection();
        $connection->executeStatement(
            'CREATE TABLE ds_deferred (id NUMBER(10) NOT NULL,'
            . ' CONSTRAINT ds_deferred_id UNIQUE (id) DEFERRABLE INITIALLY DEFERRED)'
        );

        try {
            $connection->beginTransaction();
            $connection->executeStatement('INSERT INTO ds_deferred (id) VALUES (1)');
            $connection->executeStatement('INSERT INTO ds_deferred (id) VALUES (1)');

            try {
                $connection->commit();
                self::fail('The id was saved twice.');
            } catch (TransactionRolledBack $exception) {
                self::assertInstanceOf(UniqueConstraintViolationException::class, $exception->getPrevious());
            }

            self::assertFalse($connection->isTransactionActive());
            self::assertSame(0, $connection->fetchOne('SELECT COUNT(*) FROM ds_deferred'));
        } finally {
            $connection->executeStatement('DROP TABLE ds_deferred');
        }
    }

    public function testPersistentSessionStartsWithoutAnOpenTransaction(): void
    {
        $connection = $this->connectPersistently();
        $session = $this->getSession($connection);
        $connection->beginTransaction();
        $connection->insert('ds_parent', ['name' => 'left open']);
        $connection->close();

        $connection = $this->connectPersistently();
        self::assertSame($session, $this->getSession($connection), 'The session is not persistent.');
        self::assertSame(0, $connection->fetchOne('SELECT COUNT(*) FROM ds_parent'));

        // a transaction the driver knows nothing about
        $native = $connection->getNativeConnection();
        self::assertIsResource($native);
        $statement = oci_parse($native, "INSERT INTO ds_parent (name, action) VALUES ('left open', 'a')");
        self::assertIsResource($statement);
        self::assertTrue(oci_execute($statement, OCI_NO_AUTO_COMMIT));
        oci_free_statement($statement);
        unset($native, $statement);
        $connection->close();

        $connection = $this->connectPersistently();
        self::assertSame($session, $this->getSession($connection));
        self::assertSame(0, $connection->fetchOne('SELECT COUNT(*) FROM ds_parent'));
    }

    public function testTwoPersistentConnectionsDoNotShareATransaction(): void
    {
        $first = $this->connectPersistently();
        $first->beginTransaction();
        $first->insert('ds_parent', ['name' => 'first']);

        $second = $this->connectPersistently();
        self::assertNotSame($this->getSession($first), $this->getSession($second));
        self::assertSame(0, $second->fetchOne('SELECT COUNT(*) FROM ds_parent'));

        $first->commit();
        self::assertSame(1, $second->fetchOne('SELECT COUNT(*) FROM ds_parent'));
    }

    public function testUniqueConstraint(): void
    {
        $connection = $this->getConnection();
        $connection->insert('ds_parent', ['name' => 'x']);

        $this->expectException(UniqueConstraintViolationException::class);
        $connection->insert('ds_parent', ['name' => 'x']);
    }

    public function testValuesKeepTheirCaseInTablesNamedLikeAView(): void
    {
        $connection = $this->getConnection();
        $connection->executeStatement('CREATE TABLE USER_PROFILE (name VARCHAR2(100), code VARCHAR2(100))');
        try {
            $connection->executeStatement('INSERT INTO USER_PROFILE (name, code) VALUES (?, ?)', ['anna', 'USER_LOGIN']);
            self::assertSame('anna', $connection->fetchOne('SELECT name FROM USER_PROFILE WHERE name = ?', ['anna']));

            $connection->executeStatement("UPDATE USER_PROFILE SET name = ? WHERE code = 'USER_LOGIN'", ['berta']);
            self::assertSame('berta', $connection->fetchOne('SELECT name FROM USER_PROFILE'));
        } finally {
            $connection->executeStatement('DROP TABLE USER_PROFILE');
        }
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

    /**
     * An export of the same database has to look the same every time.
     */
    public function testTablesAreReadInTheOrderOfTheirNames(): void
    {
        $connection = $this->getConnection();
        $names = ['ds_order_c', 'ds_orderx', 'ds_order_a', 'ds_order_b'];
        foreach ($names as $name) {
            $connection->executeStatement("CREATE TABLE $name (id NUMBER(10))");
        }
        try {
            $schemaManager = $connection->createSchemaManager();
            $tables = array_map(static fn (Table $table): string => $table->getName(), $schemaManager->listTables());

            self::assertSame($schemaManager->listTableNames(), $tables);
            self::assertSame(
                ['ds_orderx', 'ds_order_a', 'ds_order_b', 'ds_order_c'],
                array_values(array_intersect($tables, $names))
            );
        } finally {
            foreach ($names as $name) {
                $connection->executeStatement("DROP TABLE $name PURGE");
            }
        }
    }

    public function testTableOthersPointToIsNotDropped(): void
    {
        $connection = $this->getConnection();
        $platform = $connection->getDatabasePlatform();
        try {
            $connection->executeStatement($platform->getDropTableSQL('ds_parent'));
            self::fail('The foreign key of the other table is gone.');
        } catch (DriverException $exception) {
            self::assertSame(2449, $exception->getCode());
        }
        self::assertCount(1, $connection->createSchemaManager()->listTableForeignKeys('ds_child'));
    }

    public function testNothingOfADroppedTableStays(): void
    {
        $connection = $this->getConnection();
        $count = "SELECT COUNT(*) FROM USER_SEQUENCES WHERE SEQUENCE_NAME LIKE 'ISEQ$$%'";
        $before = (int)$connection->fetchOne($count);
        $connection->executeStatement('CREATE TABLE ds_purged (id NUMBER(10) GENERATED BY DEFAULT ON NULL AS IDENTITY)');
        self::assertSame($before + 1, (int)$connection->fetchOne($count));

        $connection->createSchemaManager()->dropTable('ds_purged');

        self::assertSame($before, (int)$connection->fetchOne($count));
    }

    /**
     * Its counter and its foreign key are still there, and Oracle refuses to change them.
     */
    public function testCountersAndForeignKeysOfATableInTheRecycleBinAreLeftAlone(): void
    {
        $connection = $this->getConnection();
        $capabilities = DatabaseCapabilitiesResolver::resolve($connection->getDatabasePlatform());
        $connection->executeStatement(
            'CREATE TABLE ds_dropped (id NUMBER(10) GENERATED BY DEFAULT ON NULL AS IDENTITY PRIMARY KEY,'
            . ' parent_id NUMBER(10) REFERENCES ds_parent (id))'
        );
        $connection->insert('ds_dropped', ['id' => 7]);
        // as another program does it
        $connection->executeStatement('DROP TABLE ds_dropped');

        $connection->insert('ds_parent', ['id' => 41, 'name' => 'fixed']);
        $connection->executeStatement($capabilities->getForeignKeyChecksSql(false) ?? '');
        $connection->executeStatement($capabilities->getForeignKeyChecksSql(true) ?? '');
        $capabilities->resetIdCounters($connection);
        $connection->insert('ds_parent', ['name' => 'next']);

        self::assertSame(42, $connection->lastInsertId());
        self::assertFalse($connection->createSchemaManager()->tablesExist(['ds_dropped']));
    }

    /**
     * One foreign key with rows that break it leaves the others switched on, and is named.
     */
    public function testEveryOtherForeignKeyIsSwitchedOnAgain(): void
    {
        $connection = $this->getConnection();
        $capabilities = DatabaseCapabilitiesResolver::resolve($connection->getDatabasePlatform());
        $connection->executeStatement('CREATE TABLE ds_a (parent_id NUMBER(10) REFERENCES ds_parent (id))');
        $connection->executeStatement('CREATE TABLE ds_z (parent_id NUMBER(10) REFERENCES ds_parent (id))');
        try {
            $connection->executeStatement($capabilities->getForeignKeyChecksSql(false) ?? '');
            $connection->insert('ds_child', ['parent_id' => 7, 'lang' => 'ger-DE']);
            try {
                $connection->executeStatement($capabilities->getForeignKeyChecksSql(true) ?? '');
                self::fail('A foreign key cannot be switched on with a row that breaks it.');
            } catch (DriverException $exception) {
                self::assertStringContainsString('1 foreign keys could not be switched', $exception->getMessage());
            }

            self::assertSame(
                ['ds_child'],
                $connection->fetchFirstColumn(
                    "SELECT TABLE_NAME FROM USER_CONSTRAINTS WHERE CONSTRAINT_TYPE = 'R' AND STATUS = 'DISABLED'"
                )
            );
        } finally {
            $connection->executeStatement('DROP TABLE ds_a');
            $connection->executeStatement('DROP TABLE ds_z');
        }
    }

    /**
     * A second trigger that writes a log has a sequence as well, with a name that comes first.
     */
    public function testLastIdIsTheOneOfTheTableNotOfItsLog(): void
    {
        $connection = $this->getConnection();
        $native = $connection->getNativeConnection();
        self::assertIsResource($native);
        $drop = [
            'DROP TABLE ds_logged', 'DROP TABLE ds_log', 'DROP SEQUENCE a_ds_log', 'DROP SEQUENCE se_ds_logged',
        ];
        foreach ($drop as $sql) {
            // there after a test that failed only
            @oci_execute($this->parse($native, $sql));
        }
        foreach ([
            'CREATE TABLE ds_logged (id NUMBER(10) NOT NULL PRIMARY KEY, name VARCHAR2(100))',
            'CREATE TABLE ds_log (id NUMBER(10), logged_id NUMBER(10))',
            'CREATE SEQUENCE a_ds_log START WITH 500',
            'CREATE SEQUENCE se_ds_logged',
            'CREATE TRIGGER a_ds_log_tr AFTER INSERT ON ds_logged FOR EACH ROW'
                . ' BEGIN INSERT INTO ds_log (id, logged_id) VALUES (a_ds_log.nextval, :new.id); END;',
            'CREATE TRIGGER z_ds_logged_tr BEFORE INSERT ON ds_logged FOR EACH ROW WHEN (new.id IS NULL)'
                . ' BEGIN SELECT se_ds_logged.nextval INTO :new.id FROM dual; END;',
        ] as $sql) {
            self::assertTrue(oci_execute($this->parse($native, $sql)));
        }

        try {
            $connection->insert('ds_logged', ['name' => 'first']);
            self::assertSame(1, $connection->lastInsertId());
        } finally {
            foreach ($drop as $sql) {
                oci_execute($this->parse($native, $sql));
            }
        }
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

    /**
     * The index is on a column whose name Oracle reserves, and gets such a name itself.
     */
    public function testIndexesAreRenamedAndDropped(): void
    {
        $connection = $this->getConnection();
        $platform = $connection->getDatabasePlatform();
        $schemaManager = $connection->createSchemaManager();
        $comparator = $schemaManager->createComparator();
        $wanted = (new SchemaImporter())->importFromSource(self::SCHEMA)->getTable('ds_parent');

        $table = $schemaManager->introspectSchema()->getTable('ds_parent');
        self::assertSame([], $platform->getAlterTableSQL($comparator->compareTables($table, $wanted)));

        foreach ([['ds_parent_size', 'level'], ['level', 'size'], ['size', null]] as [$oldName, $newName]) {
            if ($newName !== null) {
                $wanted->renameIndex($oldName, $newName);
            } else {
                $wanted->dropIndex($oldName);
            }

            $statements = $platform->getAlterTableSQL($comparator->compareTables($table, $wanted));
            self::assertCount(1, $statements);
            $connection->executeStatement($statements[0]);

            $table = $schemaManager->introspectSchema()->getTable('ds_parent');
            self::assertFalse($table->hasIndex($oldName));
            if ($newName !== null) {
                self::assertSame(['size', 'name'], $table->getIndex($newName)->getColumns());
            }
            self::assertSame([], $platform->getAlterTableSQL($comparator->compareTables($table, $wanted)));
        }
    }

    private function getConnection(): Connection
    {
        self::assertNotNull(self::$connection);

        return self::$connection;
    }

    private function getSession(Connection $connection): string
    {
        $session = $connection->fetchOne("SELECT SYS_CONTEXT('USERENV', 'SESSIONID') FROM DUAL");
        self::assertIsScalar($session);

        return (string)$session;
    }

    private function connectPersistently(): Connection
    {
        return $this->connect((string)getenv('ORACLE_DATABASE_URL'), ['persistent' => true]);
    }

    /**
     * @param array{persistent?: bool} $parameters
     */
    private function connect(
        string $url,
        array $parameters = []
    ): Connection {
        $configuration = new Configuration();
        (new OracleDbPlatform())->configure($configuration);

        return DriverManager::getConnection((new DsnParser(['oci8' => 'oci8']))->parse($url) + $parameters, $configuration);
    }
}
