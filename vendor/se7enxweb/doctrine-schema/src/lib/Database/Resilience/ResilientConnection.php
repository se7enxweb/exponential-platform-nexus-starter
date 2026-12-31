<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Resilience;

use Closure;
use Doctrine\DBAL\Driver\API\ExceptionConverter;
use Doctrine\DBAL\Driver\Connection;
use Doctrine\DBAL\Driver\Exception;
use Doctrine\DBAL\Driver\Result;
use Doctrine\DBAL\Driver\ServerInfoAwareConnection;
use Doctrine\DBAL\Driver\Statement;
use Doctrine\DBAL\Exception\ConnectionLost;
use Doctrine\DBAL\Exception\DeadlockException;
use Doctrine\DBAL\ParameterType;
use LogicException;
use PDO;
use Psr\Log\LoggerInterface;

/**
 * @internal
 */
final class ResilientConnection implements ServerInfoAwareConnection
{
    /** Errors that say the connection is gone and that Doctrine takes for something else. */
    private const array LOST_SQL_STATES = ['57P01', '57P02', '57P03', '57P05', '08000', '08003', '08006', '08S01'];

    private const string LOST_MESSAGE = '/server has gone away|Lost connection to|no connection to the server'
        . '|FATAL: +terminating connection|server closed the connection unexpectedly|SSL SYSCALL error'
        . '|could not (?:receive data from|send data to) server|SSL connection has been closed/i';

    private Connection $connection;

    /** Grows with every new connection: statements prepared on an older one have to be prepared again. */
    private int $generation = 0;

    /** Transactions opened and not ended, by a method or by a statement. */
    private int $openTransactions = 0;

    /** Whether every statement opens a transaction by itself, as with SET autocommit = 0. */
    private bool $isAlwaysInTransaction = false;

    private bool $isLost = false;

    private float $lastUse;

    /**
     * @param Closure(): Connection $connect
     */
    public function __construct(
        private readonly Closure $connect,
        private readonly ExceptionConverter $exceptionConverter,
        private readonly ResilienceOptions $options,
        private readonly LoggerInterface $logger,
        private readonly SqlInspector $inspector = new SqlInspector()
    ) {
        $this->connection = ($this->connect)();
        $this->lastUse = microtime(true);
    }

    public function prepare(string $sql): Statement
    {
        return new ResilientStatement($this, $sql, $this->run($sql, fn (): Statement => $this->connection->prepare($sql), true));
    }

    public function query(string $sql): Result
    {
        return $this->run($sql, fn (): Result => $this->connection->query($sql));
    }

    public function exec(string $sql): int
    {
        return $this->run($sql, fn (): int => $this->connection->exec($sql));
    }

    /**
     * @param mixed $value
     * @param int $type
     */
    public function quote(
        $value,
        $type = ParameterType::STRING
    ): mixed {
        return $this->connection->quote($value, $type);
    }

    /**
     * @param string|null $name
     */
    public function lastInsertId($name = null): int|string|false
    {
        return $this->connection->lastInsertId($name);
    }

    public function beginTransaction(): bool
    {
        // nothing has been written yet, so this can always be sent again
        $isOpen = $this->run('BEGIN', fn (): bool => $this->connection->beginTransaction(), true);
        if ($isOpen) {
            ++$this->openTransactions;
        }

        return $isOpen;
    }

    public function commit(): bool
    {
        try {
            return $this->connection->commit();
        } finally {
            $this->openTransactions = max(0, $this->openTransactions - 1);
            $this->lastUse = microtime(true);
        }
    }

    public function rollBack(): bool
    {
        try {
            return $this->connection->rollBack();
        } finally {
            $this->openTransactions = 0;
            $this->lastUse = microtime(true);
        }
    }

    public function getServerVersion(): string
    {
        if (!$this->connection instanceof ServerInfoAwareConnection) {
            throw new LogicException('The driver of this connection does not tell the version of the server.');
        }

        return $this->connection->getServerVersion();
    }

    /**
     * @return resource|object
     */
    public function getNativeConnection()
    {
        return $this->connection->getNativeConnection();
    }

    public function getGeneration(): int
    {
        return $this->generation;
    }

    public function prepareAgain(string $sql): Statement
    {
        return $this->connection->prepare($sql);
    }

