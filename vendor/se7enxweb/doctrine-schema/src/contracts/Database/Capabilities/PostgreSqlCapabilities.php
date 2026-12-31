<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Database\Capabilities;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Ibexa\Contracts\DoctrineSchema\Database\DatabasePlatformName;

final class PostgreSqlCapabilities extends AbstractDatabaseCapabilities
{
    public function getName(): DatabasePlatformName
    {
        return DatabasePlatformName::PostgreSQL;
    }

    public function supportsPlatform(AbstractPlatform $platform): bool
    {
        return $platform instanceof PostgreSQLPlatform;
    }

    public function getSqlLexicalRules(): SqlLexicalRules
    {
        return new SqlLexicalRules(escapeStrings: true, dollarQuotes: true, nestedComments: true);
    }

    public function getSequenceNextValueExpression(string $sequenceName): string
    {
        return sprintf('NEXTVAL(\'%s\')', $sequenceName);
    }

    public function getRandomExpression(?int $seed): string
    {
        return 'random()';
    }

    public function getJsonTextExpression(
        string $document,
        string $key
    ): string {
        return sprintf('%s ->> %s', $document, $key);
    }

    public function getEmptyTablesSql(array $quotedTableNames): array
    {
        return $quotedTableNames === []
            ? []
            : ['TRUNCATE TABLE ' . implode(', ', $quotedTableNames) . ' CASCADE'];
    }

    public function resetIdCounters(Connection $connection): void
    {
        $platform = $connection->getDatabasePlatform();
        $sequences = $connection->fetchAllAssociative(
            "SELECT seq.relname AS sequence_name, tab.relname AS table_name, attr.attname AS column_name
               FROM pg_class seq
               JOIN pg_depend dep ON dep.objid = seq.oid AND dep.deptype IN ('a', 'i')
               JOIN pg_class tab ON tab.oid = dep.refobjid
               JOIN pg_attribute attr ON attr.attrelid = tab.oid AND attr.attnum = dep.refobjsubid
               JOIN pg_namespace ns ON ns.oid = seq.relnamespace
              WHERE seq.relkind = 'S' AND ns.nspname = current_schema()"
        );

        foreach ($sequences as $sequence) {
            $connection->executeStatement(sprintf(
                'SELECT setval(%s, COALESCE((SELECT MAX(%s) FROM %s), 0) + 1, false)',
                $connection->quote((string) $sequence['sequence_name']),
                $platform->quoteSingleIdentifier((string) $sequence['column_name']),
                $platform->quoteSingleIdentifier((string) $sequence['table_name'])
            ));
        }
    }
}
