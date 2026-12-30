<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\MongoDb;

use Ibexa\DoctrineSchema\MongoDb\Exception\DuplicateKeyException;
use Ibexa\DoctrineSchema\MongoDb\Exception\MongoDbException;
use Ibexa\DoctrineSchema\MongoDb\Exception\OperationFailedException;
use Ibexa\DoctrineSchema\MongoDb\Exception\TransactionConflictException;
use Ibexa\DoctrineSchema\MongoDb\Exception\TransactionsNotSupportedException;
use Ibexa\DoctrineSchema\MongoDb\Exception\TransactionTooLongException;
use LogicException;
use MongoDB\Driver\BulkWrite;
use MongoDB\Driver\Command;
use MongoDB\Driver\CursorInterface;
use MongoDB\Driver\Exception\BulkWriteException;
use MongoDB\Driver\Exception\Exception as DriverException;
use MongoDB\Driver\Exception\RuntimeException as DriverRuntimeException;
use MongoDB\Driver\Manager;
use MongoDB\Driver\Query;
use MongoDB\Driver\ReadConcern;
use MongoDB\Driver\ReadPreference;
use MongoDB\Driver\Session;
use MongoDB\Driver\WriteConcern;

/**
 * A MongoDB database: reading, writing and transactions.
 *
 * Needs the PHP extension mongodb only, not the library mongodb/mongodb.
 *
 * Every operation between beginTransaction() and commit() belongs to the transaction. MongoDB has no savepoints, so
 * inner transactions are counted, and an inner rollBack() makes the outermost commit() fail.
 */
final class Connection
{
    /** The oldest version of MongoDB the tests run on */
    public const LOWEST_SERVER_VERSION = '5.0';

    private const DUPLICATE_KEY = 11000;
    private const WRITE_CONFLICT = 112;
    private const NO_SUCH_TRANSACTION = 251;
    private const TRANSACTION_TOO_LONG = 290;
    private const NAMESPACE_NOT_FOUND = 26;
    private const COMMIT_ATTEMPTS = 5;
    /** Seconds; what transactionLifetimeLimitSeconds is when nobody changed it */
    private const DEFAULT_TIME_LIMIT = 60;
    private const LOCK_ATTEMPTS = 50;
    private const LOCK_WAIT_MICROSECONDS = 100000;

    private const TYPE_MAP = ['root' => 'array', 'document' => 'array', 'array' => 'array'];

    /** @var ConnectionSettings */
    private $settings;

    /** @var Manager|null */
    private $manager;

    /** @var int|null the process that opened the connection */
    private $processId;

    /** @var Session|null */
    private $session;

    /** @var int */
    private $transactionLevel = 0;

    /** @var int how many transactions this connection has started */
    private $transactionNumber = 0;

    /** @var float when the active transaction started */
    private $transactionStart = 0.0;

    /** @var bool */
    private $rollbackOnly = false;

    /** @var bool whether the active transaction has written anything */
    private $hasWritten = false;

    /** @var bool|null */
    private $transactionsSupported;

    public function __construct(ConnectionSettings $settings)
    {
        $this->settings = $settings;
    }

    public function getDatabase(): string
    {
        return $this->settings->getDatabase();
    }

    /**
     * @param array<string, mixed> $filter
     * @param array<string, mixed> $options sort, limit, skip, projection ... as the find command takes them
     *
     * @return array<int, array<string, mixed>> documents without their _id
     */
    public function find(
        string $collection,
        array $filter = [],
        array $options = []
    ): array {
        $projection = $options['projection'] ?? [];
        $options['projection'] = ['_id' => 0] + $projection;

        return $this->guard(function () use ($collection, $filter, $options): array {
            return $this->toRows(
                $this->getManager()->executeQuery(
                    $this->getNamespace($collection),
                    new Query((object)$filter, $options),
                    $this->getReadOptions()
                )
            );
        });
    }

