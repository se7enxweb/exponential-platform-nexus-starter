<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineMigrations\Generator;

use DateTimeImmutable;
use DateTimeInterface;
use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\ParameterType;
use Doctrine\DBAL\Platforms\OraclePlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Platforms\SQLServerPlatform;
use Doctrine\DBAL\Types\Type;
use Doctrine\Migrations\Generator\FileBuilder;
use Doctrine\Migrations\Query\Query;
use InvalidArgumentException;
use Stringable;

/**
 * Builds the file of "--write-sql" so that it can be run by hand: values stand in the statements, and nothing but
 * comments is added.
 */
final class SqlFileBuilder implements FileBuilder
{
    public function __construct(private readonly Connection $connection)
    {
    }

    /**
     * @param array<string, Query[]> $queriesByVersion
     */
    public function buildMigrationFile(
        array $queriesByVersion,
        string $direction,
        ?DateTimeInterface $now = null,
    ): string {
        $file = sprintf(
            "-- Platform migrations (%s), written on %s\n",
            $direction,
            ($now ?? new DateTimeImmutable())->format('Y-m-d H:i:s'),
        );
        if (count($queriesByVersion) > 1) {
            $file .= "-- This file covers several migrations. One that depends on the result of an earlier one may be missing.\n"
                . "-- On a new database run \"migrate\", or apply one migration at a time with \"migrate next\".\n";
        }
        foreach (array_keys(array_filter($queriesByVersion, static fn (array $queries): bool => $queries === [])) as $version) {
            $file .= sprintf("-- Not in this file, because it had nothing to do: %s\n", $version);
        }

        foreach (array_filter($queriesByVersion) as $version => $queries) {
            $file .= sprintf("\n-- Version %s\n", $version);
            foreach ($queries as $query) {
                $file .= $this->end($this->insertValues((string)$version, $query)) . "\n";
            }
        }

        return $file;
    }

    private function end(string $sql): string
    {
        // SQL*Plus runs a PL/SQL block at a line with a slash.
        if ($this->connection->getDatabasePlatform() instanceof OraclePlatform && str_ends_with(rtrim($sql), ';')) {
            return rtrim($sql) . "\n/";
        }

        $sql = rtrim($sql, "; \n\r\t");
        $lastLine = substr((string)strrchr("\n" . $sql, "\n"), 1);

        // A semicolon behind a comment would belong to the comment.
        return $sql . (strpos($lastLine, '--') === false ? ';' : "\n;");
    }

    private function insertValues(string $version, Query $query): string
    {
        $sql = $query->getStatement();
        if ($query->getParameters() === []) {
            return $sql;
        }

        $types = $query->getTypes();
        $values = [];
        $position = 0;
        foreach ($query->getParameters() as $key => $value) {
            $placeholder = is_int($key) ? $position++ : ':' . ltrim($key, ':');
            $values[$placeholder] = [$value, $types[$key] ?? null];
        }

        // Finds the placeholders by the rules that count when Doctrine runs the statement.
        $inserter = new ValueInserter($values, $this->toLiteral(...));
        $this->connection->getDatabasePlatform()->createSQLParser()->parse($sql, $inserter);

        $result = $inserter->getSql();
        if ($result === null) {
            throw new InvalidArgumentException(sprintf(
                'No SQL file is written: version "%s" has a statement with %d value(s) that do not match its placeholders: %s',
                $version,
                count($values),
                $sql,
            ));
        }

        return $result;
    }

    /**
     * Writes a value so that the database gets the same as from Doctrine, which sends every value without a type as a text.
     */
    private function toLiteral(mixed $value, mixed $type): string
    {
        if (is_array($value) && $type instanceof ArrayParameterType) {
            $elementType = ArrayParameterType::toElementParameterType($type);

            return $value === [] ? 'NULL' : implode(', ', array_map(
                fn (mixed $item): string => $this->toLiteral($item, $elementType),
                $value,
            ));
        }

        $platform = $this->connection->getDatabasePlatform();
        if (is_string($type)) {
            $type = Type::getType($type);
        }
        if ($type instanceof Type) {
            $value = $type->convertToDatabaseValue($value, $platform);
            $type = $type->getBindingType();
        }
        if (is_resource($value)) {
            $value = stream_get_contents($value);
        }
        if ($value === null || $type === ParameterType::NULL) {
            return 'NULL';
        }
        if (!is_scalar($value) && !$value instanceof Stringable) {
            throw new InvalidArgumentException('A value of this type cannot be written into an SQL file.');
        }

        $text = (string)$value;

        return match ($type) {
            ParameterType::BINARY, ParameterType::LARGE_OBJECT => $this->toBinaryLiteral($text),
            // A word on PostgreSQL, a number elsewhere.
            ParameterType::BOOLEAN => $platform instanceof PostgreSQLPlatform ? ($value ? 'true' : 'false') : ($value ? '1' : '0'),
            // PostgreSQL derives the type of a quoted number from its place, as it does for a value sent by Doctrine.
            ParameterType::INTEGER => $platform instanceof PostgreSQLPlatform ? $this->quote($text) : (string)(int)$text,
            default => $this->quote($text),
        };
    }

    private function quote(string $text): string
    {
        $platform = $this->connection->getDatabasePlatform();
        if ($platform instanceof SQLitePlatform && strpos($text, "\0") !== false) {
            // A quoted text would end at the null character.
            return sprintf("CAST(X'%s' AS TEXT)", bin2hex($text));
        }
        if ($platform instanceof SQLServerPlatform) {
            return 'N' . $this->connection->quote($text);
        }

        return $this->connection->quote($text);
    }

    private function toBinaryLiteral(string $bytes): string
    {
        $platform = $this->connection->getDatabasePlatform();
        $hex = bin2hex($bytes);

        return match (true) {
            $platform instanceof PostgreSQLPlatform => sprintf("'\\x%s'::bytea", $hex),
            $platform instanceof OraclePlatform => sprintf("HEXTORAW('%s')", $hex),
            $platform instanceof SQLServerPlatform => '0x' . $hex,
            default => sprintf("X'%s'", $hex),
        };
    }
}
