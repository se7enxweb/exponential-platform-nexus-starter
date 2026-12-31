<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\SqlServer;

use Doctrine\DBAL\Result;
use Doctrine\DBAL\Schema\Column;
use Doctrine\DBAL\Schema\Comparator;
use Doctrine\DBAL\Schema\ForeignKeyConstraint;
use Doctrine\DBAL\Schema\SQLServerSchemaManager as DoctrineSqlServerSchemaManager;
use Doctrine\DBAL\Types\StringType;
use Doctrine\DBAL\Types\Type;
use Doctrine\DBAL\Types\Types;
use Ibexa\DoctrineSchema\Database\DbPlatform\SqlServerDbPlatform;
use Ibexa\DoctrineSchema\Database\WantedTableComparator;

/**
 * Returns a table with the types it was made of. Doctrine returns a long text, which is NVARCHAR(MAX) here, as a
 * short one with the length -1.
 *
 * @internal
 */
final class SqlServerSchemaManager extends DoctrineSqlServerSchemaManager
{
    /** @see SqlServerDbPlatform */
    private const int INDEXED_TEXT_LENGTH = 840;

    public function createComparator(): Comparator
    {
        return new WantedTableComparator(
            $this->_platform,
            parent::createComparator(),
            WantedTableComparator::removeUpdateRules(...)
        );
    }

    /**
     * The statement of Doctrine DBAL 3 with the order of Doctrine DBAL 4. Without one, SQL Server may return tables and
     * columns in any order, and the same database could be exported in another order the next time.
     */
    protected function selectTableColumns(
        string $databaseName,
        ?string $tableName = null
    ): Result {
        // the table of the diagrams belongs to SQL Server
        $conditions = ["obj.type = 'U'", "obj.name != 'sysdiagrams'"];
        if ($tableName !== null) {
            $names = explode('.', $tableName, 2);
            $conditions[] = 'obj.name = ' . $this->_platform->quoteStringLiteral($names[1] ?? $names[0]);
            $conditions[] = 'scm.name = '
                . (isset($names[1]) ? $this->_platform->quoteStringLiteral($names[0]) : 'SCHEMA_NAME()');
        }

        return $this->_conn->executeQuery(sprintf(
            <<<'SQL'
                SELECT    obj.name AS table_name,
                          scm.name AS schema_name,
                          col.name,
                          type.name AS type,
                          col.max_length AS length,
                          ~col.is_nullable AS notnull,
                          def.definition AS [default],
                          col.scale,
                          col.precision,
                          col.is_identity AS autoincrement,
                          col.collation_name AS collation,
                          -- CAST avoids driver error for sql_variant type
                          CAST(prop.value AS NVARCHAR(MAX)) AS comment
                FROM      sys.columns AS col
                JOIN      sys.types AS type
                ON        col.user_type_id = type.user_type_id
                JOIN      sys.objects AS obj
                ON        col.object_id = obj.object_id
                JOIN      sys.schemas AS scm
                ON        obj.schema_id = scm.schema_id
                LEFT JOIN sys.default_constraints def
                ON        col.default_object_id = def.object_id
                AND       col.object_id = def.parent_object_id
                LEFT JOIN sys.extended_properties AS prop
                ON        obj.object_id = prop.major_id
                AND       col.column_id = prop.minor_id
                AND       prop.name = 'MS_Description'
                WHERE     %s
                ORDER BY  scm.name, obj.name, col.column_id
                SQL,
            implode(' AND ', $conditions)
        ));
    }

    /**
     * @param array<string, mixed> $tableColumn
     */
    protected function _getPortableTableColumnDefinition($tableColumn): Column
    {
        $column = parent::_getPortableTableColumnDefinition($tableColumn);
        if (
            $column->getType() instanceof StringType
            && in_array($column->getLength(), [-1, self::INDEXED_TEXT_LENGTH], true)
        ) {
            $column->setType(Type::getType(Types::TEXT))->setLength(null);
        }

        return $column;
    }

    /**
     * @param list<array<string, mixed>> $tableIndexes
     * @param string|null $tableName
     */
    protected function _getPortableTableIndexesList(
        $tableIndexes,
        $tableName = null
    ): array {
        foreach ($tableIndexes as $key => $row) {
            // what every index is unless it belongs to the primary key
            if (!$row['primary'] && $row['flags'] === 'nonclustered') {
                $tableIndexes[$key]['flags'] = null;
            }
        }

        return parent::_getPortableTableIndexesList($tableIndexes, $tableName);
    }

    /**
     * Doctrine DBAL 3 sorts by the position of the column only, the foreign keys of a table come in any order.
     *
     * @param list<array<string, mixed>> $tableForeignKeys
     */
    protected function _getPortableTableForeignKeysList($tableForeignKeys): array
    {
        usort(
            $tableForeignKeys,
            static fn (array $a, array $b): int => strcmp((string)$a['ForeignKey'], (string)$b['ForeignKey'])
        );

        return parent::_getPortableTableForeignKeysList($tableForeignKeys);
    }

    /**
     * @param array<string, mixed> $tableForeignKey
     */
    protected function _getPortableTableForeignKeyDefinition($tableForeignKey): ForeignKeyConstraint
    {
        // in the order the other databases have
        ksort($tableForeignKey['options']);

        return parent::_getPortableTableForeignKeyDefinition($tableForeignKey);
    }
}
