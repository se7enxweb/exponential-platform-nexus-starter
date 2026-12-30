<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Database\Capabilities;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Platforms\SQLServerPlatform;
use Ibexa\Contracts\DoctrineSchema\Database\DatabasePlatformName;

final class SqlServerCapabilities extends AbstractDatabaseCapabilities
{
    /**
     * The table of the file cluster has the names of the one on Oracle.
     */
    public const array EXPONENTIAL_COLUMN_NAMES = [
        'ezdfsfile' => ['size' => 'filesize'],
    ];

    public function getName(): DatabasePlatformName
    {
        return DatabasePlatformName::SQLServer;
    }

    public function supportsPlatform(AbstractPlatform $platform): bool
    {
        return $platform instanceof SQLServerPlatform;
    }

    public function getSqlLexicalRules(): SqlLexicalRules
    {
        return new SqlLexicalRules(identifierQuotes: ['"' => '"', '[' => ']'], nestedComments: true);
    }

    public function getExponentialColumnNames(): array
    {
        return self::EXPONENTIAL_COLUMN_NAMES;
    }

    public function getRandomExpression(?int $seed): string
    {
        return 'NEWID()';
    }

    public function getJsonTextExpression(
        string $document,
        string $key
    ): string {
        return sprintf('JSON_VALUE(%s, CONCAT(\'$."\', %s, \'"\'))', $document, $key);
    }

    public function getForeignKeyChecksSql(bool $enabled): string
    {
        return sprintf(
            <<<'SQL'
                DECLARE @sql NVARCHAR(MAX) = N'';
                SELECT @sql += N'ALTER TABLE ' + QUOTENAME(OBJECT_SCHEMA_NAME(parent_object_id)) + N'.'
                    + QUOTENAME(OBJECT_NAME(parent_object_id)) + N' %s CONSTRAINT ' + QUOTENAME(name) + N';'
                  FROM sys.foreign_keys;
                EXEC sp_executesql @sql
                SQL,
            $enabled ? 'WITH CHECK CHECK' : 'NOCHECK'
        );
    }

    /**
     * The next id of a table that never had a row is the counter itself, otherwise the one behind it.
     */
    public function resetIdCounters(Connection $connection): void
    {
        $columns = $connection->fetchAllAssociative(
            'SELECT QUOTENAME(OBJECT_SCHEMA_NAME(c.object_id)) + \'.\' + QUOTENAME(t.name) AS table_name,'
            . ' QUOTENAME(c.name) AS column_name, CAST(c.last_value AS BIGINT) AS last_id'
            . ' FROM sys.identity_columns c JOIN sys.tables t ON t.object_id = c.object_id'
        );
        foreach ($columns as $column) {
            $lastId = (int)$connection->fetchOne(sprintf(
                'SELECT COALESCE(MAX(%s), 0) FROM %s',
                $column['column_name'],
                $column['table_name']
            ));
            $counter = $column['last_id'] === null ? $lastId + 1 : $lastId;
            if ($column['last_id'] !== null && (int)$column['last_id'] === $counter) {
                continue;
            }

            $connection->executeStatement(sprintf(
                'DBCC CHECKIDENT (%s, RESEED, %d) WITH NO_INFOMSGS',
                $connection->quote((string)$column['table_name']),
                $counter
            ));
        }
    }
}
