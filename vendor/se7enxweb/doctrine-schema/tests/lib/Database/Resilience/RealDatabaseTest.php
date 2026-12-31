<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Resilience;

use Closure;
use Doctrine\DBAL\Configuration;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Driver\Middleware;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Exception\DeadlockException;
use Doctrine\DBAL\Exception\DriverException;
use Doctrine\DBAL\Exception\LockWaitTimeoutException;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\DBAL\Logging\Middleware as LoggingMiddleware;
use Doctrine\DBAL\ParameterType;
use Doctrine\DBAL\Platforms\SqlitePlatform;
use Ibexa\DoctrineSchema\Database\Resilience\ResilienceMiddleware;
use Ibexa\DoctrineSchema\Database\Resilience\ResilienceOptions;
use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSettings;
use Ibexa\DoctrineSchema\Driver\Sqlite\Driver;
use Ibexa\Tests\DoctrineSchema\Driver\Sqlite\TemporaryDirectoryTrait;
use PDO;
use PHPUnit\Framework\TestCase;
use Psr\Log\AbstractLogger;
use Stringable;

/**
 * The errors come from the database itself, not from a test double.
 *
 * The server is the one of MYSQL_DATABASE_URL, POSTGRES_DATABASE_URL, ORACLE_DATABASE_URL or SQLSERVER_DATABASE_URL.
 * Oracle needs ORACLE_ADMIN_URL too, for a user who may end sessions.
 *
 * @covers \Ibexa\DoctrineSchema\Database\Resilience\ResilientConnection
 * @covers \Ibexa\DoctrineSchema\Database\Resilience\ResilienceMiddleware
 *
 * @group resilience
 */
final class RealDatabaseTest extends TestCase
{
    use TemporaryDirectoryTrait;

    /** @var list<string> */
    private array $messages = [];

    private ?TestServer $server = null;

    public function testReadGoesOnAfterTheServerCutTheConnection(): void
    {
        $connection = $this->connectToServer($this->switchedOn());
        $before = $this->getServer()->cut($connection);

        self::assertNotSame($before, $this->getServer()->getSessionId($connection));
        self::assertCount(1, $this->messages);
    }

    public function testStatementWithValuesGoesOnAfterTheServerCutTheConnection(): void
    {
        $connection = $this->connectToServer($this->switchedOn());
        $this->createTable($connection);
        $statement = $connection->prepare('SELECT total FROM resilience WHERE id = ?');
        $statement->bindValue(1, 7);
        $this->getServer()->cut($connection);

        self::assertSame(0, (int)$statement->executeQuery()->fetchOne());
        self::assertCount(1, $this->messages);
    }

    public function testVariableChangedSinceTheLastRunCountsAfterTheServerCutTheConnection(): void
    {
        $connection = $this->connectToServer($this->switchedOn());
        $this->createTable($connection);
        $connection->executeStatement('UPDATE resilience SET total = id');
        $statement = $connection->prepare('SELECT total FROM resilience WHERE id = ?');
        $id = 7;
        $statement->bindParam(1, $id, ParameterType::INTEGER);
        self::assertSame(7, (int)$statement->executeQuery()->fetchOne());

        $id = 9;
        $this->getServer()->cut($connection);
        self::assertSame(9, (int)$statement->executeQuery()->fetchOne());
        self::assertCount(1, $this->messages);

        // the statement of the new connection reads the variable too
        $id = 11;
        self::assertSame(11, (int)$statement->executeQuery()->fetchOne());
        self::assertCount(1, $this->messages);
    }

    public function testWriteIsReportedAndNotSentAgainAfterTheServerCutTheConnection(): void
    {
        $connection = $this->connectToServer($this->switchedOn());
        $this->createTable($connection);
        $this->getServer()->cut($connection);

        try {
            $connection->executeStatement('UPDATE resilience SET total = total + 1 WHERE id = 1');
            self::fail('Whether the write arrived is not known, so the caller has to hear of it.');
        } catch (DriverException) {
            self::assertSame([], $this->messages);
        }

        self::assertSame(0, $this->getTotal(1));
    }

    public function testNothingInsideATransactionIsSentAgainAfterTheServerCutTheConnection(): void
    {
        foreach (['SELECT total FROM resilience WHERE id = 1', 'UPDATE resilience SET total = 5 WHERE id = 1'] as $sql) {
            $connection = $this->connectToServer($this->switchedOn());
            $this->createTable($connection);
            $connection->beginTransaction();
            $connection->executeStatement('UPDATE resilience SET total = total + 1 WHERE id = 1');
            $this->getServer()->cut($connection);

            try {
                $connection->executeQuery($sql);
                self::fail('The first write of the transaction is gone, so the caller has to hear of it.');
            } catch (DriverException) {
                self::assertSame([], $this->messages);
            }

            self::assertSame(0, $this->getTotal(1));
        }
    }

