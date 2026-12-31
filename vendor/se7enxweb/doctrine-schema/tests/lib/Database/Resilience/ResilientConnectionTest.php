<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Resilience;

use Closure;
use Doctrine\DBAL\Driver;
use Doctrine\DBAL\Driver\AbstractException;
use Doctrine\DBAL\Driver\API\MySQL\ExceptionConverter;
use Doctrine\DBAL\Driver\Connection;
use Doctrine\DBAL\Driver\Exception;
use Doctrine\DBAL\Driver\Middleware\AbstractConnectionMiddleware;
use Doctrine\DBAL\Driver\Result;
use Doctrine\DBAL\Driver\Statement;
use Doctrine\DBAL\ParameterType;
use Ibexa\Bundle\DoctrineSchema\DependencyInjection\DoctrineSchemaExtension;
use Ibexa\DoctrineSchema\Database\Resilience\ResilienceMiddleware;
use Ibexa\DoctrineSchema\Database\Resilience\ResilienceOptions;
use PDO;
use PHPUnit\Framework\TestCase;
use Psr\Log\AbstractLogger;
use stdClass;
use Stringable;
use Symfony\Component\DependencyInjection\ContainerBuilder;

/**
 * @covers \Ibexa\DoctrineSchema\Database\Resilience\ResilienceMiddleware
 * @covers \Ibexa\DoctrineSchema\Database\Resilience\ResilientDriver
 * @covers \Ibexa\DoctrineSchema\Database\Resilience\ResilientConnection
 * @covers \Ibexa\DoctrineSchema\Database\Resilience\ResilientStatement
 */
final class ResilientConnectionTest extends TestCase
{
    private const int DEADLOCK = 1213;
    private const int GONE_AWAY = 2006;
    private const int DUPLICATE = 1062;

    private int $connections = 0;

    /** @var list<array{int|string, mixed, int}> parameter, value and type */
    private array $boundValues = [];

    public function testReadIsSentAgainOnNewConnection(): void
    {
        $lost = $this->createConnection([self::GONE_AWAY]);
        $new = $this->createConnection([null]);

        $this->connect([$lost, $new])->query('SELECT id FROM t');

        self::assertSame(2, $this->connections);
    }

    public function testConnectionIsOpenedAgainOnlyOnce(): void
    {
        $connection = $this->connect([
            $this->createConnection([self::GONE_AWAY]),
            $this->createConnection([self::GONE_AWAY]),
        ]);

        $this->expectExceptionCode(self::GONE_AWAY);
        $connection->query('SELECT id FROM t');
    }

    public function testWriteIsNotSentTwiceWhenConnectionIsLost(): void
    {
        $connection = $this->connect([$this->createConnection([self::GONE_AWAY])]);

        $this->expectExceptionCode(self::GONE_AWAY);
        $connection->exec('INSERT INTO t (id) VALUES (1)');
    }

    public function testLockingReadIsNotSentTwiceWhenConnectionIsLost(): void
    {
        $connection = $this->connect([$this->createConnection([self::GONE_AWAY])]);

        $this->expectExceptionCode(self::GONE_AWAY);
        $connection->query('SELECT id FROM t FOR UPDATE');
    }

    public function testIdleConnectionIsCheckedBeforeWrite(): void
    {
        $lost = $this->createConnection([self::GONE_AWAY]);
        $new = $this->createConnection([null]);

        $connection = $this->connect([$lost, $new], new ResilienceOptions(reconnect: true, idleCheckAfter: 0.0));
        $connection->exec('INSERT INTO t (id) VALUES (1)');

        self::assertSame(2, $this->connections);
    }

    public function testStatementMovesToNewConnectionWithItsValues(): void
    {
        $result = $this->createStub(Result::class);

        $oldStatement = $this->createMock(Statement::class);
        $oldStatement->expects(self::once())->method('execute')->willThrowException($this->createError(self::GONE_AWAY));
        $old = $this->createMock(AbstractConnectionMiddleware::class);
        $old->method('prepare')->willReturn($oldStatement);

        $newStatement = $this->createMock(Statement::class);
        $newStatement->expects(self::once())->method('bindValue')->with('id', 14, ParameterType::INTEGER);
        $newStatement->expects(self::once())->method('execute')->willReturn($result);
        $new = $this->createMock(AbstractConnectionMiddleware::class);
        $new->method('prepare')->willReturn($newStatement);

        $statement = $this->connect([$old, $new])->prepare('SELECT id FROM t WHERE id = :id');
        $statement->bindValue('id', 14, ParameterType::INTEGER);

        self::assertSame($result, $statement->execute());
    }

