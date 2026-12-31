<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

use Doctrine\DBAL\Driver\Statement;
use Doctrine\DBAL\ParameterType;
use Ibexa\DoctrineSchema\Database\Sql\BoundValuesTrait;

/**
 * @internal
 */
final class OracleStatement implements Statement
{
    use BoundValuesTrait;

    /** Longest text Oracle takes as a text; a longer one travels as a CLOB. */
    private const int MAX_TEXT_BYTES = 4000;

    /** The columns compared, sorted or grouped are a CLOB. */
    private const array LONG_TEXT_ERRORS = [932, 22848];

    /** With 2,015 or more, oci8 gives back texts longer than 2,015 characters cut short, without an error. */
    private const int MAX_LOB_PREFETCH = 2000;

    /** @var array<int|string, array{int|string|null, int}> */
    private array $values = [];

    public function __construct(
        private readonly OracleConnection $connection,
        private readonly string $originalSql,
        private OracleSql $sql,
    ) {}

    /**
     * @param array<int|string, mixed>|null $params
     */
    public function execute($params = null): OracleResult
    {
        $this->setValuesOfExecution($params);

        try {
            return $this->executeRows();
        } catch (OracleException $e) {
            $sql = in_array($e->getCode(), self::LONG_TEXT_ERRORS, true)
                ? $this->connection->translateLongTexts($this->originalSql)
                : null;
            if ($sql === null) {
                throw $e;
            }
        }

        $this->sql = $sql;

        return $this->executeRows();
    }

    private function setValue(
        int|string $param,
        mixed $value,
        int $type
    ): void {
        $key = is_int($param) ? $param : ltrim($param, ':');

        $this->values[$key] = [$this->normalizeValue($value, $type), $type];
    }

    private function executeRows(): OracleResult
    {
        if ($this->sql->furtherRows === []) {
            return $this->executeSql($this->sql);
        }

        return $this->connection->executeTogether(function (): OracleResult {
            $result = $this->executeSql($this->sql, 0);
            foreach ($this->sql->furtherRows as $row) {
                $result = $this->executeSql($row, $result->rowCount());
            }

            return $result;
        });
    }

    /**
     * @param int|null $rowsBefore rows the statements before have written, when several stand for one
     */
    private function executeSql(
        OracleSql $sql,
        ?int $rowsBefore = null
    ): OracleResult {
        $texts = $this->getTexts();
        $native = $this->connection->getNativeConnection();
        $statement = @oci_parse($native, $sql->toSql($texts));
        if ($statement === false) {
            throw OracleException::fromResource($native);
        }

        if ((int)ini_get('oci8.prefetch_lob_size') > self::MAX_LOB_PREFETCH) {
            oci_set_prefetch_lob($statement, self::MAX_LOB_PREFETCH);
        }

        $bound = [];
        $lobs = [];
        try {
            foreach ($sql->getBindNames($texts) as $key => $name) {
                if (!isset($this->values[$key])) {
                    // Oracle names the missing one (ORA-01008)
                    continue;
                }

                [$value, $type] = $this->values[$key];
                $bound[$name] = $value;
                $sqlType = SQLT_CHR;
                if (is_int($value)) {
                    $sqlType = SQLT_INT;
                } elseif (is_string($value) && $value !== '') {
                    if ($type === ParameterType::LARGE_OBJECT) {
                        $sqlType = OCI_B_BLOB;
                    } elseif ($type === ParameterType::BINARY) {
                        $sqlType = SQLT_BIN;
                    } elseif (strlen($value) > self::MAX_TEXT_BYTES) {
                        $sqlType = OCI_B_CLOB;
                    }

                    if ($sqlType === OCI_B_BLOB || $sqlType === OCI_B_CLOB) {
                        $lob = oci_new_descriptor($native, OCI_D_LOB);
                        if ($lob === null) {
                            throw OracleException::fromResource($native);
                        }
                        $bound[$name] = $lobs[] = $lob;
                        // without the check, an empty or a shorter text would be saved
                        if (!@$lob->writeTemporary($value, $sqlType === OCI_B_BLOB ? OCI_TEMP_BLOB : OCI_TEMP_CLOB)) {
                            throw OracleException::fromResource($native);
                        }
                    }
                }

                if (!@oci_bind_by_name($statement, ':' . $name, $bound[$name], -1, $sqlType)) {
                    throw OracleException::fromResource($statement);
                }
            }

            if (!@oci_execute($statement, $this->connection->getExecutionMode())) {
                throw OracleException::fromResource($statement);
            }
        } finally {
            foreach ($lobs as $lob) {
                @$lob->free();
            }
        }

        if ($sql->insertTable !== null) {
            $this->connection->rememberInsert($sql->insertTable);
        }

        return new OracleResult(
            $statement,
            $sql->columnNames,
            $sql->readsDictionary,
            $rowsBefore === null ? null : $rowsBefore + (int)oci_num_rows($statement),
        );
    }

    /**
     * @return array<int|string, string>
     */
    private function getTexts(): array
    {
        $texts = [];
        foreach ($this->values as $key => [$value, $type]) {
            $isText = $type === ParameterType::STRING || $type === ParameterType::ASCII;
            // the dictionary has no empty texts
            if ($value === '' || ($isText && is_string($value) && !$this->sql->readsDictionary)) {
                $texts[$key] = $value;
            }
        }

        return $texts;
    }

    private function normalizeValue(
        mixed $value,
        int $type
    ): int|string|null {
        if ($value === null) {
            return null;
        }

        if (is_bool($value) || is_int($value)) {
            return (int)$value;
        }

        if (is_resource($value)) {
            return (string)stream_get_contents($value);
        }

        if (($type === ParameterType::INTEGER || $type === ParameterType::BOOLEAN) && is_numeric($value)) {
            // PHP would cut a longer number to the largest one it knows
            return is_string($value) && preg_match('/^[+-]?\d+$/D', $value) === 1 && !is_int($value + 0)
                ? $value
                : (int)$value;
        }

        $text = is_float($value) ? var_export($value, true) : (string)$value;

        // the dictionary keeps names in capitals
        return $this->sql->readsDictionary && preg_match('/^[a-z][a-z0-9_$#]*$/D', $text) === 1
            ? strtoupper($text)
            : $text;
    }
}