    /**
     * Sends a statement, and sends it again when that is safe:
     *
     * - after a deadlock when it is one statement, because the database has taken that back,
     * - after a lost connection only when it changes nothing. Whether a change arrived before the connection broke
     *   nobody can know; that is why a connection that was idle is checked before the statement is sent.
     *
     * @template T
     *
     * @param Closure(): T $send
     * @param bool $changesNothing true when the statement is only prepared, or opens a transaction
     *
     * @return T
     *
     * @throws Exception
     */
    public function run(
        string $sql,
        Closure $send,
        bool $changesNothing = false
    ): mixed {
        // asked before, because the database ends the transaction together with a deadlock
        $isInTransaction = $this->isInTransaction();
        if (!$isInTransaction) {
            $this->reconnectWhenIdleConnectionIsLost();
        }
        if (!$changesNothing) {
            // also when it fails: a text of several statements can have opened one before
            $this->openTransactions = $this->inspector->getOpenTransactions($sql, $this->openTransactions);
            $this->isAlwaysInTransaction = $this->inspector->getImplicitTransactions($sql) ?? $this->isAlwaysInTransaction;
        }

        $deadlocks = 0;
        $isReconnected = false;
        while (true) {
            $start = hrtime(true);
            try {
                $result = $send();
                $this->logWhenSlow($sql, $start);

                return $result;
            } catch (Exception $exception) {
                $this->logWhenSlow($sql, $start);
                $isLost = $this->isConnectionLost($exception);
                $this->isLost = $this->isLost || $isLost;
                if ($isInTransaction) {
                    // the caller has to end it, even when only the connection knew of it
                    $this->openTransactions = $isLost ? max(1, $this->openTransactions) : $this->openTransactions;

                    throw $exception;
                }

                if ($isLost) {
                    if (
                        !$this->options->reconnect
                        || $isReconnected
                        || (!$changesNothing && !$this->inspector->isRead($sql))
                    ) {
                        throw $exception;
                    }
                    $this->reconnect($exception);
                    $isReconnected = true;
                } elseif (
                    $deadlocks < $this->options->deadlockRetries
                    && $this->exceptionConverter->convert($exception, null) instanceof DeadlockException
                    && $this->inspector->isSingleStatement($sql)
                ) {
                    ++$deadlocks;
                    $this->logger->notice(
                        'A statement lost a deadlock and is sent again ({try} of {tries}).',
                        ['try' => $deadlocks, 'tries' => $this->options->deadlockRetries, 'sql' => $this->inspector->removeValues($sql)]
                    );
                    usleep($this->options->deadlockRetryWait * 1000);
                } else {
                    throw $exception;
                }
            } finally {
                $this->lastUse = microtime(true);
            }
        }
    }

    private function reconnectWhenIdleConnectionIsLost(): void
    {
        if (
            !$this->options->reconnect
            || microtime(true) - $this->lastUse < $this->options->idleCheckAfter
        ) {
            return;
        }

        try {
            $this->connection->query('SELECT 1');
        } catch (Exception $exception) {
            if ($this->isConnectionLost($exception)) {
                $this->reconnect($exception);
            }
        }
    }

    /**
     * @throws Exception
     */
    private function reconnect(Exception $reason): void
    {
        $this->logger->notice(
            'The connection to the database was lost and is opened again: {reason}',
            ['reason' => $reason->getMessage()]
        );
        $this->connection = ($this->connect)();
        $this->isLost = false;
        ++$this->generation;
    }

    private function isInTransaction(): bool
    {
        if ($this->openTransactions > 0 || $this->isAlwaysInTransaction) {
            return true;
        }

        // what no statement has said, such as a setting of the connection; a lost one gives no answer
        $native = $this->isLost ? null : $this->connection->getNativeConnection();

        return $native instanceof PDO && $native->inTransaction();
    }

    private function isConnectionLost(Exception $exception): bool
    {
        return in_array($exception->getSQLState(), self::LOST_SQL_STATES, true)
            || preg_match(self::LOST_MESSAGE, $exception->getMessage()) === 1
            || $this->exceptionConverter->convert($exception, null) instanceof ConnectionLost;
    }

    /**
     * The values are left out, the bound ones and those in the text: they can be personal.
     */
    private function logWhenSlow(
        string $sql,
        int $start
    ): void {
        if ($this->options->slowQueryThreshold <= 0) {
            return;
        }

        $milliseconds = (int)((hrtime(true) - $start) / 1_000_000);
        if ($milliseconds >= $this->options->slowQueryThreshold) {
            $this->logger->warning('Slow database statement: {milliseconds} ms', [
                'milliseconds' => $milliseconds,
                'sql' => $this->inspector->removeValues($sql),
            ]);
        }
    }
}