    public function testVariablesAndValuesOfTheExecutionReachTheStatement(): void
    {
        $inner = $this->createMock(Statement::class);
        $inner->method('bindValue')->willReturnCallback(function (
            int|string $param,
            mixed $value,
            int $type
        ): bool {
            $this->boundValues[] = [$param, $value, $type];

            return true;
        });
        $connection = $this->createStub(AbstractConnectionMiddleware::class);
        $connection->method('prepare')->willReturn($inner);
        $resilient = $this->connect([$connection]);

        $id = 1;
        $statement = $resilient->prepare('SELECT id FROM t WHERE id = :id');
        $statement->bindParam('id', $id, ParameterType::INTEGER);
        self::assertSame([], $this->takeBoundValues(), 'The variable is read when the statement runs');
        $id = 2;
        $statement->execute();
        $id = 3;
        $statement->execute();
        $statement->bindValue('id', 4, ParameterType::INTEGER);
        $statement->execute();
        self::assertSame([['id', 2, 1], ['id', 3, 1], ['id', 4, 1]], $this->takeBoundValues());

        $resilient->prepare('SELECT id FROM t WHERE a = ? AND b = ?')->execute(['x', 'y']);
        self::assertSame([[1, 'x', 2], [2, 'y', 2]], $this->takeBoundValues());
    }

    /**
     * @phpstan-impure
     *
     * @return list<array{int|string, mixed, int}> the values bound since the last call
     */
    private function takeBoundValues(): array
    {
        $values = $this->boundValues;
        $this->boundValues = [];

        return $values;
    }

    public function testStatementIsSentAgainAfterDeadlock(): void
    {
        $connection = $this->connect([$this->createConnection([self::DEADLOCK, self::DEADLOCK, null])]);

        self::assertSame(1, $connection->exec('UPDATE t SET a = 1'));
        self::assertSame(1, $this->connections);
    }

    public function testDeadlockIsReportedWhenTriesAreUsedUp(): void
    {
        $connection = $this->connect([$this->createConnection(array_fill(0, 4, self::DEADLOCK))]);

        $this->expectExceptionCode(self::DEADLOCK);
        $connection->exec('UPDATE t SET a = 1');
    }

    public function testNothingIsRepeatedInsideTransaction(): void
    {
        foreach ([self::DEADLOCK, self::GONE_AWAY] as $code) {
            $connection = $this->connect([$this->createConnection([$code])]);
            $connection->beginTransaction();

            try {
                $connection->query('SELECT id FROM t');
                self::fail('The error has to reach the caller.');
            } catch (Exception $exception) {
                self::assertSame($code, $exception->getCode());
            }
        }
    }

    public function testStatementIsRepeatedAgainAfterTransaction(): void
    {
        $connection = $this->connect([$this->createConnection([self::DEADLOCK, null])]);
        $connection->beginTransaction();
        $connection->rollBack();

        self::assertSame(1, $connection->exec('UPDATE t SET a = 1'));
    }

    public function testOtherErrorsAreNotRepeated(): void
    {
        $connection = $this->connect([$this->createConnection([self::DUPLICATE])]);

        $this->expectExceptionCode(self::DUPLICATE);
        $connection->exec('INSERT INTO t (id) VALUES (1)');
    }

    public function testSlowStatementIsLoggedWithoutValues(): void
    {
        $logger = $this->createLogger();

        $statement = $this->createStub(Statement::class);
        $statement->method('execute')->willReturnCallback(function (): Result {
            usleep(5000);

            return $this->createStub(Result::class);
        });
        $inner = $this->createStub(AbstractConnectionMiddleware::class);
        $inner->method('prepare')->willReturn($statement);

        $connection = $this->connect([$inner], new ResilienceOptions(slowQueryThreshold: 3), $logger);
        $slow = $connection->prepare('SELECT id FROM t WHERE email = ?');
        $slow->bindValue(1, 'somebody@example.com', ParameterType::STRING);
        $slow->execute();

        self::assertCount(1, $logger->contexts);
        self::assertSame('SELECT id FROM t WHERE email = ?', $logger->contexts[0]['sql']);
        self::assertStringNotContainsString('somebody', (string)json_encode($logger->contexts));
    }

