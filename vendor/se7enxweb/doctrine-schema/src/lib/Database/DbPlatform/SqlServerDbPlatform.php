<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\DbPlatform;

use Doctrine\Common\EventManager;
use Doctrine\DBAL\Configuration;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\SQLServerPlatform;
use Doctrine\DBAL\Schema\ForeignKeyConstraint;
use Doctrine\DBAL\Schema\Identifier;
use Doctrine\DBAL\Schema\Index;
use Doctrine\DBAL\Types\TextType;
use Ibexa\DoctrineSchema\Database\SqlServer\SqlServerMiddleware;
use Ibexa\DoctrineSchema\Database\SqlServer\SqlServerSchemaManager;

/**
 * SQL Server 2017 and later, Azure SQL Database and Azure SQL Managed Instance.
 *
 * - Every text is Unicode.
 * - A text that is part of an index or a key has a length, since NVARCHAR(MAX) cannot be indexed.
 *
 * @internal
 */
final class SqlServerDbPlatform extends SQLServerPlatform implements DbPlatformInterface
{
    /** An index takes 1,700 bytes; this leaves room for the numbers beside the text. */
    private const string INDEXED_TEXT_TYPE = 'NVARCHAR(840)';

    public function createSchemaManager(Connection $connection): SqlServerSchemaManager
    {
        return new SqlServerSchemaManager($connection, $this);
    }

    public function getDriverName(): string
    {
        return 'sqlsrv';
    }

    public function configure(Configuration $dbalConfiguration): void
    {
        $dbalConfiguration->setMiddlewares([new SqlServerMiddleware(), ...$dbalConfiguration->getMiddlewares()]);
    }

    public function addEventSubscribers(EventManager $eventManager): void
    {
        // nothing to listen to
    }

    public function getClobTypeDeclarationSQL(array $column): string
    {
        return 'NVARCHAR(MAX)';
    }

    /**
     * SQL Server allows one cascading path between two tables (error 1785). The ids of the repository never change,
     * so the path of an update is the one to do without.
     */
    public function getAdvancedForeignKeyOptionsSQL(ForeignKeyConstraint $foreignKey): string
    {
        if (!$foreignKey->hasOption('onDelete')) {
            return '';
        }

        $action = $this->getForeignKeyReferentialActionSQL($foreignKey->getOption('onDelete'));

        return ' ON DELETE ' . $action;
    }

    /**
     * FETCH takes no 0. Every other database answers LIMIT 0 with no row.
     *
     * @param string $query
     * @param int|null $limit
     * @param int $offset
     */
    protected function doModifyLimitQuery(
        $query,
        $limit,
        $offset
    ): string {
        return $limit === 0
            ? parent::doModifyLimitQuery($query, 1, PHP_INT_MAX)
            : parent::doModifyLimitQuery($query, $limit, $offset);
    }

    /**
     * @param string $name
     * @param array<string, array<string, mixed>> $columns
     * @param array<string, mixed> $options
     *
     * @return list<string>
     */
    protected function _getCreateTableSQL(
        $name,
        array $columns,
        array $options = []
    ): array {
        $indexedColumns = array_fill_keys(array_map($this->normalizeName(...), $options['primary'] ?? []), true);
        /** @var Index $index */
        foreach ($options['indexes'] ?? [] as $index) {
            $indexedColumns += array_fill_keys(array_map($this->normalizeName(...), $index->getColumns()), true);
        }

        foreach ($columns as $key => $column) {
            if (
                isset($indexedColumns[$this->normalizeName($column['name'])])
                && ($column['type'] ?? null) instanceof TextType
                && !isset($column['columnDefinition'])
            ) {
                $columns[$key]['columnDefinition'] = self::INDEXED_TEXT_TYPE
                    . (empty($column['notnull']) ? ' NULL' : ' NOT NULL');
            }
        }

        return array_values(parent::_getCreateTableSQL($name, $columns, $options));
    }

    private function normalizeName(string $name): string
    {
        return strtolower((new Identifier($name))->getName());
    }
}
