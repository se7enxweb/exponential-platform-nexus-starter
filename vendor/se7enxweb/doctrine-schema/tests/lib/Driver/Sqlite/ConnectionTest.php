<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Driver\Sqlite;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Exception\DriverException as DbalDriverException;
use Doctrine\DBAL\Exception\ForeignKeyConstraintViolationException;
use Doctrine\DBAL\Exception\LockWaitTimeoutException;
use Doctrine\DBAL\Exception\ReadOnlyException;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Ibexa\DoctrineSchema\Database\Sqlite\LocalDisk;
use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSettings;
use Ibexa\DoctrineSchema\Database\Sqlite\WriterGate;
use Ibexa\DoctrineSchema\Driver\Sqlite\Driver;
use PDO;
use PHPUnit\Framework\TestCase;

/**
 * One process: what Doctrine relies on must still be true.
 */
final class ConnectionTest extends TestCase
{
    use FetchValueTrait;
    use TemporaryDirectoryTrait;

    private string $path;

    protected function setUp(): void
    {
        $this->path = $this->createTemporaryDirectory() . '/data.db';
        $this->connect()->executeStatement('CREATE TABLE saved (id INTEGER PRIMARY KEY, name TEXT UNIQUE)');
    }

    /**
     * What a transaction has read must still be true when it writes.
     */
    public function testTheWriteLockIsTakenWithTheFirstStatement(): void
    {
        $connection = $this->connect();
        $connection->beginTransaction();
        $other = $this->connectWithDoctrinesDriver();
        $other->insert('saved', ['name' => 'before']);

        self::assertSame(['before'], $this->names($connection));
        try {
            $other->insert('saved', ['name' => 'between']);
            self::fail('The write lock was free.');
        } catch (LockWaitTimeoutException $e) {
        }

        $connection->commit();
        $other->insert('saved', ['name' => 'after']);
        self::assertSame(['before', 'after'], $this->names($connection));
    }

    /**
     * A second connection of the same process writes while the first has a transaction open.
     *
     * @dataProvider provideOpenTransactions
     */
    public function testASecondConnectionWritesBesideATransaction(
        string $wal,
        bool $isDoctrinesDriver,
        ?string $statement
    ): void {
        $settings = new SqliteSettings(true, $wal, '', 1, 1, 100, 100);
        $first = $this->connect($settings);
        $first->executeStatement('CREATE TABLE dropped (id INT)');
        self::assertSame($wal === SqliteSettings::WAL_ON ? 'wal' : 'delete', $first->fetchOne('PRAGMA journal_mode'));
        $second = $isDoctrinesDriver ? $this->connectWithDoctrinesDriver() : $this->connect($settings);

        $first->beginTransaction();
        if ($statement !== null) {
            $first->executeQuery($statement)->free();
        }

        try {
            $second->executeStatement('DROP TABLE dropped');
            self::assertNull($statement, 'The write lock was free.');
        } catch (LockWaitTimeoutException $e) {
            self::assertNotNull($statement, 'A transaction without a statement held the write lock.');
        }

        // the first one is never disturbed
        $first->insert('saved', ['name' => 'last']);
        $first->commit();
        self::assertContains('last', $this->names($second));
    }

    /**
     * @return iterable<string, array{string, bool, string|null}>
     */
    public static function provideOpenTransactions(): iterable
    {
        $statements = [
            'nothing' => null,
            'read' => 'SELECT COUNT(*) FROM saved',
            'written' => "INSERT INTO saved (name) VALUES ('first')",
        ];
        foreach ([SqliteSettings::WAL_OFF, SqliteSettings::WAL_ON] as $wal) {
            foreach ([true, false] as $isDoctrinesDriver) {
                foreach ($statements as $done => $statement) {
                    yield sprintf('WAL %s, %s driver, %s', $wal, $isDoctrinesDriver ? "Doctrine's" : 'this', $done) => [
                        $wal,
                        $isDoctrinesDriver,
                        $statement,
                    ];
                }
            }
        }
    }

