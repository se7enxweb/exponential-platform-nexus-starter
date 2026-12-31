<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Driver\Sqlite;

use Closure;
use Doctrine\DBAL\Driver\API\SQLite\ExceptionConverter;
use Doctrine\DBAL\Driver\Connection as DriverConnection;
use Doctrine\DBAL\Driver\Exception as DriverException;
use Doctrine\DBAL\Driver\Middleware\AbstractConnectionMiddleware;
use Doctrine\DBAL\Driver\PDO\Exception;
use Doctrine\DBAL\Driver\Result;
use Doctrine\DBAL\Driver\Statement as DriverStatement;
use Ibexa\DoctrineSchema\Database\Sqlite\HeldBySameProcessException;
use Ibexa\DoctrineSchema\Database\Sqlite\LocalDisk;
use Ibexa\DoctrineSchema\Database\Sqlite\ProcessLocks;
use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSettings;
use Ibexa\DoctrineSchema\Database\Sqlite\StatementKind;
use Ibexa\DoctrineSchema\Database\Sqlite\WriterGate;
use PDO;
use PDOException;

use const PHP_VERSION_ID;

/**
 * A SQLite connection for several processes that save at the same time.
 *
 * PDO starts a transaction with a plain BEGIN, which takes the write lock only at the first write. When the transaction
 * has read before and another process has written since, SQLite refuses that write at once, however long the busy
 * timeout is. This connection starts with BEGIN IMMEDIATE: it waits at the start, where nothing is lost, and what has
 * started can be written to the end.
 *
 * The BEGIN IMMEDIATE is sent with the first statement of the transaction, whether that reads or writes. Until then the
 * transaction does not hold up anybody. It must not wait for the first write: what was read before could be out of date.
 * Savepoints alone do not count: they are sent together with the BEGIN IMMEDIATE. So Doctrine's beginTransaction() never
 * fails, not even a nested one, which Doctrine would go on counting.
 *
 * PDO has no BEGIN IMMEDIATE, so BEGIN, COMMIT and ROLLBACK are sent as SQL. PDO before PHP 8.4 only knows the
 * transactions it began itself, and is therefore told of these: Doctrine Migrations asks PDO whether there is anything to
 * commit, and without a commit everything is lost when the connection closes.
 * Doctrine calls beginTransaction() for the outermost level only; the levels within are savepoints, which pass through.
 */
final class Connection extends AbstractConnectionMiddleware
{
    private const int SQLITE_BUSY = 5;
    private const int SQLITE_READONLY = 8;
    private const int SQLITE_CANTOPEN = 14;

    /** Another process has written since this connection's unfinished read began; waiting never ends it. */
    private const int SQLITE_BUSY_SNAPSHOT = 517;

    /** PDO::SQLITE_ATTR_EXTENDED_RESULT_CODES, a constant deprecated since PHP 8.5 */
    private const int ATTR_EXTENDED_RESULT_CODES = 1002;

    /** How long a writer waits before it looks for the reason, in seconds. */
    private const float FIRST_WAIT = 0.05;

    /** How long the change to WAL mode may wait for the other connections, in seconds. */
    private const float WAL_CHANGE_WAIT = 0.2;

    private readonly WriterGate $gate;

    private readonly int $pid;

    /** Whether the project asked for extended result codes itself. */
    private readonly bool $extendedCodes;

    /** The busy timeout of single statements, in seconds. */
    private readonly float $statementWait;

    /** The busy timeout SQLite has now, in milliseconds. */
    private int $busyTimeout = -1;

    /** Whether a transaction of beginTransaction() is open. */
    private bool $active = false;

    /** Whether that transaction has not had a statement yet, so that SQLite does not know of it. */
    private bool $pending = false;

    /** @var string[] the savepoints of that transaction, not sent yet either */
    private array $savepoints = [];

    /** The savepoint that opened a transaction outside beginTransaction(), empty for a BEGIN sent as SQL. */
    private ?string $openedBySql = null;

    /** Why the transaction is over although the caller has not rolled it back yet. */
    private ?string $aborted = null;

