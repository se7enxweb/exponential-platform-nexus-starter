<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

use Closure;
use Doctrine\DBAL\Driver\API\OCI\ExceptionConverter;
use Doctrine\DBAL\Driver\ServerInfoAwareConnection;
use Doctrine\DBAL\Exception\DriverException;
use Doctrine\DBAL\ParameterType;
use Throwable;

/**
 * @internal
 */
final class OracleConnection implements ServerInfoAwareConnection
{
    private const int ERROR_SEQUENCE_NOT_USED = 8002;

    private const int ERROR_NO_SEQUENCE = 2289;

    private bool $isInTransaction = false;

    private ?string $lastInsertTable = null;

    /** @var array<string, string|null> sequence per table */
    private array $sequences = [];

    /**
     * @param resource $connection
     */
    public function __construct(
        private readonly mixed $connection,
        private readonly OracleSqlTranslator $translator,
    ) {}

    /**
     * A persistent session outlives this object, and with it an open transaction and its locks.
     */
    public function __destruct()
    {
        if ($this->isInTransaction) {
            @oci_rollback($this->connection);
        }
    }

    public function getServerVersion(): string
    {
        $version = @oci_server_version($this->connection);
        if ($version === false) {
            throw OracleException::fromResource($this->connection);
        }

        // the banner of 18c and later has the full version in a second line
        preg_match_all('/\b\d+(?:\.\d+){3,}\b/', $version, $matches);
        $fullVersion = end($matches[0]);

        return $fullVersion === false ? $version : $fullVersion;
    }

    public function prepare(string $sql): OracleStatement
    {
        return new OracleStatement($this, $sql, $this->translator->translate($sql));
    }

    /**
     * The statement for tables where a long text (CLOB) is compared, sorted or grouped. Oracle refuses such a
     * statement before it does anything, so only then the columns are looked up.
     */
    public function translateLongTexts(string $sql): ?OracleSql
    {
        $columns = [];
        $rows = $this->query(
            "SELECT TABLE_NAME, COLUMN_NAME FROM USER_TAB_COLUMNS WHERE DATA_TYPE IN ('CLOB', 'NCLOB')"
        );
        while (($row = $rows->fetchNumeric()) !== false) {
            $columns[strtoupper((string)$row[0])][strtoupper((string)$row[1])] = true;
        }

        return $columns === [] ? null : $this->translator->translate($sql, $columns);
    }

    /**
     * Runs several statements that stand for one: either all of them are done or none.
     *
     * @template T
     *
     * @param Closure(): T $statements
     *
     * @return T
     */
    public function executeTogether(Closure $statements): mixed
    {
        if (!$this->isInTransaction) {
            $this->beginTransaction();
            try {
                $result = $statements();
                $this->doCommit();

                return $result;
            } catch (Throwable $e) {
                $this->rollBack();

                throw $e;
            }
        }

        $this->exec('SAVEPOINT DS_TOGETHER');
        try {
            return $statements();
        } catch (Throwable $e) {
            $this->exec('ROLLBACK TO SAVEPOINT DS_TOGETHER');

            throw $e;
        }
    }

    public function query(string $sql): OracleResult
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
        return "'" . str_replace("'", "''", (string)$value) . "'";
    }

    public function exec(string $sql): int
    {
        return $this->prepare($sql)->execute()->rowCount();
    }

    /**
     * The id the last INSERT got from its table's sequence, whoever created the table and whatever the sequence is called.
     *
     * @param string|null $name the sequence of another database, unknown here
     */
    public function lastInsertId($name = null): int
    {
        $table = $this->lastInsertTable;
        if ($table === null) {
            throw OracleException::noIdentityValue();
        }

        $isKnown = isset($this->sequences[$table]);
        try {
            return $this->getCurrentValue($this->getSequence($table));
        } catch (OracleException $e) {
            if (!$isKnown || $e->getCode() !== self::ERROR_NO_SEQUENCE) {
                throw $e;
            }
        }

        // the table was created again since, and has another sequence now
        unset($this->sequences[$table]);

        return $this->getCurrentValue($this->getSequence($table));
    }

    private function getCurrentValue(?string $sequence): int
    {
        if ($sequence === null) {
            throw OracleException::noIdentityValue();
        }

        try {
            return (int)$this->query(sprintf('SELECT "%s".CURRVAL FROM DUAL', $sequence))->fetchOne();
        } catch (OracleException $e) {
            throw $e->getCode() === self::ERROR_SEQUENCE_NOT_USED ? OracleException::noIdentityValue($e) : $e;
        }
    }

    public function rememberInsert(string $table): void
    {
        $this->lastInsertTable = $table;
    }

    public function getExecutionMode(): int
    {
        return $this->isInTransaction ? OCI_NO_AUTO_COMMIT : OCI_COMMIT_ON_SUCCESS;
    }

    public function beginTransaction(): bool
    {
        $this->isInTransaction = true;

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
        } catch (OracleException $exception) {
            throw (new OracleExceptionConverter(new ExceptionConverter()))->convert($exception, null);
        }
    }

    private function doCommit(): bool
    {
        try {
            if (!@oci_commit($this->connection)) {
                throw OracleException::fromResource($this->connection);
            }

            return true;
        } finally {
            $this->isInTransaction = false;
        }
    }

    public function rollBack(): bool
    {
        try {
            if (!@oci_rollback($this->connection)) {
                throw OracleException::fromResource($this->connection);
            }

            return true;
        } finally {
            $this->isInTransaction = false;
        }
    }

    /**
     * @return resource
     */
    public function getNativeConnection()
    {
        return $this->connection;
    }

    /**
     * Tables of the repository have an identity column, tables of Exponential a trigger that uses a sequence.
     */
    private function getSequence(string $table): ?string
    {
        if (array_key_exists($table, $this->sequences)) {
            return $this->sequences[$table];
        }

        $statement = @oci_parse(
            $this->connection,
            <<<'SQL'
                SELECT SEQUENCE_NAME, 1 AS POSITION FROM USER_TAB_IDENTITY_COLS WHERE TABLE_NAME = :table_name
                UNION ALL
                -- the trigger that gives the new row a value comes before one that only reads it, for a log for example
                SELECT D.REFERENCED_NAME,
                       CASE WHEN EXISTS (
                           SELECT 1 FROM USER_TRIGGER_COLS C
                            WHERE C.TRIGGER_NAME = T.TRIGGER_NAME AND C.COLUMN_USAGE LIKE '%NEW%OUT%'
                       ) THEN 2 ELSE 3 END
                  FROM USER_TRIGGERS T
                  JOIN USER_DEPENDENCIES D
                    ON D.NAME = T.TRIGGER_NAME AND D.TYPE = 'TRIGGER' AND D.REFERENCED_TYPE = 'SEQUENCE'
                       AND D.REFERENCED_OWNER = USER
                 WHERE T.TABLE_NAME = :table_name AND T.TRIGGERING_EVENT LIKE '%INSERT%'
                 ORDER BY 2, 1
                SQL
        );
        if ($statement === false) {
            throw OracleException::fromResource($this->connection);
        }

        if (
            !@oci_bind_by_name($statement, ':table_name', $table)
            || !@oci_execute($statement, $this->getExecutionMode())
        ) {
            throw OracleException::fromResource($statement);
        }

        $row = oci_fetch_row($statement);
        $sequence = $row === false ? null : (string)$row[0];
        if ($sequence !== null) {
            $this->sequences[$table] = $sequence;
        }

        return $sequence;
    }
}