    public function testLostConnectionIsReportedAsBeforeWhenSwitchedOff(): void
    {
        $connection = $this->connectToServer(new ResilienceOptions());
        $this->getServer()->cut($connection);

        $this->expectException(DriverException::class);
        $this->getServer()->getSessionId($connection);
    }

    public function testStatementOfADeadlockGoesThroughExactlyOnce(): void
    {
        $connection = $this->connectToServer($this->switchedOn());
        $this->createTable($connection);

        $this->runIntoDeadlock($connection);

        self::assertNotSame([], $this->messages, 'There was no deadlock.');
        // 10 of the rival and 1 of this statement
        self::assertSame([11, 11], [$this->getTotal(1), $this->getTotal(2)]);
    }

    /**
     * @testWith ["UPDATE resilience SET total = total + ? WHERE id IN (?, ?)", [3, 1, 2]]
     *           ["UPDATE resilience SET total = total + :more WHERE id IN (:one, :two)", {"more": 3, "one": 1, "two": 2}]
     *
     * @param array<int|string, int> $values
     */
    public function testValuesGivenWithTheRunAreSentAgainAfterADeadlock(
        string $sql,
        array $values
    ): void {
        $connection = $this->connectToServer($this->switchedOn());
        $this->createTable($connection);
        $statement = $connection->prepare($sql);

        $this->runIntoDeadlock($connection, static fn (): int => $statement->executeStatement($values));

        self::assertNotSame([], $this->messages, 'There was no deadlock.');
        self::assertSame([13, 13], [$this->getTotal(1), $this->getTotal(2)]);
    }

    public function testSeveralStatementsAreNotSentAgainAfterADeadlockInTheSecond(): void
    {
        $kind = $this->getServer()->kind;
        $connection = $this->connectToServer($this->switchedOn());
        $this->createTable($connection);
        $connection->executeStatement('INSERT INTO resilience (id, total) VALUES (0, 0)');

        try {
            $sql = 'UPDATE resilience SET total = total + 1 WHERE id = 0;'
                . ' UPDATE resilience SET total = total + 1 WHERE id IN (1, 2)';
            $this->runIntoDeadlock($connection, $kind === TestServer::ORACLE ? 'BEGIN ' . $sql . '; END;' : $sql);
            self::fail('The deadlock has to reach the caller.');
        } catch (DeadlockException) {
            self::assertSame([], $this->messages);
        }

        // MySQL and SQL Server have saved the first statement on its own, PostgreSQL and Oracle take back both
        self::assertSame(
            [in_array($kind, [TestServer::MYSQL, TestServer::SQL_SERVER], true) ? 1 : 0, 10, 10],
            [$this->getTotal(0), $this->getTotal(1), $this->getTotal(2)]
        );
    }

    public function testNothingIsSentAgainInATransactionOpenedByAStatement(): void
    {
        $ways = [
            static fn (Connection $connection, string $sql): mixed => $connection->executeStatement($sql),
            static fn (Connection $connection, string $sql): mixed => $connection->executeQuery($sql),
            static fn (Connection $connection, string $sql): mixed => $connection->prepare($sql)->executeStatement(),
        ];
        $openings = match ($this->getServer()->kind) {
            TestServer::MYSQL => ['/* opened by hand */ BEGIN', 'START TRANSACTION', 'SET autocommit = 0'],
            TestServer::SQL_SERVER => ['/* opened by hand */ BEGIN TRANSACTION', 'BEGIN TRAN', 'SET IMPLICIT_TRANSACTIONS ON'],
            // no statement opens one that outlives it
            TestServer::ORACLE => [],
            default => ['/* opened by hand */ BEGIN', 'START TRANSACTION'],
        };
        if ($openings === []) {
            $this->assertStatementsAreSavedOneByOne('SET TRANSACTION READ WRITE');
        }

        foreach ($openings as $sql) {
            foreach ($ways as $send) {
                $this->messages = [];
                $connection = $this->connectToServer($this->switchedOn());
                $this->createTable($connection);
                $send($connection, $sql);
                $connection->executeStatement('UPDATE resilience SET total = total + 1 WHERE id = 1');
                $this->getServer()->cut($connection);

                try {
                    $connection->fetchOne('SELECT total FROM resilience WHERE id = 1');
                    self::fail('The first write of the transaction is gone, so the caller has to hear of it: ' . $sql);
                } catch (DriverException) {
                    self::assertSame([], $this->messages);
                }

                self::assertSame(0, $this->getTotal(1));
            }
        }
    }