    /**
     * @param array<int, mixed> $options the options of the PDO connection
     * @param string $database the database file, all links resolved
     *
     * @throws DriverException
     */
    public function __construct(
        DriverConnection $connection,
        private readonly PDO $pdo,
        array $options,
        private readonly string $database,
        private readonly SqliteSettings $settings,
        LocalDisk $localDisk
    ) {
        parent::__construct($connection);

        $this->gate = new WriterGate($database, $settings->getLockDirectory());
        $this->pid = (int)getmypid();
        $this->extendedCodes = !empty($options[self::ATTR_EXTENDED_RESULT_CODES]);
        $this->statementWait = isset($options[PDO::ATTR_TIMEOUT])
            ? (float)$options[PDO::ATTR_TIMEOUT]
            : $settings->getStatementWait();

        try {
            $this->setBusyTimeout($this->statementWait);
            if ($settings->areForeignKeysChecked()) {
                $pdo->exec('PRAGMA foreign_keys = ON');
            }
        } catch (PDOException $e) {
            throw Exception::new($e);
        }

        $this->useWal($localDisk);
    }

    public function __destruct()
    {
        // A forked child has a copy of this object; the transaction belongs to the parent
        if ($this->active && !$this->pending && $this->pid === getmypid()) {
            try {
                $this->pdo->exec('ROLLBACK');
            } catch (PDOException $e) {
                // closing the database rolls back as well
            }
        }

        $this->gate->release();
    }

    public function prepare(string $sql): DriverStatement
    {
        return new Statement(parent::prepare($sql), $this, $sql);
    }

    public function query(string $sql): Result
    {
        return $this->run(StatementKind::of($sql), fn (): Result => parent::query($sql), $sql);
    }

    public function exec(string $sql): int
    {
        return $this->run(StatementKind::of($sql), fn (): int => parent::exec($sql), $sql, 0);
    }

    public function beginTransaction(): bool
    {
        if ($this->active) {
            throw self::failure('There is already an active transaction', 0);
        }

        $this->aborted = null;
        $this->active = true;
        $this->pending = true;
        $this->savepoints = [];

        return true;
    }

    /**
     * Doctrine 3 passes an exception of the commit on as it is; for a save, it should be the same kind as in a statement.
     *
     * @throws DriverException
     */
    public function commit(): bool
    {
        try {
            return $this->doCommit();
        } catch (DriverException $e) {
            throw (new ExceptionConverter())->convert($e, null);
        }
    }

    /**
     * @throws DriverException
     */
    private function doCommit(): bool
    {
        if ($this->aborted !== null) {
            // Doctrine counts the transaction as over from here on, however the commit ends
            $failure = $this->abortedFailure();
            $this->aborted = null;

            throw $failure;
        }

        if (!$this->active) {
            throw self::failure('There is no active transaction', 0);
        }

        if ($this->pending) {
            $this->active = $this->pending = false;

            return true;
        }

        try {
            $this->retryWhileBusy(microtime(true) + $this->settings->getTransactionWait(), function (): void {
                parent::exec('COMMIT');
            });
        } catch (DriverException $e) {
            // SQLite keeps the transaction, and with it the write lock, open after a COMMIT that failed
            $this->end();

            throw $e;
        }

        $this->active = false;
        $this->tellPdoOfTheEnd();
        $this->gate->release();

        return true;
    }

    public function rollBack(): bool
    {
        if ($this->aborted !== null) {
            $this->aborted = null;

            return true;
        }

        if (!$this->active) {
            throw self::failure('There is no active transaction', 0);
        }

        if ($this->pending) {
            $this->active = $this->pending = false;

            return true;
        }

        $this->end();

        return true;
    }

    /**
     * What is done with the PDO object is not seen here, so an open transaction starts before it is given away.
     *
     * @throws DriverException
     */
    public function getNativeConnection(): PDO
    {
        if ($this->pending) {
            $this->startPending();
        }

        return $this->pdo;
    }