    /**
     * @param array<string, mixed> $filter
     * @param array<string, mixed> $options
     *
     * @return array<string, mixed>|null
     */
    public function findOne(
        string $collection,
        array $filter = [],
        array $options = []
    ): ?array {
        $rows = $this->find($collection, $filter, ['limit' => 1] + $options);

        return $rows[0] ?? null;
    }

    /**
     * @param array<int, array<string, mixed>> $pipeline
     * @param array<string, mixed> $options more fields of the aggregate command, for example allowDiskUse
     *
     * @return array<int, array<string, mixed>>
     */
    public function aggregate(
        string $collection,
        array $pipeline,
        array $options = []
    ): array {
        $command = new Command(
            ['aggregate' => $collection, 'pipeline' => $pipeline, 'cursor' => (object)[]] + $options
        );

        return $this->guard(function () use ($command): array {
            return $this->toRows(
                $this->getManager()->executeReadCommand($this->getDatabase(), $command, $this->getReadOptions())
            );
        });
    }

    /**
     * @param array<string, mixed> $filter
     */
    public function count(
        string $collection,
        array $filter = []
    ): int {
        $rows = $this->aggregate(
            $collection,
            [['$match' => (object)$filter], ['$count' => 'number']]
        );

        return (int)($rows[0]['number'] ?? 0);
    }

    /**
     * @param array<string, mixed> $document
     */
    public function insert(
        string $collection,
        array $document
    ): void {
        $this->insertMany($collection, [$document]);
    }

    /**
     * @param array<int, array<string, mixed>> $documents
     */
    public function insertMany(
        string $collection,
        array $documents
    ): void {
        if ($documents === []) {
            return;
        }

        $bulk = new BulkWrite();
        foreach ($documents as $document) {
            $bulk->insert($document);
        }

        $this->write($collection, $bulk);
    }

    /**
     * Changes every document the filter finds.
     *
     * @param array<string, mixed> $filter
     * @param array<int|string, mixed> $update operators ($set, $inc ...) or a pipeline
     *
     * @return int number of documents the filter found
     */
    public function update(
        string $collection,
        array $filter,
        array $update
    ): int {
        $bulk = new BulkWrite();
        $bulk->update((object)$filter, $update, ['multi' => true]);

        return $this->write($collection, $bulk)['matched'];
    }

    /**
     * Makes many different changes in few round trips.
     *
     * @param array<int, array{array<string, mixed>, array<int|string, mixed>}> $updates pairs of filter and update
     *
     * @return int number of documents the filters found
     */
    public function updateEach(
        string $collection,
        array $updates
    ): int {
        if ($updates === []) {
            return 0;
        }

        $bulk = new BulkWrite();
        foreach ($updates as list($filter, $update)) {
            $bulk->update((object)$filter, $update, ['multi' => true]);
        }

        return $this->write($collection, $bulk)['matched'];
    }

    /**
     * Sets the fields of the document with this key, and creates it when it does not exist.
     *
     * @param array<string, mixed> $key must hold every field of a unique index
     * @param array<string, mixed> $fields
     */
    public function upsert(
        string $collection,
        array $key,
        array $fields
    ): void {
        if ($key === [] || in_array(null, $key, true)) {
            throw new LogicException(
                sprintf('A document of "%s" cannot be written without its complete key', $collection)
            );
        }

        $fields = array_diff_key($fields, $key);
        $bulk = new BulkWrite();
        $bulk->update($key, $fields !== [] ? ['$set' => $fields] : ['$setOnInsert' => $key], ['upsert' => true]);

        $this->write($collection, $bulk);
    }

    /**
     * Deletes every document the filter finds.
     *
     * @param array<string, mixed> $filter
     */
    public function delete(
        string $collection,
        array $filter
    ): int {
        $bulk = new BulkWrite();
        $bulk->delete((object)$filter, ['limit' => false]);

        return $this->write($collection, $bulk)['deleted'];
    }

