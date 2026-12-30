<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\SqlServer;

use Closure;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception\DriverException;
use Ibexa\DoctrineSchema\Database\SqlServer\SqlServerConnection;
use Ibexa\DoctrineSchema\Database\SqlServer\SqlServerDriver;
use Ibexa\Tests\DoctrineSchema\Database\Resilience\TestServer;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\RequiresPhpExtension;
use PHPUnit\Framework\TestCase;
use Throwable;

/**
 * A new connection has nothing of an earlier one, with and without connection pooling. Pooling is a setting of the
 * machine, so the tests run twice; SQLSERVER_POOLING=on or off says which of the two it has to be.
 */
#[CoversClass(SqlServerDriver::class)]
#[CoversClass(SqlServerConnection::class)]
#[RequiresPhpExtension('pcntl')]
#[RequiresPhpExtension('posix')]
final class SqlServerConnectionStartTest extends TestCase
{
    public const string STATE_SQL = <<<'SQL'
        SELECT @@TRANCOUNT AS transactions, @@OPTIONS AS options, @@LOCK_TIMEOUT AS lock_timeout,
            @@LANGUAGE AS language, @@DATEFIRST AS first_day, DB_NAME() AS name_of_database,
            transaction_isolation_level, deadlock_priority, @@TEXTSIZE AS text_size
        FROM sys.dm_exec_sessions WHERE session_id = @@SPID
        SQL;

    /** Names the connection itself; the server gives a session number again as soon as it is free. */
    public const string CONNECTION_SQL = <<<'SQL'
        SELECT CONVERT(CHAR(36), connection_id) FROM sys.dm_exec_connections
        WHERE session_id = @@SPID AND parent_connection_id IS NULL
        SQL;

    public const array LEFT_BEHIND = [
        'SET LANGUAGE German',
        'SET LOCK_TIMEOUT 1234',
        'SET DEADLOCK_PRIORITY LOW',
        'SET TRANSACTION ISOLATION LEVEL SERIALIZABLE',
        'SET QUOTED_IDENTIFIER, ANSI_NULLS, ANSI_PADDING, ANSI_WARNINGS, CONCAT_NULL_YIELDS_NULL OFF',
        'SET ARITHABORT, NUMERIC_ROUNDABORT, CURSOR_CLOSE_ON_COMMIT, XACT_ABORT, NOCOUNT ON',
        'SET TEXTSIZE 10',
        'USE master',
        'SET ROWCOUNT 1',
        'SET IMPLICIT_TRANSACTIONS ON',
    ];

    private TestServer $server;

    /** Has another name than the others, so it never shares a connection with them. */
    private Connection $observer;

    protected function setUp(): void
    {
        $server = TestServer::find();
        if ($server?->kind !== TestServer::SQL_SERVER) {
            self::markTestSkipped('SQLSERVER_DATABASE_URL is not set.');
        }

        $this->server = $server;
        $this->observer = $server->connect([], ['APP' => 'observer']);
        $server->dropTable($this->observer, 'ds_start');
        $this->observer->executeStatement('CREATE TABLE ds_start (id INTEGER NOT NULL PRIMARY KEY)');
    }

    public function testPoolingIsWhatTheRunSays(): void
    {
        $expected = getenv('SQLSERVER_POOLING');
        $first = $this->connect();
        $id = $first->fetchOne(self::CONNECTION_SQL);
        self::assertIsString($id);
        $first->close();
        $isReused = $this->connect()->fetchOne(self::CONNECTION_SQL) === $id;

        self::assertContains($expected, [false, 'on', 'off']);
        self::assertSame($expected === false ? $isReused : $expected === 'on', $isReused);
    }

    /**
     * The driver does not know of this transaction, as after a fatal error.
     */
    public function testAChangeIsSavedAfterSomeoneLeftATransactionOpen(): void
    {
        $first = $this->connect();
        $native = $first->getNativeConnection();
        self::assertIsResource($native);
        self::assertTrue(sqlsrv_begin_transaction($native));
        $first->executeStatement('INSERT INTO ds_start (id) VALUES (1)');
        unset($native);
        $first->close();

        $second = $this->connect();
        $second->executeStatement('INSERT INTO ds_start (id) VALUES (2)');
        self::assertSame([2], $this->getSavedIds());
        $second->close();
        self::assertSame([2], $this->getSavedIds());
    }