    /**
     * Runs a statement the way its kind needs.
     *
     * @internal for this driver's statements
     *
     * @template T
     *
     * @param string $kind one of the constants of {@see StatementKind}
     * @param Closure(): T $execute
     * @param T|null $nothing the answer when the statement has nothing to do, null when there is none
     *
     * @return T
     *
     * @throws DriverException
     */
    public function run(
        string $kind,
        Closure $execute,
        string $sql,
        mixed $nothing = null
    ): mixed {
        if ($this->aborted !== null && $kind !== StatementKind::READ) {
            $isRollback = $kind === StatementKind::END && stripos($sql, 'ROLLBACK') !== false;
            if ($nothing !== null && ($isRollback || $kind === StatementKind::ROLLBACK_TO)) {
                // rolled back already, together with the whole transaction
                if ($isRollback) {
                    $this->aborted = null;
                }

                return $nothing;
            }

            throw $this->abortedFailure();
        }

        if ($this->pending) {
            if ($nothing !== null && $this->holdBack($kind, $sql)) {
                return $nothing;
            }

            $this->startPending();
        }

        if ($kind === StatementKind::WRITE && !$this->isInTransaction()) {
            return $this->runSingleWrite($execute);
        }

        $opens = ($kind === StatementKind::BEGIN || $kind === StatementKind::SAVEPOINT) && !$this->isInTransaction();
        if ($opens) {
            $this->tellPdoOfTheStart();
        }

        try {
            $result = $execute();
        } catch (DriverException $e) {
            $this->noticeEndedTransaction($e);
            if ($opens) {
                $this->tellPdoOfTheEnd();
            }

            throw $e;
        }

        $this->noticeTransactionSql($kind, $sql);
        if ($kind === StatementKind::END || $kind === StatementKind::RELEASE) {
            $this->tellPdoOfTheEnd();
        }

        return $result;
    }

    private function isInTransaction(): bool
    {
        return $this->active || $this->openedBySql !== null || $this->pdo->inTransaction();
    }

    /**
     * Follows the transactions that are begun and ended by SQL, not by beginTransaction().
     */
    private function noticeTransactionSql(
        string $kind,
        string $sql
    ): void {
        if ($kind === StatementKind::BEGIN) {
            $this->openedBySql = '';
        } elseif ($kind === StatementKind::END) {
            $this->openedBySql = null;
            $this->active = false;
            $this->gate->release();
        } elseif ($kind === StatementKind::SAVEPOINT && !$this->isInTransaction()) {
            $this->openedBySql = self::savepointName($sql);
        } elseif ($kind === StatementKind::RELEASE && $this->openedBySql === self::savepointName($sql)) {
            $this->openedBySql = null;
        }
    }

    private static function savepointName(string $sql): string
    {
        return preg_match('/(\S+?)[\s;]*$/', $sql, $match) === 1 ? strtolower($match[1]) : '';
    }

    /**
     * Keeps a savepoint of a transaction that has not started, or ends one that was kept.
     */
    private function holdBack(
        string $kind,
        string $sql
    ): bool {
        if ($kind === StatementKind::SAVEPOINT) {
            $this->savepoints[] = $sql;

            return true;
        }

        if ($kind === StatementKind::RELEASE || $kind === StatementKind::ROLLBACK_TO) {
            for ($i = count($this->savepoints) - 1; $i >= 0; --$i) {
                if (self::savepointName($this->savepoints[$i]) === self::savepointName($sql)) {
                    // a savepoint stays after a ROLLBACK TO
                    $this->savepoints = array_slice($this->savepoints, 0, $kind === StatementKind::RELEASE ? $i : $i + 1);

                    return true;
                }
            }
        }

        return false;
    }

    /**
     * @throws DriverException
     */
    private function startPending(): void
    {
        $this->pending = false;
        try {
            $this->start();
            foreach ($this->savepoints as $savepoint) {
                parent::exec($savepoint);
            }
        } catch (DriverException $e) {
            // For Doctrine the transaction is open: what follows must not be written piece by piece
            $this->active = false;
            $this->tellPdoOfTheEnd();
            $this->aborted = $e->getMessage();
            $this->gate->release();

            throw $e;
        }
    }

    private function start(): void
    {
        $this->tellPdoOfTheStart();
        $wait = $this->settings->getTransactionWait();
        $deadline = microtime(true) + $wait;
        $this->queueUp($deadline, sprintf('the transaction could not start within %s s', $wait));

        try {
            $this->takeWriteLock($deadline, function (): void {
                parent::exec('BEGIN IMMEDIATE');
            });
        } catch (DriverException $e) {
            $code = self::primaryCode($e);
            if ($code === self::SQLITE_READONLY || $code === self::SQLITE_CANTOPEN) {
                // A database this process may only read: a transaction that reads works as before
                $this->gate->release();
                parent::exec('BEGIN');

                return;
            }

            if ($code === self::SQLITE_BUSY && !$this->isExplained($e)) {
                throw self::failure(sprintf(
                    'database is locked: the transaction could not start within %s s, other writers were busy all '
                    . 'that time; nothing was written',
                    $wait
                ));
            }

            throw $e;
        }
    }