    /**
     * What the caller hears of an error, it can also see: nobody waits for a statement that is over.
     */
    public function testFailedStatementHoldsNoLocks(): void
    {
        $connection = $this->connectToServer(new ResilienceOptions());
        $this->createTable($connection);

        try {
            // changes the rows 2 to 100, and stops at the second one that gets the id 500
            $connection->executeStatement('UPDATE resilience SET total = 1, id = CASE WHEN id > 1 THEN 500 ELSE id END');
            self::fail('The id is there twice.');
        } catch (UniqueConstraintViolationException) {
            $process = $this->startScript('writer.php');
            self::assertSame(0, $this->waitFor($process), 'Another connection still waits for the rows.');
        }

        self::assertSame([7, 7], [$this->getTotal(1), $this->getTotal(2)]);
    }

    public function testDeadlockIsReportedAsBeforeWhenSwitchedOff(): void
    {
        $connection = $this->connectToServer(new ResilienceOptions());
        $this->createTable($connection);

        try {
            $this->runIntoDeadlock($connection);
            self::fail('The deadlock has to reach the caller.');
        } catch (DeadlockException) {
            self::assertSame([], $this->messages);
        }

        self::assertSame([10, 10], [$this->getTotal(1), $this->getTotal(2)]);
    }

    public function testSwitchedOffTheServerGetsTheSameStatements(): void
    {
        $this->assertSameStatements(
            fn (array $middlewares): Connection => $this->getServer()->connect($middlewares)
        );
    }

    public function testSwitchedOffSqliteGetsTheSameStatements(): void
    {
        $path = $this->createTemporaryDirectory() . '/data.db';
        $this->assertSameStatements(static function (array $middlewares) use ($path): Connection {
            $configuration = new Configuration();
            $configuration->setMiddlewares($middlewares);

            return DriverManager::getConnection(['driver' => 'pdo_sqlite', 'path' => $path], $configuration);
        });
    }

    public function testBusySqliteIsReportedAtOnce(): void
    {
        $path = $this->createTemporaryDirectory() . '/data.db';
        $connection = new Connection(
            ['driver' => 'pdo_sqlite', 'path' => $path],
            $this->createMiddleware($this->switchedOn())->wrap(new Driver(new SqliteSettings(true, 'on', '', 1, 1, 100, 100)))
        );
        $connection->executeStatement('CREATE TABLE saved (id INTEGER PRIMARY KEY)');

        $holder = new PDO('sqlite:' . $path);
        $holder->exec('BEGIN IMMEDIATE');
        try {
            $connection->insert('saved', ['id' => 1]);
            self::fail('The write lock was free.');
        } catch (LockWaitTimeoutException) {
            self::assertSame([], $this->messages, 'The driver has waited already, so nothing is sent again.');
        }

        $holder->exec('ROLLBACK');
        $connection->insert('saved', ['id' => 1]);
        self::assertSame(1, (int)$connection->fetchOne('SELECT COUNT(*) FROM saved'));
    }

    private function assertStatementsAreSavedOneByOne(string $opening): void
    {
        $connection = $this->connectToServer($this->switchedOn());
        $this->createTable($connection);
        $connection->executeStatement($opening);
        $connection->executeStatement('UPDATE resilience SET total = total + 1 WHERE id = 1');
        $this->getServer()->cut($connection);

        self::assertSame(1, $this->getTotal(1));
        self::assertSame(1, (int)$connection->fetchOne('SELECT total FROM resilience WHERE id = 1'));
        self::assertCount(1, $this->messages);
    }

    /**
     * @param Closure(list<Middleware>): Connection $connect
     */
    private function assertSameStatements(Closure $connect): void
    {
        $without = $this->recordStatements($connect, false);
        $with = $this->recordStatements($connect, true);

        self::assertGreaterThan(8, count($without));
        self::assertSame($without, $with);
    }

    /**
     * What reaches the driver, with or without the middleware above it. The idle check would come before every
     * statement if it were on.
     *
     * @param Closure(list<Middleware>): Connection $connect
     *
     * @return list<string>
     */
    private function recordStatements(
        Closure $connect,
        bool $isMiddlewareUsed
    ): array {
        $this->messages = [];
        $recorder = new LoggingMiddleware($this->createLogger(
            static fn (string $message, array $context): string => $message . ' ' . ($context['sql'] ?? '')
        ));
        $connection = $connect(
            $isMiddlewareUsed ? [$recorder, $this->createMiddleware(new ResilienceOptions(idleCheckAfter: 0.0))] : [$recorder]
        );

        $this->createTable($connection);
        $connection->fetchAllAssociative('SELECT id, total FROM resilience WHERE id < ?', [3]);
        $connection->beginTransaction();
        $connection->update('resilience', ['total' => 4], ['id' => 3]);
        $connection->rollBack();
        $connection->beginTransaction();
        $connection->delete('resilience', ['id' => 4]);
        $connection->commit();
        try {
            $connection->executeQuery('SELECT missing FROM resilience');
            self::fail('The column does not exist.');
        } catch (DriverException) {
            $connection->fetchOne('SELECT COUNT(*) FROM resilience');
        }
        $connection->close();

        return $this->messages;
    }