    public function testATransactionEndsWithItsConnection(): void
    {
        $connection = $this->connect();
        $connection->beginTransaction();
        $connection->executeStatement('INSERT INTO ds_start (id) VALUES (1)');
        $connection->close();

        self::assertSame([], $this->getSavedIds());
    }

    public function testSettingsOfAnEarlierConnectionAreGone(): void
    {
        $first = $this->connect();
        $before = $first->fetchAssociative(self::STATE_SQL);
        foreach (self::LEFT_BEHIND as $sql) {
            $first->executeStatement($sql);
        }
        self::assertNotSame($before, $first->fetchAssociative(self::STATE_SQL));
        $first->close();

        $second = $this->connect();
        self::assertSame($before, $second->fetchAssociative(self::STATE_SQL));
        self::assertSame(2, $second->executeStatement('INSERT INTO ds_start (id) VALUES (1), (2)'));
        self::assertSame([1, 2], $second->fetchFirstColumn('SELECT id FROM ds_start ORDER BY id'));
        self::assertSame([1, 2], $this->getSavedIds());
    }

    /**
     * The driver sets every connection to what it takes for new; the extension alone says what that is.
     */
    public function testTheStartIsTheOneOfTheServer(): void
    {
        self::assertSame($this->getStateOfTheExtension(), $this->connect()->fetchAssociative(self::STATE_SQL));

        $options = ['Language' => 'French', 'TransactionIsolation' => SQLSRV_TXN_REPEATABLE_READ, 'QuotedId' => false];
        self::assertSame(
            $this->getStateOfTheExtension($options),
            $this->server->connect([], $options)->fetchAssociative(self::STATE_SQL)
        );
    }