    /**
     * Ends the open transaction without keeping anything of it.
     */
    private function end(): void
    {
        $this->active = false;
        try {
            parent::exec('ROLLBACK');
        } catch (DriverException $e) {
            // SQLite ends a transaction itself after some errors, for example a full disk
            if (!str_contains($e->getMessage(), 'no transaction is active')) {
                throw $e;
            }
        } finally {
            $this->tellPdoOfTheEnd();
            $this->gate->release();
        }
    }

    /**
     * @template T
     *
     * @param Closure(): T $execute
     *
     * @return T
     *
     * @throws DriverException
     */
    private function runSingleWrite(Closure $execute): mixed
    {
        $deadline = microtime(true) + $this->statementWait;
        $this->queueUp($deadline, sprintf('the statement waited %s s for other writers and was not run', $this->statementWait));

        try {
            return $this->takeWriteLock($deadline, $execute);
        } finally {
            $this->gate->release();
        }
    }

    /**
     * Tries for a moment first: an Exponential without a writer queue may have a transaction open in this same process.
     *
     * @template T
     *
     * @param Closure(): T $execute
     *
     * @return T
     *
     * @throws DriverException
     */
    private function takeWriteLock(
        float $deadline,
        Closure $execute
    ): mixed {
        try {
            return $this->retryWhileBusy(min($deadline, microtime(true) + self::FIRST_WAIT), $execute);
        } catch (DriverException $e) {
            if (self::primaryCode($e) !== self::SQLITE_BUSY || $this->isExplained($e)) {
                throw $e;
            }

            if (ProcessLocks::hasWriterOn($this->database)) {
                throw $this->heldBySameProcessFailure();
            }
        }

        return $this->retryWhileBusy($deadline, $execute);
    }

    private function queueUp(
        float $deadline,
        string $timeoutMessage
    ): void {
        try {
            $mayGoOn = $this->gate->acquire($deadline);
        } catch (HeldBySameProcessException $e) {
            throw $this->heldBySameProcessFailure();
        }

        if (!$mayGoOn) {
            throw self::failure('database is locked: ' . $timeoutMessage . '; nothing was written');
        }
    }

    /**
     * SQLite's busy timeout does most of the waiting. It does not apply to every lock (the recovery of the WAL file for
     * example is reported at once), so a statement is tried again until $deadline.
     *
     * @template T
     *
     * @param Closure(): T $execute
     *
     * @return T
     *
     * @throws DriverException
     */
    private function retryWhileBusy(
        float $deadline,
        Closure $execute
    ): mixed {
        $tries = 0;
        try {
            while (true) {
                $left = $deadline - microtime(true);
                // set only when it matters: right after the start the usual timeout is as good
                if ($left < 0.9 * $this->statementWait) {
                    $this->setBusyTimeout(max(0.001, $left));
                }

                try {
                    return $execute();
                } catch (DriverException $e) {
                    if (self::primaryCode($e) !== self::SQLITE_BUSY) {
                        throw $e;
                    }

                    if ($e->getCode() === self::SQLITE_BUSY_SNAPSHOT) {
                        throw self::failure(
                            'database is locked: this connection has not finished reading an earlier result, and '
                            . 'another process has written since; fetch all rows or free the result first. Nothing '
                            . 'was written',
                            self::SQLITE_BUSY_SNAPSHOT
                        );
                    }

                    if (microtime(true) >= $deadline) {
                        throw $e;
                    }

                    // Only the extended code tells a lock that ends from one that does not
                    $this->pdo->setAttribute(self::ATTR_EXTENDED_RESULT_CODES, true);
                    usleep((2 << min(4, $tries++)) * random_int(750, 1250));
                }
            }
        } finally {
            if ($tries > 0 && !$this->extendedCodes) {
                $this->pdo->setAttribute(self::ATTR_EXTENDED_RESULT_CODES, false);
            }

            $this->setBusyTimeout($this->statementWait);
        }
    }

    private function setBusyTimeout(float $seconds): void
    {
        $milliseconds = (int)round($seconds * 1000);
        if ($milliseconds !== $this->busyTimeout) {
            $this->pdo->exec('PRAGMA busy_timeout = ' . $milliseconds);
            $this->busyTimeout = $milliseconds;
        }
    }

