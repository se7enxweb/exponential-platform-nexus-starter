<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\SqlServer;

use Doctrine\DBAL\Driver\API\SQLSrv\ExceptionConverter;
use Doctrine\DBAL\Driver\ServerInfoAwareConnection;
use Doctrine\DBAL\Exception\DriverException;
use Doctrine\DBAL\ParameterType;

/**
 * @internal
 */
final class SqlServerConnection implements ServerInfoAwareConnection
{
    /** The extension gives this type back as a text. */
    private const int TYPE_BIGINT = -5;

    private ?int $lastInsertId = null;

    /** Set while a transaction is open. */
    private ?int $transactionId = null;

    /** The error after which the server ended the open transaction. */
    private ?SqlServerException $endOfTransaction = null;

    /** @var array<string, string|null> identity column per table */
    private array $identityColumns = [];

    private readonly int $processId;

    /**
     * @param resource $connection
     */
    public function __construct(
        private readonly mixed $connection,
        private readonly SqlServerSqlTranslator $translator,
    ) {
        $this->processId = (int)getmypid();
    }

    public function getServerVersion(): string
    {
        return (string)sqlsrv_server_info($this->connection)['SQLServerVersion'];
    }

    public function prepare(string $sql): SqlServerStatement
    {
        return new SqlServerStatement($this, $this->translator->translate($sql));
    }

    public function query(string $sql): SqlServerResult
    {
        return $this->prepare($sql)->execute();
    }

    /**
     * @param mixed $value
     * @param int $type
     */
    public function quote(
        $value,
        $type = ParameterType::STRING
    ): string {
        return SqlServerLiteral::fromText((string)$value);
    }

    public function exec(string $sql): int
    {
        return $this->prepare($sql)->execute()->rowCount();
    }

    /**
     * @param string|null $name the sequence of another database, unknown here
     */
    public function lastInsertId($name = null): int
    {
        return $this->lastInsertId ?? throw SqlServerException::noIdentityValue();
    }

    /**
     * @param list<mixed> $parameters
     * @param array<string, string> $columnNames
     */
    public function execute(
        string $sql,
        array $parameters,
        bool $isInsert,
        array $columnNames = []
    ): SqlServerResult {
        $this->checkProcess();
        if ($this->endOfTransaction !== null) {
            if (preg_match('/^\s*ROLLBACK\s+TRAN/i', $sql) === 1) {
                // the savepoint went with the transaction, and so did everything after it
                return new SqlServerResult([], [], 0);
            }

            // SET belongs to the session, not to the transaction
            if (preg_match('/^\s*SET\s/i', $sql) !== 1) {
                throw SqlServerException::transactionEnded($this->endOfTransaction);
            }
        }

        try {
            return $this->run($sql, $parameters, $isInsert, $columnNames);
        } catch (SqlServerException $exception) {
            if ($this->transactionId !== null && !$this->isTransactionOpen($this->transactionId)) {
                $this->endOfTransaction ??= $exception;
            }

            throw $exception;
        }
    }

    /**
     * @param list<mixed> $parameters
     * @param array<string, string> $columnNames
     */
    private function run(
        string $sql,
        array $parameters,
        bool $isInsert,
        array $columnNames
    ): SqlServerResult {
        if ($isInsert) {
            // the id of an earlier INSERT is never the id of this one
            $this->lastInsertId = null;
            // in the same batch, so that a trigger or another connection cannot come between
            $sql .= '; SELECT CAST(SCOPE_IDENTITY() AS BIGINT)';
        }

        $statement = sqlsrv_query($this->connection, $sql, $parameters);
        if ($statement === false) {
            throw SqlServerException::fromLastError();
        }

        try {
            $rowCount = max(0, (int)sqlsrv_rows_affected($statement));
            $names = array_map(
                static fn (array $field): string => $columnNames[$field['Name']] ?? (string)$field['Name'],
                array_values(sqlsrv_field_metadata($statement) ?: [])
            );
            // an INSERT has some with OUTPUT
            $rows = $names === [] ? [] : $this->readRows($statement);

            $lastRows = [];
            $insertCount = null;
            // an error in a later statement of the batch only shows when it is asked for
            while ($this->readNextResult($statement)) {
                // behind the rows of an OUTPUT comes a result without columns, the number of rows
                if ($isInsert && sqlsrv_num_fields($statement) > 0) {
                    $lastRows = $this->readRows($statement);
                } elseif ($isInsert && ($count = sqlsrv_rows_affected($statement)) !== false && $count >= 0) {
                    // the counts of a trigger come first, the one of the INSERT is the last
                    $insertCount = $count;
                }
            }

            if ($isInsert) {
                $id = $lastRows[0][0] ?? null;
                $this->lastInsertId = is_int($id) ? $id : null;
            }

            return new SqlServerResult($names, $rows, $insertCount ?? ($names === [] ? $rowCount : count($rows)));
        } finally {
            sqlsrv_free_stmt($statement);
        }
    }