    /**
     * @return iterable<string, array{Closure(Connection, string): mixed}>
     */
    public static function provideWaysToSend(): iterable
    {
        yield 'exec' => [static fn (Connection $connection, string $sql): mixed => $connection->exec($sql)];
        yield 'query' => [static fn (Connection $connection, string $sql): mixed => $connection->query($sql)];
        yield 'prepare' => [static fn (Connection $connection, string $sql): mixed => $connection->prepare($sql)->execute()];
    }

    /**
     * @param Closure(Connection, string): mixed $send
     *
     * @dataProvider provideWaysToSend
     */
    public function testNothingIsRepeatedInATransactionOpenedByAStatement(Closure $send): void
    {
        foreach (['BEGIN', "/* a */ -- b\n START TRANSACTION", 'SET autocommit=0', 'SET IMPLICIT_TRANSACTIONS ON'] as $sql) {
            foreach ([self::DEADLOCK, self::GONE_AWAY] as $code) {
                $connection = $this->connect([$this->createConnection([null, $code])]);
                $send($connection, $sql);

                try {
                    $send($connection, 'SELECT id FROM t');
                    self::fail('The error has to reach the caller after ' . $sql);
                } catch (Exception $exception) {
                    self::assertSame($code, $exception->getCode());
                }
            }
        }
    }

    /**
     * @param Closure(Connection, string): mixed $send
     *
     * @dataProvider provideWaysToSend
     */
    public function testStatementIsRepeatedAgainAfterATransactionEndedByAStatement(Closure $send): void
    {
        foreach (
            [['BEGIN', 'COMMIT'], ['BEGIN', '/* a */ ROLLBACK'], ['SET autocommit = 0', 'SET autocommit = 1']] as [$begin, $end]
        ) {
            $connection = $this->connect([$this->createConnection([null, null, self::DEADLOCK, null])]);
            $send($connection, $begin);
            $send($connection, $end);
            $send($connection, 'UPDATE t SET a = 1');

            self::assertSame(1, $this->connections);
        }
    }

    public function testNothingIsRepeatedInATransactionOnlyTheConnectionKnowsOf(): void
    {
        $pdo = new PDO('sqlite::memory:');
        $pdo->beginTransaction();
        $connection = $this->connect([$this->createConnection([self::DEADLOCK], $pdo)]);

        $this->expectExceptionCode(self::DEADLOCK);
        $connection->exec('UPDATE t SET a = 1');
    }

    public function testSeveralStatementsAreNotRepeated(): void
    {
        foreach ([self::DEADLOCK, self::GONE_AWAY] as $code) {
            foreach (['SELECT 1; UPDATE t SET a = 1', 'UPDATE t SET a = 1; UPDATE t SET b = 1'] as $sql) {
                $connection = $this->connect([$this->createConnection([$code])]);
                try {
                    $connection->exec($sql);
                    self::fail('The error has to reach the caller.');
                } catch (Exception $exception) {
                    self::assertSame($code, $exception->getCode());
                }
            }
        }
    }

    public function testDeadlockIsLoggedWithoutTheValuesInTheText(): void
    {
        $logger = $this->createLogger();
        $connection = $this->connect(
            [$this->createConnection([self::DEADLOCK, null])],
            new ResilienceOptions(deadlockRetries: 1, deadlockRetryWait: 0),
            $logger
        );
        $connection->exec("UPDATE t SET email = 'somebody@example.com' WHERE id = 4711");

        self::assertSame(['UPDATE t SET email = ? WHERE id = ?'], array_column($logger->contexts, 'sql'));
    }