    /**
     * SQLite ends the whole transaction itself after some errors, for example a full disk. The statements that follow
     * would then be written one by one, each for good.
     */
    private function noticeEndedTransaction(DriverException $e): void
    {
        if (!$this->active || $this->isTransactionOpen()) {
            return;
        }

        $this->active = false;
        $this->aborted = $e->getMessage();
        $this->tellPdoOfTheEnd();
        $this->gate->release();
    }

    private function isTransactionOpen(): bool
    {
        if (PHP_VERSION_ID >= 80400) {
            return $this->pdo->inTransaction();
        }

        // Older versions of PDO do not ask SQLite; a second BEGIN is refused within a transaction and changes nothing
        try {
            $this->pdo->exec('BEGIN');
        } catch (PDOException $e) {
            return true;
        }

        $this->pdo->exec('ROLLBACK');

        return false;
    }

    /**
     * PDO before PHP 8.4 notices only its own BEGIN. SQL that PDO does not notice ends the transaction of that BEGIN at
     * once, so the BEGIN IMMEDIATE can follow. This plain BEGIN has not locked anything.
     *
     * @throws DriverException
     */
    private function tellPdoOfTheStart(): void
    {
        if (PHP_VERSION_ID >= 80400 || $this->pdo->inTransaction()) {
            return;
        }

        try {
            $this->pdo->beginTransaction();
            $this->pdo->exec('COMMIT');
        } catch (PDOException $e) {
            throw Exception::new($e);
        }
    }

    /**
     * The counterpart: PDO notices only its own COMMIT, and SQLite takes that in a transaction only.
     */
    private function tellPdoOfTheEnd(): void
    {
        if (PHP_VERSION_ID >= 80400 || !$this->pdo->inTransaction()) {
            return;
        }

        try {
            $this->pdo->exec('BEGIN');
        } catch (PDOException $e) {
            // SQLite still has a transaction open, so PDO is right
            return;
        }

        $this->pdo->commit();
    }

    /**
     * Changes a database that is still in the older rollback mode to WAL, once: the mode is kept in the file. Readers
     * and the writer then no longer block each other. Whatever stands against it leaves the database as it is.
     */
    private function useWal(LocalDisk $localDisk): void
    {
        $setting = $this->settings->getWal();
        if ($setting === SqliteSettings::WAL_OFF) {
            return;
        }

        try {
            $result = $this->pdo->query('PRAGMA journal_mode');
            $mode = $result !== false ? strtolower((string)$result->fetchColumn()) : '';
            $result = null;
            if (!in_array($mode, ['delete', 'truncate', 'persist'], true)) {
                return;
            }

            // An empty file is a database that is only being created
            clearstatcache(true, $this->database);
            if ((int)@filesize($this->database) === 0
                || !is_writable($this->database)
                || !is_writable(dirname($this->database))
                || ($setting === SqliteSettings::WAL_AUTO && !$localDisk->contains($this->database))
            ) {
                return;
            }

            if ($this->gate->acquire(microtime(true))) {
                $this->setBusyTimeout(self::WAL_CHANGE_WAIT);
                $this->pdo->exec('PRAGMA journal_mode = WAL');
            }
        } catch (PDOException | HeldBySameProcessException $e) {
            // in use right now, or not a database: the next connection tries again
        } finally {
            $this->gate->release();
            $this->setBusyTimeout($this->statementWait);
        }
    }

    private static function primaryCode(DriverException $e): int
    {
        return (int)$e->getCode() & 0xff;
    }

    /**
     * Whether the message says more than SQLite's own "database is locked".
     */
    private function isExplained(DriverException $e): bool
    {
        return str_contains($e->getMessage(), 'database is locked: ');
    }

    private function heldBySameProcessFailure(): Exception
    {
        return self::failure(
            'database is locked: another connection of this same process has a transaction open on this database, '
            . 'so waiting could never end; finish that transaction first. Nothing was written'
        );
    }

    private function abortedFailure(): Exception
    {
        return self::failure(
            'the transaction is over and must be rolled back before anything else is written; it ended with: '
            . $this->aborted,
            0
        );
    }

    private static function failure(
        string $message,
        int $code = self::SQLITE_BUSY
    ): Exception {
        $exception = new PDOException($message);
        $exception->errorInfo = ['HY000', $code, $message];

        return Exception::new($exception);
    }
}