    public function testATransactionWithoutAStatementIsNeverSent(): void
    {
        $connection = $this->connect(new SqliteSettings(true, 'on', '', 1, 1, 100, 100));
        $connection->fetchOne('SELECT 1');
        $holder = new PDO('sqlite:' . $this->path);
        $holder->exec('BEGIN IMMEDIATE');

        // a BEGIN IMMEDIATE would fail now
        foreach (['commit', 'rollBack', 'commit'] as $end) {
            $connection->beginTransaction();
            self::assertTrue($this->isInTransaction($connection));
            $end === 'commit' ? $connection->commit() : $connection->rollBack();
            self::assertFalse($this->isInTransaction($connection));
            self::assertSame(0, $connection->getTransactionNestingLevel());
        }

        $holder->exec('COMMIT');
        $connection->insert('saved', ['name' => 'alone']);
        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'undone']);
        $connection->rollBack();
        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'kept']);
        $connection->commit();
        self::assertSame(['alone', 'kept'], $this->names($this->connect()));
    }

    public function testANestedTransactionIsTheFirstStatement(): void
    {
        $connection = $this->connect();
        $connection->beginTransaction();
        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'inner']);
        $connection->commit();
        self::assertSame([], $this->names($this->connectWithDoctrinesDriver()), 'Written by the outer transaction only.');
        $connection->rollBack();
        self::assertSame([], $this->names($connection));

        $connection->beginTransaction();
        $connection->beginTransaction();
        $connection->commit();
        $connection->insert('saved', ['name' => 'outer']);
        $connection->commit();
        self::assertSame(['outer'], $this->names($this->connectWithDoctrinesDriver()));
        self::assertFalse($this->isInTransaction($connection));
    }

    /**
     * @dataProvider providePreparation
     */
    public function testAPreparedStatementIsTheFirstStatement(
        bool $isPreparedInside,
        string $sql
    ): void {
        $connection = $this->connect();
        $statement = $isPreparedInside ? null : $connection->prepare($sql);
        $connection->beginTransaction();
        $statement = $statement ?? $connection->prepare($sql);

        $other = $this->connectWithDoctrinesDriver();
        $other->insert('saved', ['name' => 'before']);
        $statement->executeQuery()->free();
        try {
            $other->insert('saved', ['name' => 'between']);
            self::fail('The write lock was free.');
        } catch (LockWaitTimeoutException $e) {
        }

        $connection->rollBack();
        self::assertSame(['before'], $this->names($other), 'The statement belonged to the transaction.');
    }

    /**
     * @return iterable<string, array{bool, string}>
     */
    public static function providePreparation(): iterable
    {
        foreach (['read' => 'SELECT name FROM saved', 'write' => "INSERT INTO saved (name) VALUES ('x')"] as $kind => $sql) {
            yield $kind . ', prepared before' => [false, $sql];
            yield $kind . ', prepared inside' => [true, $sql];
        }
    }

    /**
     * Code that works on the PDO object, without Doctrine, is within the transaction as well.
     */
    public function testDirectUseOfTheNativeConnection(): void
    {
        $connection = $this->connect();
        $connection->beginTransaction();
        $pdo = $connection->getNativeConnection();
        self::assertInstanceOf(PDO::class, $pdo);
        self::assertTrue($this->isWriteLockTaken());

        $pdo->exec("INSERT INTO saved (name) VALUES ('direct')");
        self::assertSame([], $this->names($this->connectWithDoctrinesDriver()));
        $connection->rollBack();
        self::assertFalse($this->isWriteLockTaken());
        self::assertSame([], $this->names($connection));
    }

    /**
     * Others ask PDO whether a transaction is open, Doctrine Migrations for example.
     */
    public function testPdoKnowsWhetherATransactionIsOpen(): void
    {
        $connection = $this->connect();
        $pdo = $connection->getNativeConnection();
        self::assertInstanceOf(PDO::class, $pdo);
        self::assertFalse($pdo->inTransaction());

        foreach (['commit', 'rollBack'] as $end) {
            $connection->beginTransaction();
            $connection->insert('saved', ['name' => $end]);
            self::assertTrue($pdo->inTransaction());
            $connection->beginTransaction();
            self::assertTrue($pdo->inTransaction());
            $connection->rollBack();
            self::assertTrue($pdo->inTransaction(), 'Only the savepoint has ended.');
            $connection->$end();
            self::assertFalse($pdo->inTransaction());
        }
        self::assertSame(['commit'], $this->names($this->connectWithDoctrinesDriver()));

        // an error that ends nothing, and one with which SQLite ends the transaction
        foreach (['INSERT' => true, 'INSERT OR ROLLBACK' => false] as $insert => $isOpen) {
            $connection->beginTransaction();
            $connection->insert('saved', ['name' => 'undone']);
            try {
                $connection->executeStatement($insert . " INTO saved (name) VALUES ('commit')");
                self::fail('The name is taken.');
            } catch (UniqueConstraintViolationException $e) {
            }
            self::assertSame($isOpen, $pdo->inTransaction());
            $connection->rollBack();
            self::assertFalse($pdo->inTransaction());
        }

        foreach (
            [
                ['BEGIN', 'COMMIT'],
                ['BEGIN IMMEDIATE', 'ROLLBACK'],
                ['SAVEPOINT one', 'RELEASE SAVEPOINT one'],
            ] as [$begin, $end]
        ) {
            $connection->executeStatement($begin);
            self::assertTrue($pdo->inTransaction(), $begin);
            $connection->executeStatement($end);
            self::assertFalse($pdo->inTransaction(), $end);
        }

        self::assertFalse($this->isWriteLockTaken());
        self::assertSame(['commit'], $this->names($connection));
    }

    /**
     * A transaction that could not start is none for PDO either.
     */
    public function testPdoKnowsThatATransactionCouldNotStart(): void
    {
        $connection = $this->connect(new SqliteSettings(true, SqliteSettings::WAL_AUTO, '', 1, 1, 100, 100));
        $pdo = $connection->getNativeConnection();
        self::assertInstanceOf(PDO::class, $pdo);
        $other = $this->connectWithDoctrinesDriver();
        $other->beginTransaction();
        $other->insert('saved', ['name' => 'other']);

        $connection->beginTransaction();
        try {
            $connection->fetchOne('SELECT COUNT(*) FROM saved');
            self::fail('The write lock was free.');
        } catch (LockWaitTimeoutException $e) {
        }
        self::assertFalse($pdo->inTransaction());
        $connection->rollBack();
        $other->commit();

        $connection->insert('saved', ['name' => 'own']);
        self::assertSame(['other', 'own'], $this->names($this->connectWithDoctrinesDriver()));
    }

    /**
     * Code can end the transaction on the PDO object, as with Doctrine's own driver.
     */
    public function testATransactionIsCommittedOnThePdoObject(): void
    {
        $connection = $this->connect();
        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'a']);
        $pdo = $connection->getNativeConnection();
        self::assertInstanceOf(PDO::class, $pdo);
        self::assertTrue($pdo->commit());

        self::assertFalse($pdo->inTransaction());
        self::assertSame(['a'], $this->names($this->connectWithDoctrinesDriver()));
    }

    /**
     * Code usually begins the inner transaction outside its "try". Doctrine would go on counting one that failed.
     */
    public function testANestedTransactionNeverFailsToBegin(): void
    {
        $connection = $this->connect(new SqliteSettings(true, 'on', '', 1, 1, 100, 100));
        $holder = new PDO('sqlite:' . $this->path);
        $holder->exec('BEGIN IMMEDIATE');

        $connection->beginTransaction();
        $connection->beginTransaction();
        self::assertSame(2, $connection->getTransactionNestingLevel());
        try {
            $connection->insert('saved', ['name' => 'refused']);
            self::fail('The lock was taken.');
        } catch (LockWaitTimeoutException $e) {
            $connection->rollBack();
        }

        $holder->exec('COMMIT');
        try {
            $connection->insert('saved', ['name' => 'alone']);
            self::fail('A part of the transaction was written.');
        } catch (DbalDriverException $e) {
            self::assertStringContainsString('must be rolled back', $e->getMessage());
        }

        $connection->rollBack();
        self::assertSame(0, $connection->getTransactionNestingLevel());
        $connection->insert('saved', ['name' => 'a']);
        self::assertSame(['a'], $this->names($this->connect()));
    }

    public function testNestedTransactionsWithoutAStatementAreNeverSent(): void
    {
        $connection = $this->connect(new SqliteSettings(true, 'on', '', 1, 1, 100, 100));
        $connection->fetchOne('SELECT 1');
        $holder = new PDO('sqlite:' . $this->path);
        $holder->exec('BEGIN IMMEDIATE');

        // a BEGIN IMMEDIATE would fail now
        foreach (['commit', 'rollBack'] as $end) {
            $connection->beginTransaction();
            $connection->beginTransaction();
            $connection->beginTransaction();
            for ($i = 0; $i < 3; ++$i) {
                $end === 'commit' ? $connection->commit() : $connection->rollBack();
            }
            self::assertSame(0, $connection->getTransactionNestingLevel());
        }
        $holder->exec('COMMIT');

        // the levels are there as soon as something is written
        $connection->beginTransaction();
        $connection->beginTransaction();
        $connection->rollBack();
        $connection->beginTransaction();
        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'third level, undone']);
        $connection->rollBack();
        $connection->insert('saved', ['name' => 'second level']);
        $connection->commit();
        $connection->commit();
        self::assertSame(['second level'], $this->names($this->connect()));
    }

    public function testARollbackToASavepointBeforeTheFirstStatement(): void
    {
        $connection = $this->connect();
        $connection->beginTransaction();
        $connection->createSavepoint('one');
        $connection->createSavepoint('two');
        $connection->rollbackSavepoint('one');
        self::assertTrue($connection->isTransactionActive());

        // as in SQLite, "one" is still there and "two" is not
        $connection->insert('saved', ['name' => 'undone']);
        try {
            $connection->rollbackSavepoint('two');
            self::fail('The savepoint had ended.');
        } catch (DbalDriverException $e) {
            self::assertStringContainsString('no such savepoint', $e->getMessage());
        }
        $connection->rollbackSavepoint('one');
        $connection->insert('saved', ['name' => 'kept']);
        $connection->commit();

        self::assertSame(['kept'], $this->names($this->connect()));
    }

    public function testAReleaseBeforeTheFirstStatement(): void
    {
        $connection = $this->connect();
        $connection->beginTransaction();
        $connection->createSavepoint('one');
        $connection->createSavepoint('two');
        $connection->createSavepoint('three');
        $connection->releaseSavepoint('two');

        // as in SQLite, the later ones end with it; "one" is still there
        $connection->insert('saved', ['name' => 'undone']);
        foreach (['two', 'three'] as $ended) {
            try {
                $connection->rollbackSavepoint($ended);
                self::fail('The savepoint had ended.');
            } catch (DbalDriverException $e) {
                self::assertStringContainsString('no such savepoint', $e->getMessage());
            }
        }
        $connection->rollbackSavepoint('one');
        $connection->commit();

        // nothing of it is left for the next transaction
        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'kept']);
        try {
            $connection->rollbackSavepoint('one');
            self::fail('The savepoint was one of the transaction before.');
        } catch (DbalDriverException $e) {
            self::assertStringContainsString('no such savepoint', $e->getMessage());
        }
        $connection->commit();

        self::assertSame(['kept'], $this->names($this->connect()));
    }

    public function testAFailedStartLeavesNothingOfTheSavepoints(): void
    {
        $connection = $this->connect(new SqliteSettings(true, 'on', '', 1, 1, 100, 100));
        $holder = new PDO('sqlite:' . $this->path);
        $holder->exec('BEGIN IMMEDIATE');

        $connection->beginTransaction();
        $connection->createSavepoint('one');
        try {
            $connection->insert('saved', ['name' => 'refused']);
            self::fail('The lock was taken.');
        } catch (LockWaitTimeoutException $e) {
        }
        self::assertTrue($this->isInTransaction($connection), 'For Doctrine it is open until it is rolled back.');
        $holder->exec('COMMIT');

        // the queue and the write lock are free for others although this one has not been rolled back
        $this->connect(new SqliteSettings(true, 'on', '', 1, 1, 100, 100))->insert('saved', ['name' => 'other']);

        $connection->rollbackSavepoint('one');
        try {
            $connection->insert('saved', ['name' => 'alone']);
            self::fail('A part of the transaction was written.');
        } catch (DbalDriverException $e) {
            self::assertStringContainsString('must be rolled back', $e->getMessage());
        }
        $connection->rollBack();

        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'next']);
        try {
            $connection->rollbackSavepoint('one');
            self::fail('The savepoint was one of the transaction before.');
        } catch (DbalDriverException $e) {
            self::assertStringContainsString('no such savepoint', $e->getMessage());
        }
        $connection->commit();
        self::assertSame(['other', 'next'], $this->names($this->connect()));
    }

    /**
     * Only a read inside a transaction takes the write lock, see testTheWriteLockIsTakenWithTheFirstStatement().
     */
    public function testReadingWithoutATransactionTakesNoWriteLock(): void
    {
        $connection = $this->connect(new SqliteSettings(true, 'on', '', 1, 1, 100, 100));
        $connection->insert('saved', ['name' => 'a']);
        $other = $this->connect(new SqliteSettings(true, 'on', '', 1, 1, 100, 100));

        // nobody else's transaction is in the way
        $other->beginTransaction();
        $other->insert('saved', ['name' => 'b']);
        self::assertSame(['a'], $this->names($connection));
        $other->commit();

        // and a read that is not finished is in nobody's way
        $result = $connection->executeQuery('SELECT name FROM saved');
        self::assertSame('a', $result->fetchOne());
        $other->insert('saved', ['name' => 'c']);
        $result->free();
        self::assertSame(['a', 'b', 'c'], $this->names($connection));
    }

    public function testNestedTransactionsAreSavepoints(): void
    {
        $connection = $this->connect();

        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'outer']);
        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'inner, undone']);
        $connection->rollBack();
        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'inner, kept']);
        $connection->commit();
        self::assertTrue($this->isInTransaction($connection));
        $connection->commit();
        self::assertFalse($this->isInTransaction($connection));

        self::assertSame(['outer', 'inner, kept'], $this->names($this->connect()));

        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'undone']);
        $connection->rollBack();
        self::assertSame(['outer', 'inner, kept'], $this->names($connection));
        self::assertSame(0, $connection->getTransactionNestingLevel());
    }

    public function testATransactionGoesOnAfterAnErrorThatDoesNotEndIt(): void
    {
        $connection = $this->connect();
        $connection->insert('saved', ['name' => 'a']);
        self::assertSame(1, (int)$connection->lastInsertId());

        $connection->beginTransaction();
        try {
            $connection->insert('saved', ['name' => 'a']);
            self::fail('The name is taken.');
        } catch (UniqueConstraintViolationException $e) {
            $connection->insert('saved', ['name' => 'b']);
        }
        $connection->commit();

        self::assertSame(['a', 'b'], $this->names($connection));
    }

    /**
     * SQLite can end the whole transaction itself. Nothing may be written for good after that, statement by statement.
     */
    public function testNothingIsWrittenAfterSqliteEndedTheTransaction(): void
    {
        $connection = $this->connect();
        $connection->insert('saved', ['name' => 'a']);

        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'b']);
        try {
            $connection->executeStatement("INSERT OR ROLLBACK INTO saved (name) VALUES ('a')");
            self::fail('The name is taken.');
        } catch (UniqueConstraintViolationException $e) {
        }

        foreach (['insert', 'commit'] as $step) {
            try {
                $step === 'insert' ? $connection->insert('saved', ['name' => 'c']) : $connection->commit();
                self::fail($step . ' went through.');
            } catch (DbalDriverException $e) {
                self::assertStringContainsString('must be rolled back', $e->getMessage());
            }
        }

        // for Doctrine the transaction is over once its commit has failed
        self::assertSame(0, $connection->getTransactionNestingLevel());
        self::assertSame(['a'], $this->names($connection));

        $connection->insert('saved', ['name' => 'd']);
        self::assertSame(['a', 'd'], $this->names($connection));
    }

    public function testAStartThatFailsRefusesWritesUntilTheRollback(): void
    {
        // another process, so that waiting makes sense
        $this->connect()->executeStatement('CREATE TABLE counter (id INTEGER PRIMARY KEY, total INT)');
        $this->connect()->executeStatement('ALTER TABLE saved ADD process INT');
        $this->connect()->executeStatement('ALTER TABLE saved ADD number INT');
        $holder = proc_open(
            [PHP_BINARY, __DIR__ . '/_scripts/platform.php', 'hold', $this->path, '0', '0'],
            [],
            $pipes
        );
        self::assertIsResource($holder);
        for ($i = 0; !file_exists($this->path . '.ready-0') && $i < 10000; ++$i) {
            usleep(1000);
        }

        $connection = $this->connect(new SqliteSettings(true, 'auto', '', 1, 1, 100, 100));
        $connection->beginTransaction();
        $start = microtime(true);
        try {
            $connection->fetchOne('SELECT COUNT(*) FROM saved');
            self::fail('The lock was taken.');
        } catch (LockWaitTimeoutException $e) {
            self::assertStringContainsString('database is locked: the transaction could not start within 1 s', $e->getMessage());
            self::assertStringContainsString('nothing was written', $e->getMessage());
        }
        self::assertGreaterThan(0.9, microtime(true) - $start);
        self::assertLessThan(3, microtime(true) - $start);

        // Doctrine's transaction is open until its owner ends it
        self::assertSame(1, $connection->getTransactionNestingLevel());

        proc_terminate($holder, 9);
        proc_close($holder);
        try {
            $connection->insert('saved', ['name' => 'alone']);
            self::fail('A part of the transaction was written.');
        } catch (DbalDriverException $e) {
            self::assertStringContainsString('must be rolled back', $e->getMessage());
            self::assertStringContainsString('could not start within 1 s', $e->getMessage());
        }
        $connection->rollBack();
        self::assertSame(0, $connection->getTransactionNestingLevel());

        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'a']);
        $connection->commit();
        self::assertSame(['a'], $this->names($connection));
    }

    public function testAStartThatFailsWithAWriteRefusesFurtherWrites(): void
    {
        $holder = new PDO('sqlite:' . $this->path);
        $holder->exec('BEGIN IMMEDIATE');

        $connection = new Connection(
            ['path' => $this->path],
            new Driver(new SqliteSettings(true, 'auto', '', 1, 1, 100, 100))
        );
        $connection->beginTransaction();
        try {
            $connection->insert('saved', ['name' => 'first']);
            self::fail('The lock was taken.');
        } catch (LockWaitTimeoutException $e) {
        }

        $holder->exec('COMMIT');
        try {
            $connection->insert('saved', ['name' => 'alone']);
            self::fail('A part of the transaction was written.');
        } catch (DbalDriverException $e) {
        }

        self::assertSame([], $this->names($connection));
        $connection->rollBack();
        $connection->insert('saved', ['name' => 'a']);
        self::assertSame(['a'], $this->names($connection));
    }

    public function testACommitThatFailsGivesTheWriteLockBack(): void
    {
        $settings = new SqliteSettings(true, SqliteSettings::WAL_OFF, '', 1, 1, 100, 100);
        $connection = $this->connect($settings);
        $connection->executeStatement('PRAGMA journal_mode = DELETE');
        $connection->insert('saved', ['name' => 'a']);

        // in the older journal mode an open read holds up the COMMIT
        $reader = new PDO('sqlite:' . $this->path, null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        $reader->exec('BEGIN');
        $this->fetchValue($reader, 'SELECT COUNT(*) FROM saved');

        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'b']);
        try {
            $connection->commit();
            self::fail('The commit went through.');
        } catch (LockWaitTimeoutException $e) {
        }
        self::assertSame(0, $connection->getTransactionNestingLevel());

        $reader->exec('COMMIT');
        $other = $this->connect($settings);
        $other->beginTransaction();
        $other->insert('saved', ['name' => 'c']);
        $other->commit();
        self::assertSame(['a', 'c'], $this->names($connection));
    }

    public function testASecondConnectionOfTheSameProcessIsToldAtOnce(): void
    {
        $first = $this->connect();
        $second = $this->connect();
        $first->beginTransaction();
        $this->names($first);

        $start = microtime(true);
        foreach ([true, false] as $isInTransaction) {
            $this->assertSameProcessIsNamed($second, $isInTransaction);
        }
        self::assertLessThan(1, microtime(true) - $start);
        self::assertSame([], $this->names($second));

        $first->rollBack();
        $second->insert('saved', ['name' => 'second']);
        self::assertSame(['second'], $this->names($first));
    }

    /**
     * An older Exponential in the same process, behind the LegacyBridge, does not queue.
     *
     * @dataProvider provideWalSettings
     */
    public function testOtherCodeOfTheSameProcessIsFoundOnLinux(string $wal): void
    {
        if (!is_readable('/proc/locks')) {
            self::markTestSkipped('Only Linux tells who holds a lock.');
        }

        $connection = $this->connect(new SqliteSettings(true, $wal));
        $connection->insert('saved', ['name' => 'a']);
        $other = new PDO('sqlite:' . $this->path);
        $other->exec('BEGIN IMMEDIATE');

        $start = microtime(true);
        foreach ([true, false] as $isInTransaction) {
            $this->assertSameProcessIsNamed($connection, $isInTransaction);
        }
        self::assertLessThan(1, microtime(true) - $start);

        $other->exec('COMMIT');
        $connection->insert('saved', ['name' => 'b']);
        self::assertSame(['a', 'b'], $this->names($connection));
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function provideWalSettings(): iterable
    {
        yield 'WAL' => [SqliteSettings::WAL_ON];
        yield 'the older journal mode' => [SqliteSettings::WAL_OFF];
    }

    public function testAnUnfinishedReadIsNamedAsTheReason(): void
    {
        $connection = $this->connect();
        $connection->insert('saved', ['name' => 'a']);
        $connection->insert('saved', ['name' => 'b']);
        $result = $connection->executeQuery('SELECT name FROM saved');
        $result->fetchOne();
        $this->connect()->insert('saved', ['name' => 'c']);

        $start = microtime(true);
        $connection->beginTransaction();
        try {
            $connection->fetchOne('SELECT COUNT(*) FROM saved');
            self::fail('The transaction started on old data.');
        } catch (LockWaitTimeoutException $e) {
            self::assertStringContainsString('has not finished reading', $e->getMessage());
        }
        $connection->rollBack();
        self::assertLessThan(1, microtime(true) - $start);

        $result->free();
        $connection->beginTransaction();
        self::assertSame(['a', 'b', 'c'], $this->names($connection));
        $connection->commit();
    }

    public function testTransactionsBegunBySql(): void
    {
        $connection = $this->connect();
        $connection->executeStatement('BEGIN');
        $connection->insert('saved', ['name' => 'a']);
        self::assertTrue($this->isWriteLockTaken());
        $connection->executeStatement('ROLLBACK');
        self::assertSame([], $this->names($connection));

        $connection->executeStatement('BEGIN IMMEDIATE');
        $connection->insert('saved', ['name' => 'b']);
        $connection->executeStatement('COMMIT');
        self::assertFalse($this->isWriteLockTaken());

        $connection->executeStatement('SAVEPOINT one');
        $connection->insert('saved', ['name' => 'undone']);
        $connection->executeStatement('ROLLBACK TO SAVEPOINT one');
        $connection->insert('saved', ['name' => 'b2']);
        self::assertSame(['b'], $this->names($this->connectWithDoctrinesDriver()));
        $connection->executeStatement('RELEASE SAVEPOINT one');
        self::assertFalse($this->isWriteLockTaken());

        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'c']);
        $connection->commit();
        self::assertSame(['b', 'b2', 'c'], $this->names($connection));
    }

    public function testAnExistingDatabaseIsChangedToWalOnALocalDiskOnly(): void
    {
        $mountInfo = dirname($this->path) . '/mountinfo';
        $modes = [];
        foreach (['nfs4' => 'auto', 'ext4' => 'off', 'fuse.x' => 'auto', 'xfs' => 'auto'] as $fileSystem => $wal) {
            file_put_contents($mountInfo, "1 1 0:1 / / rw - $fileSystem x rw\n");
            $driver = new Driver(new SqliteSettings(true, $wal), new LocalDisk($mountInfo));
            $connection = new Connection(['path' => $this->path], $driver);
            $modes[$fileSystem] = $connection->fetchOne('PRAGMA journal_mode');
            $connection->close();
        }

        self::assertSame(['nfs4' => 'delete', 'ext4' => 'delete', 'fuse.x' => 'delete', 'xfs' => 'wal'], $modes);
        self::assertSame('wal', $this->fetchValue(new PDO('sqlite:' . $this->path), 'PRAGMA journal_mode'));
    }

    /**
     * Off by default: an existing database may hold rows that break its own keys.
     *
     * @dataProvider provideForeignKeySettings
     */
    public function testForeignKeysAreCheckedWhenAskedFor(bool $foreignKeys): void
    {
        $this->connect()->executeStatement('CREATE TABLE part (saved_id INT REFERENCES saved (id) ON DELETE CASCADE)');
        $this->connect()->insert('saved', ['id' => 1, 'name' => 'a']);
        $connection = $this->connect(new SqliteSettings(true, SqliteSettings::WAL_ON, foreignKeys: $foreignKeys));

        $connection->insert('part', ['saved_id' => 1]);
        try {
            $connection->insert('part', ['saved_id' => 2]);
            self::assertFalse($foreignKeys, 'The row refers to nothing.');
        } catch (ForeignKeyConstraintViolationException $e) {
            self::assertTrue($foreignKeys);
        }

        $connection->delete('saved', ['id' => 1]);
        self::assertSame($foreignKeys ? 0 : 2, (int)$connection->fetchOne('SELECT COUNT(*) FROM part'));
    }

    /**
     * @return iterable<string, array{bool}>
     */
    public static function provideForeignKeySettings(): iterable
    {
        yield 'off' => [false];
        yield 'on' => [true];
    }

    public function testAnEmptyDatabaseIsLeftAlone(): void
    {
        $path = dirname($this->path) . '/new.db';
        (new Connection(['path' => $path], new Driver(new SqliteSettings(true, 'on'))))->fetchOne('SELECT 1');

        self::assertSame(0, filesize($path));
    }

    public function testAReadOnlyDatabaseCanBeReadInATransaction(): void
    {
        if (function_exists('posix_geteuid') && posix_geteuid() === 0) {
            self::markTestSkipped('For root no file is read-only.');
        }

        $settings = new SqliteSettings(true, SqliteSettings::WAL_OFF);
        $this->connect($settings)->insert('saved', ['name' => 'a']);
        chmod($this->path, 0444);

        $connection = $this->connect($settings);
        $connection->beginTransaction();
        self::assertSame(['a'], $this->names($connection));
        try {
            $connection->insert('saved', ['name' => 'b']);
            self::fail('The file is read-only.');
        } catch (ReadOnlyException $e) {
            $connection->rollBack();
        }
        self::assertSame(['a'], $this->names($connection));
    }

    /**
     * @dataProvider provideLockDirectories
     */
    public function testTheFilesBesideTheDatabaseGetItsRights(string $lockDirectory): void
    {
        $lockDirectory = $lockDirectory !== '' ? dirname($this->path) . $lockDirectory : '';
        chmod($this->path, 0664);
        foreach (glob($this->path . '.writer-*') ?: [] as $file) {
            unlink($file);
        }

        $before = umask(0077);
        try {
            $connection = $this->connect(new SqliteSettings(true, SqliteSettings::WAL_ON, $lockDirectory));
            $connection->beginTransaction();
            $connection->insert('saved', ['name' => 'a']);
            self::assertSame(0077, umask(), 'The umask is as before.');
        } finally {
            umask($before);
        }

        $files = array_merge(
            [$this->path . '-wal', $this->path . '-shm'],
            glob(($lockDirectory !== '' ? $lockDirectory . '/*' : $this->path) . '.writer-*') ?: []
        );
        self::assertCount(4, $files);
        foreach ($files as $file) {
            self::assertSame(0664, fileperms($file) & 0777, $file);
        }
        if ($lockDirectory !== '') {
            self::assertSame(0775, fileperms($lockDirectory) & 0777);
        }
        $connection->rollBack();
    }

    /**
     * A command run by root must not shut out the web server.
     *
     * @group root
     *
     * @dataProvider provideLockDirectories
     */
    public function testWhatRootCreatesBelongsToTheOwnerOfTheDatabase(string $lockDirectory): void
    {
        if (!function_exists('posix_geteuid') || posix_geteuid() !== 0) {
            self::markTestSkipped('Only root can give files away.');
        }

        $user = 65534;
        $lockDirectory = $lockDirectory !== '' ? dirname($this->path) . $lockDirectory : '';
        foreach (glob($this->path . '.writer-*') ?: [] as $file) {
            unlink($file);
        }
        chmod(dirname($this->path), 0755);
        chown(dirname($this->path), $user);
        chown($this->path, $user);
        chgrp($this->path, $user);
        chmod($this->path, 0600);

        $before = umask(0077);
        try {
            $settings = new SqliteSettings(true, SqliteSettings::WAL_ON, $lockDirectory, 1, 1, 100, 100);
            $connection = $this->connect($settings);
            $connection->beginTransaction();
            $connection->insert('saved', ['name' => 'root']);
        } finally {
            umask($before);
        }

        $files = array_merge(
            [$this->path . '-wal', $this->path . '-shm'],
            glob(($lockDirectory !== '' ? $lockDirectory . '/*' : $this->path) . '.writer-*') ?: []
        );
        self::assertCount(4, $files);
        foreach ($files as $file) {
            self::assertSame([$user, $user, 0600], [fileowner($file), filegroup($file), fileperms($file) & 0777], $file);
        }
        if ($lockDirectory !== '') {
            foreach ([$lockDirectory, dirname($lockDirectory)] as $directory) {
                self::assertSame([$user, 0700], [fileowner($directory), fileperms($directory) & 0777], $directory);
            }
        }
        $connection->commit();
        $connection->close();

        $save = function (string $name) use ($settings, $lockDirectory): array {
            $gate = new WriterGate($this->path, $lockDirectory);
            $inQueue = $gate->acquire(microtime(true)) && $gate->isHeld();
            $gate->release();

            $connection = $this->connect($settings);
            $connection->insert('saved', ['name' => $name]);
            $names = $this->names($connection);
            $connection->close();

            return [$inQueue, $names];
        };
        // Root first: the other user may not be allowed to read the classes this needs, nor those of an assertion
        self::assertSame([true, ['root', 'root again']], $save('root again'));

        $changed = posix_seteuid($user);
        try {
            $result = $save('web');
        } finally {
            posix_seteuid(0);
        }
        self::assertTrue($changed);
        self::assertSame([true, ['root', 'root again', 'web']], $result, 'The user saves, and stands in the same queue.');
    }

    public function testLockFilesAreNeverWiderThanTheDatabase(): void
    {
        foreach (glob($this->path . '.writer-*') ?: [] as $file) {
            unlink($file);
        }
        chmod($this->path, 0700);

        $before = umask(0);
        try {
            $gate = new WriterGate($this->path);
            self::assertTrue($gate->acquire(microtime(true)));
        } finally {
            umask($before);
        }

        self::assertTrue($gate->isHeld());
        foreach (['.writer-lock', '.writer-queue'] as $suffix) {
            self::assertSame(0600, fileperms($this->path . $suffix) & 0777);
        }
        $gate->release();
    }

    public function testNothingIsCreatedThroughALink(): void
    {
        $target = dirname($this->path) . '/target';
        unlink($this->path . '.writer-lock');
        symlink($target, $this->path . '.writer-lock');

        $connection = $this->connect();
        $log = $this->collectLog(static function () use ($connection): void {
            $connection->insert('saved', ['name' => 'a']);
            $connection->insert('saved', ['name' => 'b']);
        });

        self::assertFileDoesNotExist($target);
        self::assertSame(['a', 'b'], $this->names($connection), 'The queue is not needed to save.');
        self::assertSame(1, substr_count($log, 'cannot be opened'), 'It is reported once.');
    }

    public function testALockFileOfSomeoneElseIsReportedAndNotChanged(): void
    {
        if (function_exists('posix_geteuid') && posix_geteuid() === 0) {
            self::markTestSkipped('Root can open every file.');
        }

        chmod($this->path . '.writer-lock', 0);
        $log = $this->collectLog(function (): void {
            $this->connect()->insert('saved', ['name' => 'a']);
            $this->connect()->insert('saved', ['name' => 'b']);
        });

        self::assertSame(['a', 'b'], $this->names($this->connect()));
        self::assertSame(1, substr_count($log, 'cannot be opened'), 'It is reported once.');
        clearstatcache();
        self::assertSame(0, fileperms($this->path . '.writer-lock') & 0777);
    }

    private function collectLog(callable $action): string
    {
        $file = dirname($this->path) . '/error.log';
        $before = (string)ini_get('error_log');
        ini_set('error_log', $file);
        try {
            $action();
        } finally {
            ini_set('error_log', $before);
        }

        return (string)@file_get_contents($file);
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function provideLockDirectories(): iterable
    {
        yield 'beside the database' => [''];
        yield 'in a directory of their own' => ['/var/locks'];
    }

    public function testWaitingTimes(): void
    {
        self::assertSame('30000', (string)$this->connect()->fetchOne('PRAGMA busy_timeout'));

        $connection = new Connection(
            ['path' => $this->path, 'driverOptions' => [PDO::ATTR_TIMEOUT => 7]],
            new Driver()
        );
        self::assertSame('7000', (string)$connection->fetchOne('PRAGMA busy_timeout'));
        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'a']);
        $connection->commit();
        self::assertSame('7000', (string)$connection->fetchOne('PRAGMA busy_timeout'));
    }

    public function testAClosedConnectionIsFreed(): void
    {
        $connection = $this->connect();
        $connection->beginTransaction();
        $connection->insert('saved', ['name' => 'a']);
        $connection->close();

        // the lock is free although nobody has rolled back, and nothing was kept
        $other = $this->connect();
        $other->beginTransaction();
        self::assertSame([], $this->names($other));
        $other->commit();
    }

    private function assertSameProcessIsNamed(
        Connection $connection,
        bool $isInTransaction
    ): void {
        if ($isInTransaction) {
            $connection->beginTransaction();
        }
        try {
            $connection->insert('saved', ['name' => 'refused']);
            self::fail('The write lock was free.');
        } catch (LockWaitTimeoutException $e) {
            self::assertStringContainsString('same process', $e->getMessage());
        }
        if ($isInTransaction) {
            $connection->rollBack();
        }
    }

    private function isWriteLockTaken(): bool
    {
        // PDO before PHP 8.4 does not know the transactions it did not begin itself, so SQLite is asked
        $pdo = new PDO('sqlite:' . $this->path, null, null, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_SILENT,
            PDO::ATTR_TIMEOUT => 0,
        ]);

        return $pdo->exec('BEGIN IMMEDIATE') === false;
    }

    /**
     * As a second kernel without this package opens it.
     */
    private function connectWithDoctrinesDriver(): Connection
    {
        return DriverManager::getConnection([
            'driver' => 'pdo_sqlite',
            'path' => $this->path,
            'driverOptions' => [PDO::ATTR_TIMEOUT => 0],
        ]);
    }

    private function connect(?SqliteSettings $settings = null): Connection
    {
        // the runners' disk is a container's overlay on some machines: "auto" is tested on its own
        $connection = new Connection(
            ['path' => $this->path],
            new Driver($settings ?? new SqliteSettings(true, SqliteSettings::WAL_ON))
        );
        $connection->setNestTransactionsWithSavepoints(true);

        return $connection;
    }

    private function isInTransaction(Connection $connection): bool
    {
        // asking the driver's own connection for the PDO object would start the transaction
        return $connection->isTransactionActive();
    }

    /**
     * @return string[]
     */
    private function names(Connection $connection): array
    {
        return $connection->fetchFirstColumn('SELECT name FROM saved ORDER BY id');
    }
}