    public function testSlowStatementIsLoggedWithoutTheValuesInTheText(): void
    {
        $logger = $this->createLogger();
        $inner = $this->createStub(AbstractConnectionMiddleware::class);
        $inner->method('exec')->willReturnCallback(static function (): int {
            usleep(5000);

            return 1;
        });
        $this->connect([$inner], new ResilienceOptions(slowQueryThreshold: 3), $logger)
            ->exec("DELETE FROM t WHERE email = 'somebody@example.com'");

        self::assertSame(['DELETE FROM t WHERE email = ?'], array_column($logger->contexts, 'sql'));
    }

    public function testSwitchedOffTheDriverStaysAsItIs(): void
    {
        $driver = $this->createStub(Driver::class);

        self::assertSame($driver, (new ResilienceMiddleware())->wrap($driver));
        self::assertSame($driver, (new ResilienceMiddleware(new ResilienceOptions(idleCheckAfter: 0.0)))->wrap($driver));
    }

    public function testNothingIsRepeatedWhenOnlySlowStatementsAreLogged(): void
    {
        foreach ([self::DEADLOCK, self::GONE_AWAY] as $code) {
            // the connection has one answer only: a check before the statement or a second try would fail
            $connection = $this->connect(
                [$this->createConnection([$code])],
                new ResilienceOptions(slowQueryThreshold: 10_000, idleCheckAfter: 0.0)
            );

            try {
                $connection->query('SELECT id FROM t');
                self::fail('The error has to reach the caller.');
            } catch (Exception $exception) {
                self::assertSame($code, $exception->getCode());
            }
        }
    }

    public function testBundleSwitchesEverythingOffByDefault(): void
    {
        $container = new ContainerBuilder();
        (new DoctrineSchemaExtension())->load([], $container);

        self::assertFalse($container->getParameter('ibexa.database.connection.reconnect'));
        self::assertSame(0, $container->getParameter('ibexa.database.connection.deadlock_retries'));
        self::assertSame(0, $container->getParameter('ibexa.database.connection.slow_query_threshold'));
    }

    /**
     * @param list<Connection> $connections
     */
    private function connect(
        array $connections,
        ResilienceOptions $options = new ResilienceOptions(true, 3, 0),
        ?AbstractLogger $logger = null
    ): Connection {
        $this->connections = 0;
        $driver = $this->createStub(Driver::class);
        $driver->method('getExceptionConverter')->willReturn(new ExceptionConverter());
        $driver->method('connect')->willReturnCallback(function () use ($connections): Connection {
            return $connections[$this->connections++];
        });

        $middleware = $logger === null
            ? new ResilienceMiddleware($options)
            : new ResilienceMiddleware($options, $logger);

        return $middleware->wrap($driver)->connect([]);
    }

    /**
     * @return AbstractLogger&object{contexts: list<array<string, mixed>>}
     */
    private function createLogger(): AbstractLogger
    {
        return new class() extends AbstractLogger {
            /** @var list<array<string, mixed>> */
            public array $contexts = [];

            public function log(
                $level,
                string|Stringable $message,
                array $context = []
            ): void {
                $this->contexts[] = $context;
            }
        };
    }

    /**
     * @param list<int|null> $answers error of each statement in turn, null for none
     */
    private function createConnection(
        array $answers,
        ?PDO $native = null
    ): Connection {
        $next = function () use (&$answers): void {
            self::assertNotEmpty($answers, 'More statements than expected.');
            $code = array_shift($answers);
            if ($code !== null) {
                throw $this->createError($code);
            }
        };

        $statement = $this->createStub(Statement::class);
        $statement->method('execute')->willReturnCallback(function () use ($next): Result {
            $next();

            return $this->createStub(Result::class);
        });
        $connection = $this->createStub(AbstractConnectionMiddleware::class);
        $connection->method('getNativeConnection')->willReturn($native ?? new stdClass());
        $connection->method('beginTransaction')->willReturn(true);
        $connection->method('rollBack')->willReturn(true);
        $connection->method('prepare')->willReturn($statement);
        $connection->method('query')->willReturnCallback(function () use ($next): Result {
            $next();

            return $this->createStub(Result::class);
        });
        $connection->method('exec')->willReturnCallback(static function () use ($next): int {
            $next();

            return 1;
        });

        return $connection;
    }

    private function createError(int $code): AbstractException
    {
        return new class('error ' . $code, null, $code) extends AbstractException {};
    }
}
