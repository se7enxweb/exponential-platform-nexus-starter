<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

use Doctrine\DBAL\Schema\Column;
use Doctrine\DBAL\Schema\Comparator;
use Doctrine\DBAL\Schema\ForeignKeyConstraint;
use Doctrine\DBAL\Schema\Index;
use Doctrine\DBAL\Schema\OracleSchemaManager as DoctrineOracleSchemaManager;
use Doctrine\DBAL\Schema\Sequence;
use Doctrine\DBAL\Schema\Table;
use Doctrine\DBAL\Types\Type;
use Doctrine\DBAL\Types\Types;
use Ibexa\DoctrineSchema\Database\DbPlatform\OracleDbPlatform;
use Ibexa\DoctrineSchema\Database\WantedTableComparator;

/**
 * The driver gives the names Oracle keeps in capitals back in lower case. Doctrine takes such a name for one that
 * has to be quoted, and would return a table as "ibexa_content", with the quotes.
 *
 * It also knows nothing of identity columns, and would return the sequence Oracle makes for each of them. Nobody can
 * drop such a sequence (ORA-32794), it goes with its table.
 *
 * @internal
 */
final class OracleSchemaManager extends DoctrineOracleSchemaManager
{
    private const string IDENTITY_SEQUENCE = 'iseq$$_';

    /** In bytes, see {@see OracleDbPlatform}. */
    private const int INDEXED_TEXT_LENGTH = 3000;

    public function createComparator(): Comparator
    {
        return new WantedTableComparator(
            $this->_platform,
            parent::createComparator(),
            static function (Table $table): Table {
                $table = WantedTableComparator::removeUpdateRules($table);
                foreach (OracleDbPlatform::getRepeatedIndexes($table) as $index) {
                    $table->dropIndex($index->getName());
                }

                return $table;
            }
        );
    }

    /**
     * @param string|null $database
     */
    public function listSequences($database = null): array
    {
        return $this->removeSequencesOfIdentityColumns(parent::listSequences($database));
    }

    /**
     * In the order ORDER BY TABLE_NAME gives, as Doctrine DBAL 4 does it. Doctrine DBAL 3 sorts by the position of the
     * column only, and the same database could be exported in another order the next time.
     *
     * @return array<string, list<array<string, mixed>>>
     */
    protected function fetchTableColumnsByTable(string $databaseName): array
    {
        $columns = parent::fetchTableColumnsByTable($databaseName);
        uksort(
            $columns,
            // Oracle has the names in capitals: "_" comes behind the letters
            static fn (string $a, string $b): int => strcmp(strtoupper($a), strtoupper($b)) ?: strcmp($a, $b)
        );

        return $columns;
    }

    /**
     * @param array<string, mixed> $table
     */
    protected function _getPortableTableDefinition($table): string
    {
        $name = parent::_getPortableTableDefinition($table);
        $unquotedName = trim($name, '"');

        return $unquotedName === '' ? $name : $unquotedName;
    }

    /**
     * @param array<string, mixed> $tableColumn
     */
    protected function _getPortableTableColumnDefinition($tableColumn): Column
    {
        $tableColumn = array_change_key_case($tableColumn, CASE_LOWER);
        $isIdentity = stripos((string)$tableColumn['data_default'], self::IDENTITY_SEQUENCE) !== false;
        if ($isIdentity) {
            // the next value of the sequence
            $tableColumn['data_default'] = null;
        }

        $column = parent::_getPortableTableColumnDefinition($tableColumn)->setAutoincrement($isIdentity);

        // a length in characters takes up to four times as many bytes
        if (
            strtolower((string)$tableColumn['data_type']) === 'varchar2'
            && (int)$tableColumn['char_length'] === self::INDEXED_TEXT_LENGTH
            && (int)$tableColumn['data_length'] === self::INDEXED_TEXT_LENGTH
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
        return array_map(
            static fn (Index $index): Index => new Index(
                $index->getName(),
                self::removeQuotes($index->getColumns()),
                $index->isUnique(),
                $index->isPrimary(),
                $index->getFlags(),
                $index->getOptions()
            ),
            parent::_getPortableTableIndexesList($tableIndexes, $tableName)
        );
    }

    /**
     * @param array<string, mixed> $tableForeignKey
     */
    protected function _getPortableTableForeignKeyDefinition($tableForeignKey): ForeignKeyConstraint
    {
        $tableForeignKey['local'] = self::removeQuotes($tableForeignKey['local']);
        $tableForeignKey['foreign'] = self::removeQuotes($tableForeignKey['foreign']);

        return parent::_getPortableTableForeignKeyDefinition($tableForeignKey);
    }

    /**
     * Tables and columns return their names without the quotes, indexes and foreign keys those of their columns with
     * them. The columns of a primary key would not be found among the columns of its table.
     *
     * @param array<string> $names
     *
     * @return list<string>
     */
    private static function removeQuotes(array $names): array
    {
        return array_values(array_map(static fn (string $name): string => trim($name, '"'), $names));
    }

    /**
     * @param array<Sequence> $sequences
     *
     * @return list<Sequence>
     */
    private function removeSequencesOfIdentityColumns(array $sequences): array
    {
        return array_values(array_filter(
            $sequences,
            static fn (Sequence $sequence): bool => stripos($sequence->getName(), self::IDENTITY_SEQUENCE) !== 0
        ));
    }
}