    public function testTheNextRequestOfTheSameProcessBeginsClean(): void
    {
        $address = '127.0.0.1:' . random_int(20000, 30000);
        // pdo_odbc reads this name without declaring it, so ini_get() does not know it
        $pooling = get_cfg_var('pdo_odbc.connection_pooling');
        $process = proc_open([
            PHP_BINARY,
            ...(is_string($pooling) ? ['-d', 'pdo_odbc.connection_pooling=' . ($pooling === '' ? 'off' : $pooling)] : []),
            '-S',
            $address,
            __DIR__ . '/_fixtures/requests.php',
        ], [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $pipes);
        self::assertIsResource($process);

        try {
            $first = $this->request($address . '/leave');
            $second = $this->request($address . '/next');
        } finally {
            proc_terminate($process);
            proc_close($process);
        }

        self::assertIsString($first['connection']);
        $isReused = $first['connection'] === $second['connection'];
        $expected = getenv('SQLSERVER_POOLING');
        // one comparison, so a failure shows all of it
        self::assertSame([
            'process' => $first['process'],
            'connection is reused' => $expected === false ? $isReused : $expected === 'on',
            'state' => $this->getStateOfTheExtension(),
            'rows' => 2,
            'saved' => [1, 2],
        ], [
            'process' => $second['process'],
            'connection is reused' => $isReused,
            'state' => $second['state'],
            'rows' => $second['rows'],
            'saved' => $this->getSavedIds(),
        ]);
    }

    /**
     * Microsoft's ODBC driver opens a lost connection again and brings the settings back, but only those.
     */
    public function testSettingsAreAlsoResetAfterTheConnectionWasOpenedAgain(): void
    {
        $first = $this->connect();
        $before = $first->fetchAssociative(self::STATE_SQL);
        $first->executeStatement('SET LANGUAGE German');
        $this->server->cut($first);
        self::assertSame('Deutsch', $first->fetchOne('SELECT @@LANGUAGE'));
        $first->close();

        self::assertSame($before, $this->connect()->fetchAssociative(self::STATE_SQL));
    }

    public function testForkedProcessesHaveConnectionsOfTheirOwn(): void
    {
        $connection = $this->connect();
        $connection->fetchOne('SELECT 1');
        $connection->close();

        $children = [];
        foreach ([1, 2] as $child) {
            $children[] = $this->fork(function () use ($child): string {
                $connection = $this->connect();
                for ($i = 0; $i < 50; ++$i) {
                    $id = $child * 100 + $i;
                    $connection->executeStatement('INSERT INTO ds_start (id) VALUES (?)', [$id]);
                    if ((int)$connection->fetchOne('SELECT id FROM ds_start WHERE id = ?', [$id]) !== $id) {
                        return 'The answer of another process.';
                    }
                }

                return 'done';
            });
        }

        self::assertSame(['done', 'done'], array_map(static fn (Closure $wait): string => $wait(), $children));
        self::assertCount(100, $this->getSavedIds());
    }

    public function testAnOpenConnectionIsRefusedInAForkedProcess(): void
    {
        $connection = $this->connect();
        $connection->beginTransaction();
        $connection->executeStatement('INSERT INTO ds_start (id) VALUES (1)');

        $wait = $this->fork(static function () use ($connection): string {
            try {
                $connection->fetchOne('SELECT 1');
            } catch (DriverException $exception) {
                return $exception->getMessage();
            }

            return 'accepted';
        });

        self::assertStringContainsString('was opened before the process was forked', $wait());
        $connection->commit();
        self::assertSame([1], $this->getSavedIds());
    }

    /**
     * @return array<string, mixed>
     */
    private function request(string $address): array
    {
        for ($i = 0; $i < 50; ++$i) {
            $body = @file_get_contents('http://' . $address, false, stream_context_create(['http' => ['ignore_errors' => true]]));
            if ($body !== false) {
                $answer = json_decode($body, true);
                self::assertIsArray($answer, $body);

                return $answer;
            }
            usleep(100_000);
        }

        self::fail('The server of PHP gives no answer.');
    }

    /**
     * What a new connection has when the driver does nothing.
     *
     * @param array<string, mixed> $options
     *
     * @return array<string, mixed>
     */
    private function getStateOfTheExtension(array $options = []): array
    {
        $params = $this->server->connect()->getParams();
        $connection = sqlsrv_connect(($params['host'] ?? '') . ',' . ($params['port'] ?? 1433), $options + [
            'APP' => 'extension ' . bin2hex(random_bytes(8)),
            'Database' => $params['dbname'] ?? '',
            'UID' => $params['user'] ?? '',
            'PWD' => $params['password'] ?? '',
            'CharacterSet' => 'UTF-8',
            'MultipleActiveResultSets' => false,
            'TrustServerCertificate' => true,
        ]);
        self::assertIsResource($connection);
        $statement = sqlsrv_query($connection, self::STATE_SQL);
        self::assertIsResource($statement);
        $row = sqlsrv_fetch_array($statement, SQLSRV_FETCH_ASSOC);
        self::assertIsArray($row);

        return $row;
    }

    private function connect(): Connection
    {
        return $this->server->connect();
    }

    /**
     * @return list<int>
     */
    private function getSavedIds(): array
    {
        // a row that is not saved yet is locked, and this fails instead of waiting for it or leaving it out
        $this->observer->executeStatement('SET LOCK_TIMEOUT 2000');

        return array_map(intval(...), $this->observer->fetchFirstColumn(
            'SELECT id FROM ds_start WITH (READCOMMITTEDLOCK) ORDER BY id'
        ));
    }

    /**
     * @param Closure(): string $run
     *
     * @return Closure(): string waits for the end of the process and gives back what it said
     */
    private function fork(Closure $run): Closure
    {
        $pair = stream_socket_pair(STREAM_PF_UNIX, STREAM_SOCK_STREAM, 0);
        self::assertIsArray($pair);
        $pid = pcntl_fork();
        self::assertNotSame(-1, $pid);
        if ($pid === 0) {
            try {
                $answer = $run();
            } catch (Throwable $exception) {
                $answer = $exception::class . ': ' . $exception->getMessage();
            }
            fwrite($pair[1], $answer);
            // without the end of a PHP script, which would close what belongs to the parent
            posix_kill((int)getmypid(), SIGKILL);
        }

        fclose($pair[1]);

        return static function () use ($pair, $pid): string {
            $answer = (string)stream_get_contents($pair[0]);
            pcntl_waitpid($pid, $status);

            return $answer;
        };
    }
}
