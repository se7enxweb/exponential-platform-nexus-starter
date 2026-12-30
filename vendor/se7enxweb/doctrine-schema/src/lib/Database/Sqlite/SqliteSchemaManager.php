<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Sqlite;

use Doctrine\DBAL\Schema\Column;
use Doctrine\DBAL\Schema\SQLiteSchemaManager as DoctrineSqliteSchemaManager;

/**
 * Reads a database that has full-text tables, or columns without a type.
 *
 * SQLite allows a column without a type, and Doctrine fails on the first one, in whatever table it is. The tables of a
 * full-text index have such columns, and those of SQLite's own statistics. The Exponential kernel has a full-text index
 * for its audit log.
 *
 * Virtual tables, the tables SQLite keeps their content in, and SQLite's own tables are no part of the schema: Doctrine
 * cannot describe them, and a comparison must never lead to a statement that drops or changes them. Their names are
 * still listed, so whoever asks whether such a table exists gets the right answer.
 *
 * @internal
 */
final class SqliteSchemaManager extends DoctrineSqliteSchemaManager
{
    /**
     * What SQLite appends to the name of a virtual table for the tables with its content, by module.
     */
    private const array CONTENT_TABLES = [
        'fts3' => ['content', 'docsize', 'segdir', 'segments', 'stat'],
        'fts4' => ['content', 'docsize', 'segdir', 'segments', 'stat'],
        'fts5' => ['config', 'content', 'data', 'docsize', 'idx'],
        'rtree' => ['node', 'parent', 'rowid'],
        'rtree_i32' => ['node', 'parent', 'rowid'],
        'geopoly' => ['node', 'parent', 'rowid'],
    ];

    /**
     * As {@see introspectSchema()} reads them; Doctrine's own method has another reader, which fails on such a column.
     */
    public function introspectTables(): array
    {
        return $this->listTables();
    }

    protected function fetchTableColumnsByTable(string $databaseName): array
    {
        $names = $this->findTablesOfSqlite();

        return array_filter(
            parent::fetchTableColumnsByTable($databaseName),
            static fn (int | string $name): bool => !isset($names[strtolower((string)$name)])
                && !str_starts_with(strtolower((string)$name), 'sqlite_'),
            ARRAY_FILTER_USE_KEY
        );
    }

    /**
     * SQLite treats a column without a type like one of the type BLOB: it stores every value as it is.
     *
     * @see https://www.sqlite.org/datatype3.html#determination_of_column_affinity
     */
    protected function _getPortableTableColumnDefinition(array $tableColumn): Column
    {
        if ($tableColumn['type'] === '') {
            $tableColumn['type'] = 'BLOB';
        }

        return parent::_getPortableTableColumnDefinition($tableColumn);
    }

    /**
     * @return array<string, true> the virtual tables and those with their content, by name in lower case
     */
    private function findTablesOfSqlite(): array
    {
        $names = [];
        $tables = $this->connection->fetchAllKeyValue(
            "SELECT name, sql FROM sqlite_master WHERE type = 'table' AND sql LIKE 'CREATE VIRTUAL TABLE%'"
        );
        foreach ($tables as $name => $sql) {
            $name = strtolower((string)$name);
            $names[$name] = true;
            $module = preg_match('/\bUSING\s+["`\[]?(\w+)/i', $sql, $matches) === 1 ? strtolower($matches[1]) : '';
            foreach (self::CONTENT_TABLES[$module] ?? [] as $suffix) {
                $names[$name . '_' . $suffix] = true;
            }
        }

        return $names;
    }
}