    /**
     * Runs a command of the database outside of any transaction.
     *
     * @param array<string, mixed> $command
     *
     * @return array<int, array<string, mixed>>
     */
    public function runOutsideTransaction(array $command): array
    {
        try {
            return $this->toRows(
                $this->getManager()->executeCommand($this->getDatabase(), new Command($command))
            );
        } catch (DriverException $e) {
            throw $this->convert($e);
        }
    }

    /**
     * @param array<int, array<string, mixed>> $indexes key, name, unique ... as the createIndexes command takes them
     */
    public function createIndexes(
        string $collection,
        array $indexes
    ): void {
        if ($indexes === []) {
            return;
        }
        if ($this->transactionLevel > 0) {
            throw new LogicException('MongoDB creates no indexes inside a transaction');
        }

        $this->runOutsideTransaction(['createIndexes' => $collection, 'indexes' => $indexes]);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function listIndexes(string $collection): array
    {
        try {
            return $this->runOutsideTransaction(['listIndexes' => $collection]);
        } catch (MongoDbException $e) {
            if ($e->getCode() === self::NAMESPACE_NOT_FOUND) {
                return [];
            }

            throw $e;
        }
    }

    /**
     * @return string[]
     */
    public function listCollections(): array
    {
        $names = array_column(
            $this->runOutsideTransaction(['listCollections' => 1, 'nameOnly' => true]),
            'name'
        );
        sort($names);

        return $names;
    }

    /**
     * True on a replica set and on a sharded cluster, false on a single server.
     */
    public function supportsTransactions(): bool
    {
        if ($this->transactionsSupported === null) {
            $hello = $this->runOutsideTransaction(['hello' => 1])[0] ?? [];
            $this->transactionsSupported = isset($hello['setName']) || ($hello['msg'] ?? '') === 'isdbgrid';
        }

        return $this->transactionsSupported;
    }

    public function getServerVersion(): string
    {
        return (string)($this->runOutsideTransaction(['buildInfo' => 1])[0]['version'] ?? '');
    }

    /**
     * How many seconds the server lets a transaction take, from its setting transactionLifetimeLimitSeconds.
     *
     * @return int|null null when the user of this connection may not read the setting, as on many hosted servers
     */
    public function getTransactionTimeLimit(): ?int
    {
        try {
            $rows = $this->toRows($this->getManager()->executeCommand(
                'admin',
                new Command(['getParameter' => 1, 'transactionLifetimeLimitSeconds' => 1])
            ));
        } catch (DriverException $e) {
            return null;
        }
        $limit = $rows[0]['transactionLifetimeLimitSeconds'] ?? null;

        return is_numeric($limit) ? (int)$limit : null;
    }

    public function isTransactionActive(): bool
    {
        $this->leaveParentProcess();

        return $this->transactionLevel > 0;
    }

    /**
     * Tells two transactions of this connection apart, for what is kept in memory until one ends. The number changes
     * too when updateWhenFree() starts the active transaction again.
     *
     * @return int|null null when none is active
     */
    public function getTransactionNumber(): ?int
    {
        return $this->isTransactionActive() ? $this->transactionNumber : null;
    }

    public function beginTransaction(): void
    {
        $this->leaveParentProcess();
        if ($this->transactionLevel === 0) {
            if (!$this->supportsTransactions()) {
                throw TransactionsNotSupportedException::create();
            }

            try {
                $session = $this->getManager()->startSession();
                $this->startTransaction($session);
            } catch (DriverException $e) {
                throw $this->convert($e);
            }

            $this->session = $session;
        }

        ++$this->transactionLevel;
    }

    private function startTransaction(Session $session): void
    {
        $session->startTransaction(
            [
                'readConcern' => new ReadConcern(ReadConcern::SNAPSHOT),
                'writeConcern' => new WriteConcern(WriteConcern::MAJORITY),
                'readPreference' => $this->getPrimary(),
            ]
        );
        ++$this->transactionNumber;
        $this->transactionStart = microtime(true);
        $this->rollbackOnly = false;
        $this->hasWritten = false;
    }

    /**
     * An update that waits for another transaction to end, as SELECT ... FOR UPDATE does in SQL.
     *
     * MongoDB refuses it at once. While the active transaction has written nothing, it can start again without a loss,
     * and it then reads what the other one stored. After a write, the refusal comes out as with every update.
     *
     * So whatever the caller read in this transaction before has to be read again afterwards.
     *
     * @param array<string, mixed> $filter
     * @param array<int|string, mixed> $update
     */
    public function updateWhenFree(
        string $collection,
        array $filter,
        array $update
    ): int {
        for ($attempt = 1; ; ++$attempt) {
            $session = $this->isTransactionActive() && !$this->hasWritten && !$this->rollbackOnly
                ? $this->session
                : null;
            try {
                return $this->update($collection, $filter, $update);
            } catch (TransactionConflictException $e) {
                if ($session === null || $attempt === self::LOCK_ATTEMPTS) {
                    throw $e;
                }
            }

            usleep(self::LOCK_WAIT_MICROSECONDS);
            try {
                if ($session->isInTransaction()) {
                    $session->abortTransaction();
                }
                $this->startTransaction($session);
            } catch (DriverException $e) {
                throw $this->convert($e);
            }
        }
    }

    public function commit(): void
    {
        $this->leaveParentProcess();
        if ($this->transactionLevel === 0) {
            throw new MongoDbException('There is no active transaction');
        }
        if ($this->rollbackOnly) {
            throw new MongoDbException(
                'The transaction cannot be committed because an operation or an inner transaction in it failed'
            );
        }
        if ($this->transactionLevel > 1) {
            --$this->transactionLevel;

            return;
        }

        $session = $this->session;
        if ($session === null) {
            throw new LogicException('The active transaction has no session');
        }

        try {
            $this->commitSession($session);
        } finally {
            $this->endSession();
        }
    }

    public function rollBack(): void
    {
        $this->leaveParentProcess();
        if ($this->transactionLevel === 0) {
            throw new MongoDbException('There is no active transaction');
        }
        if ($this->transactionLevel > 1) {
            --$this->transactionLevel;
            $this->rollbackOnly = true;

            return;
        }

        try {
            if ($this->session !== null && $this->session->isInTransaction()) {
                $this->session->abortTransaction();
            }
        } catch (DriverException $e) {
            // The server ends a transaction it can no longer reach by itself, nothing of it is stored
        } finally {
            $this->endSession();
        }
    }

    private function commitSession(Session $session): void
    {
        for ($attempt = 1; ; ++$attempt) {
            try {
                $session->commitTransaction();

                return;
            } catch (DriverException $e) {
                // The answer got lost: sending the commit again is safe, the server stores it once
                if ($attempt < self::COMMIT_ATTEMPTS && $this->hasLabel($e, 'UnknownTransactionCommitResult')) {
                    continue;
                }

                throw $this->convert($e);
            }
        }
    }

    private function endSession(): void
    {
        if ($this->session !== null) {
            $this->session->endSession();
        }
        $this->session = null;
        $this->transactionLevel = 0;
        $this->rollbackOnly = false;
    }

    /**
     * @return array{matched: int, deleted: int}
     */
    private function write(
        string $collection,
        BulkWrite $bulk
    ): array {
        return $this->guard(function () use ($collection, $bulk): array {
            $this->hasWritten = true;
            $options = $this->session !== null
                ? ['session' => $this->session]
                : ['writeConcern' => new WriteConcern(WriteConcern::MAJORITY)];
            $result = $this->getManager()->executeBulkWrite($this->getNamespace($collection), $bulk, $options);

            return [
                'matched' => (int)$result->getMatchedCount(),
                'deleted' => (int)$result->getDeletedCount(),
            ];
        });
    }

    /**
     * Runs an operation and turns the errors of the driver into ours. The server ends a transaction in which an
     * operation failed, so the transaction can only be rolled back afterwards.
     *
     * @template T
     *
     * @param callable(): T $operation
     *
     * @return T
     */
    private function guard(callable $operation)
    {
        $this->leaveParentProcess();
        try {
            return $operation();
        } catch (DriverException $e) {
            if ($this->transactionLevel > 0) {
                $this->rollbackOnly = true;
            }

            throw $this->convert($e);
        }
    }

    private function convert(DriverException $e): MongoDbException
    {
        $code = (int)$e->getCode();
        if ($e instanceof BulkWriteException) {
            $writeErrors = $e->getWriteResult()->getWriteErrors();
            if ($writeErrors !== []) {
                $code = $writeErrors[0]->getCode();
            }
        }

        if ($code === self::DUPLICATE_KEY) {
            return new DuplicateKeyException($e->getMessage(), $code, $e);
        }
        if (
            $code === self::WRITE_CONFLICT
            || $code === self::NO_SUCH_TRANSACTION
            || $code === self::TRANSACTION_TOO_LONG
            || $this->hasLabel($e, 'TransientTransactionError')
        ) {
            $hasEnded = $code === self::NO_SUCH_TRANSACTION || $code === self::TRANSACTION_TOO_LONG;
            if ($hasEnded && $this->transactionLevel > 0) {
                $seconds = microtime(true) - $this->transactionStart;
                $limit = $this->getTransactionTimeLimit();
                if ($code === self::TRANSACTION_TOO_LONG || $seconds >= ($limit ?? self::DEFAULT_TIME_LIMIT)) {
                    return new TransactionTooLongException(
                        sprintf(
                            'MongoDB ended the transaction after %d seconds, nothing was saved. The server setting '
                            . 'transactionLifetimeLimitSeconds allows %s.',
                            (int)$seconds,
                            $limit === null
                                ? sprintf('%d seconds unless it was changed', self::DEFAULT_TIME_LIMIT)
                                : sprintf('%d seconds', $limit)
                        ),
                        $code,
                        $e
                    );
                }
            }
            $reason = $hasEnded
                ? 'The database ended the transaction, nothing was saved. Try again. '
                : 'Another program changed the same content at the same time, nothing was saved. Try again. ';

            return new TransactionConflictException(
                $reason . $e->getMessage(),
                $code,
                $e
            );
        }

        return new OperationFailedException($e->getMessage(), $code, $e);
    }

    private function hasLabel(
        DriverException $e,
        string $label
    ): bool {
        return $e instanceof DriverRuntimeException && $e->hasErrorLabel($label);
    }

    /**
     * @return array<string, mixed>
     */
    private function getReadOptions(): array
    {
        return $this->session !== null
            ? ['session' => $this->session, 'readPreference' => $this->getPrimary()]
            : [];
    }

    private function getPrimary(): ReadPreference
    {
        // The name as text: the constants of the class differ between the versions of the extension
        return new ReadPreference('primary');
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function toRows(CursorInterface $cursor): array
    {
        $cursor->setTypeMap(self::TYPE_MAP);

        /** @var array<int, array<string, mixed>> $rows */
        $rows = $cursor->toArray();

        return $rows;
    }

    private function getNamespace(string $collection): string
    {
        return $this->getDatabase() . '.' . $collection;
    }

    private function getManager(): Manager
    {
        $this->leaveParentProcess();
        if ($this->manager === null) {
            if (!extension_loaded('mongodb')) {
                throw new MongoDbException('MongoDB as the database needs the PHP extension mongodb');
            }
            $this->manager = $this->processId === null
                ? new Manager($this->settings->getUri())
                : new Manager($this->settings->getUri(), [], ['disableClientPersistence' => true]);
            $this->processId = getmypid() ?: 0;
        }

        return $this->manager;
    }

    /**
     * A forked process must not go on with the connection of its parent: both would read from the same socket and get
     * the answers of the other. The transaction stays with the parent, too.
     */
    private function leaveParentProcess(): void
    {
        if ($this->manager === null || $this->processId === (getmypid() ?: 0)) {
            return;
        }

        $this->manager = null;
        $this->session = null;
        $this->transactionLevel = 0;
        $this->rollbackOnly = false;
    }
}