    public function beginTransaction(): bool
    {
        $this->checkProcess();
        if (!sqlsrv_begin_transaction($this->connection)) {
            throw SqlServerException::fromLastError();
        }

        $this->endOfTransaction = null;
        try {
            $this->transactionId = $this->readTransactionId();
        } catch (SqlServerException $exception) {
            // without the id nobody would notice the end of the transaction
            sqlsrv_rollback($this->connection);

            throw $exception;
        }

        return true;
    }

    /**
     * Doctrine DBAL 3 passes an exception of the commit on as it is. It should be of the same kind as in a statement.
     *
     * @throws DriverException
     */
    public function commit(): bool
    {
        try {
            return $this->doCommit();
        } catch (SqlServerException $exception) {
            throw (new SqlServerExceptionConverter(new ExceptionConverter()))->convert($exception, null);
        }
    }

    private function doCommit(): bool
    {
        $this->checkProcess();
        if ($this->endOfTransaction !== null) {
            $exception = SqlServerException::transactionEnded($this->endOfTransaction);
            // for Doctrine the transaction is over after a COMMIT, also when it failed
            $this->rollBack();

            throw $exception;
        }

        if (!sqlsrv_commit($this->connection)) {
            throw SqlServerException::fromLastError();
        }

        $this->transactionId = null;

        return true;
    }

    public function rollBack(): bool
    {
        $this->checkProcess();
        $this->endOfTransaction = null;
        $this->transactionId = null;
        if (!sqlsrv_rollback($this->connection)) {
            throw SqlServerException::fromLastError();
        }

        return true;
    }

    /**
     * @return resource
     */
    public function getNativeConnection()
    {
        return $this->connection;
    }

    /**
     * Name of the identity column of a table, in lower case.
     */
    public function getIdentityColumn(string $table): ?string
    {
        if (array_key_exists($table, $this->identityColumns)) {
            return $this->identityColumns[$table];
        }

        $rows = $this->execute(
            'SELECT LOWER(name) FROM sys.identity_columns WHERE object_id = OBJECT_ID(?)',
            [$table],
            false
        )->fetchFirstColumn();
        if ($rows !== []) {
            // a table without one may get dropped and created again with one
            $this->identityColumns[$table] = (string)$rows[0];
        }

        return $this->identityColumns[$table] ?? null;
    }

    /**
     * Two processes on one connection would read each other's answers.
     */
    private function checkProcess(): void
    {
        if ($this->processId !== getmypid()) {
            throw SqlServerException::openedByAnotherProcess();
        }
    }

    /**
     * Some errors end the whole transaction, e.g. a deadlock or a text that is no number. The driver of Microsoft
     * then opens another one without a word, and a COMMIT would save only what came after the error.
     */
    private function isTransactionOpen(int $transactionId): bool
    {
        try {
            return $this->readTransactionId() === $transactionId;
        } catch (SqlServerException) {
            // the connection is lost, and the transaction with it
            return false;
        }
    }

    private function readTransactionId(): int
    {
        $statement = sqlsrv_query($this->connection, 'SELECT CURRENT_TRANSACTION_ID()');
        if ($statement === false) {
            throw SqlServerException::fromLastError();
        }

        try {
            $id = $this->readRows($statement)[0][0] ?? null;
        } finally {
            sqlsrv_free_stmt($statement);
        }

        return is_int($id) ? $id : throw new SqlServerException('SQL Server gave no id of the transaction.');
    }

    /**
     * @param resource $statement
     */
    private function readNextResult($statement): bool
    {
        $hasNext = sqlsrv_next_result($statement);
        if ($hasNext === false) {
            throw SqlServerException::fromLastError();
        }

        return $hasNext === true;
    }

    /**
     * @param resource $statement
     *
     * @return list<list<mixed>>
     */
    private function readRows($statement): array
    {
        $types = array_column(sqlsrv_field_metadata($statement) ?: [], 'Type');
        $rows = [];
        while (is_array($row = sqlsrv_fetch_array($statement, SQLSRV_FETCH_NUMERIC))) {
            foreach ($row as $index => $value) {
                if (is_resource($value)) {
                    $row[$index] = stream_get_contents($value);
                } elseif ($types[$index] === self::TYPE_BIGINT && is_string($value)) {
                    $row[$index] = (int)$value;
                }
            }
            $rows[] = array_values($row);
        }

        if ($row === false) {
            throw SqlServerException::fromLastError();
        }

        return $rows;
    }
}