    private function createTable(Connection $connection): void
    {
        if ($connection->getDatabasePlatform() instanceof SqlitePlatform) {
            $connection->executeStatement('DROP TABLE IF EXISTS resilience');
        } else {
            $this->getServer()->dropTable($connection, 'resilience');
        }
        $connection->executeStatement('CREATE TABLE resilience (id INTEGER NOT NULL PRIMARY KEY, total INTEGER NOT NULL)');
        $connection->executeStatement(
            'INSERT INTO resilience (id, total) VALUES '
            . implode(', ', array_map(static fn (int $id): string => sprintf('(%d, 0)', $id), range(1, 100)))
        );
    }

    /**
     * The total as another connection sees it, so only what is really saved.
     */
    private function getTotal(int $id): int
    {
        return (int)$this->getServer()->connect()
            ->fetchOne('SELECT total FROM resilience WHERE id = ?', [$id]);
    }

    private function runIntoDeadlock(
        Connection $connection,
        string|Closure $update = 'UPDATE resilience SET total = total + 1 WHERE id IN (1, 2)'
    ): void {
        $process = $this->startScript('rival.php');
        $exitCode = -1;
        try {
            self::assertSame("ready\n", fgets($process['output']), (string)file_get_contents($process['errors']));
            // takes row 1, then waits for row 2
            is_string($update) ? $connection->executeStatement($update) : $update();
        } finally {
            $exitCode = $this->waitFor($process);
        }

        self::assertSame(0, $exitCode, (string)file_get_contents($process['errors']));
    }

    /**
     * @return array{process: resource, output: resource, errors: string}
     */
    private function startScript(string $name): array
    {
        $this->getServer();
        $errors = $this->createTemporaryDirectory() . '/errors';
        $process = proc_open([PHP_BINARY, __DIR__ . '/_scripts/' . $name], [1 => ['pipe', 'w'], 2 => ['file', $errors, 'w']], $pipes);
        self::assertIsResource($process);

        return ['process' => $process, 'output' => $pipes[1], 'errors' => $errors];
    }

    /**
     * @param array{process: resource, output: resource, errors: string} $process
     */
    private function waitFor(array $process): int
    {
        $end = microtime(true) + 30;
        while (($status = proc_get_status($process['process']))['running'] && microtime(true) < $end) {
            usleep(20_000);
        }
        if ($status['running']) {
            // it waits for a lock nobody gives back
            proc_terminate($process['process'], 9);
            file_put_contents($process['errors'], 'It was still waiting after 30 seconds.', FILE_APPEND);
        }
        fclose($process['output']);
        proc_close($process['process']);

        return $status['running'] ? -1 : $status['exitcode'];
    }

    private function connectToServer(ResilienceOptions $options): Connection
    {
        $server = $this->getServer();

        return $server->connect(
            [$this->createMiddleware($options)],
            // Microsoft's driver opens a lost connection again by itself; what it does is in SqlServerLostConnectionTest
            $server->kind === TestServer::SQL_SERVER ? ['ConnectRetryCount' => 0] : []
        );
    }

    private function getServer(): TestServer
    {
        return $this->server ??= TestServer::find()
            ?? self::markTestSkipped('No address of a MySQL, PostgreSQL, Oracle or SQL Server is set.');
    }

    private function switchedOn(): ResilienceOptions
    {
        return new ResilienceOptions(true, 3, 50);
    }

    private function createMiddleware(ResilienceOptions $options): ResilienceMiddleware
    {
        return new ResilienceMiddleware($options, $this->createLogger(static fn (string $message): string => $message));
    }

    /**
     * @param Closure(string, array<mixed>): string $format
     */
    private function createLogger(Closure $format): AbstractLogger
    {
        $write = function (
            string $message,
            array $context
        ) use ($format): void {
            $this->messages[] = $format($message, $context);
        };

        return new class($write) extends AbstractLogger {
            /**
             * @param Closure(string, array<mixed>): void $write
             */
            public function __construct(
                private readonly Closure $write
            ) {}

            public function log(
                $level,
                string|Stringable $message,
                array $context = []
            ): void {
                ($this->write)((string)$message, $context);
            }
        };
    }
}
