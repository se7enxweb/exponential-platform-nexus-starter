<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\SqlServer;

use Doctrine\DBAL\Driver\Statement;
use Doctrine\DBAL\ParameterType;
use Ibexa\DoctrineSchema\Database\Sql\BoundValuesTrait;

/**
 * @internal
 */
final class SqlServerStatement implements Statement
{
    use BoundValuesTrait;

    /** SQL Server takes 2,100 parameters, and the extension needs some of its own. */
    private const int MAX_PARAMETERS = 2000;

    /** @var array<int|string, array{int|string|null, int}> */
    private array $values = [];

    public function __construct(
        private readonly SqlServerConnection $connection,
        private readonly SqlServerSql $sql,
    ) {}

    /**
     * @param array<int|string, mixed>|null $params
     */
    public function execute($params = null): SqlServerResult
    {
        $this->setValuesOfExecution($params);

        $insert = $this->sql->insert;
        $identity = $insert === null ? null : $this->connection->getIdentityColumn($insert->table);
        $position = $identity === null || $insert === null ? false : array_search($identity, $insert->columns, true);
        if ($insert === null || $position === false) {
            return $this->run($this->sql->parts);
        }

        if ($insert->values !== null && $this->isNull($insert->values[$position])) {
            // SQL Server takes no NULL here, the column has to be left out
            return $this->run($insert->getPartsWithout($position));
        }

        $this->connection->query(sprintf('SET IDENTITY_INSERT %s ON', $insert->table));
        try {
            $result = $this->run($this->sql->parts);
        } catch (SqlServerException $exception) {
            try {
                $this->connection->query(sprintf('SET IDENTITY_INSERT %s OFF', $insert->table));
            } catch (SqlServerException) {
                // the caller has to see why the INSERT failed
            }

            throw $exception;
        }
        $this->connection->query(sprintf('SET IDENTITY_INSERT %s OFF', $insert->table));

        return $result;
    }

    private function setValue(
        int|string $param,
        mixed $value,
        int $type
    ): void {
        $key = is_int($param) ? $param : ltrim($param, ':');

        $this->values[$key] = [$this->normalizeValue($value, $type), $type];
    }

    /**
     * @param list<string|SqlServerParameter> $value
     */
    private function isNull(array $value): bool
    {
        if (count($value) !== 1) {
            return false;
        }

        return $value[0] instanceof SqlServerParameter
            ? isset($this->values[$value[0]->key]) && $this->values[$value[0]->key][0] === null
            : strtoupper($value[0]) === 'NULL';
    }

    /**
     * @param list<string|SqlServerParameter> $parts
     */
    private function run(array $parts): SqlServerResult
    {
        $count = count(array_filter($parts, static fn ($part): bool => $part instanceof SqlServerParameter));
        // the first values of a longer list go into the statement itself
        $surplus = max(0, $count - self::MAX_PARAMETERS);

        $sql = '';
        $parameters = [];
        foreach ($parts as $part) {
            if (is_string($part)) {
                $sql .= $part;
                continue;
            }

            if (!isset($this->values[$part->key])) {
                throw new SqlServerException(sprintf('No value for parameter "%s".', $part->key));
            }

            [$value, $type] = $this->values[$part->key];
            if ($surplus > 0) {
                $sql .= $this->createLiteral($value, $type);
                --$surplus;
                continue;
            }

            $sql .= '?';
            $parameters[] = $this->createParameter($value, $type);
        }

        return $this->connection->execute($sql, $parameters, $this->sql->isInsert, $this->sql->columnNames);
    }

    private function createLiteral(
        int|string|null $value,
        int $type
    ): string {
        return match (true) {
            $value === null => 'NULL',
            // two minus signs in a row would start a comment
            is_int($value) => $value < 0 ? sprintf('(%d)', $value) : (string)$value,
            $type === ParameterType::LARGE_OBJECT, $type === ParameterType::BINARY => '0x' . bin2hex($value),
            default => SqlServerLiteral::fromText($value),
        };
    }

    private function createParameter(
        int|string|null $value,
        int $type
    ): mixed {
        return match ($type) {
            ParameterType::LARGE_OBJECT, ParameterType::BINARY => [
                $value,
                SQLSRV_PARAM_IN,
                sqlsrv_phptype_string(SQLSRV_ENC_BINARY),
                sqlsrv_sqltype_varbinary('max'),
            ],
            default => $value,
        };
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

        return is_float($value) ? var_export($value, true) : (string)$value;
    }
}
