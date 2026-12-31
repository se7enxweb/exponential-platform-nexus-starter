<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\SqlServer;

/**
 * An INSERT taken apart, to treat the value of an identity column.
 *
 * @internal
 */
final readonly class SqlServerInsert
{
    /**
     * @param string $table name as written in the statement
     * @param list<string> $columns names without quotes, in lower case
     * @param list<string> $quotedColumns
     * @param list<list<string|SqlServerParameter>>|null $values SQL of the value of each column, null unless there is one row of values
     */
    public function __construct(
        public string $table,
        public array $columns,
        public array $quotedColumns,
        public ?array $values,
    ) {}

    /**
     * The same INSERT without one of the columns.
     *
     * @return list<string|SqlServerParameter>
     */
    public function getPartsWithout(int $position): array
    {
        $columns = $this->quotedColumns;
        $values = $this->values ?? [];
        array_splice($columns, $position, 1);
        array_splice($values, $position, 1);

        $sql = 'INSERT INTO ' . $this->table;
        if ($columns === []) {
            return [$sql . ' DEFAULT VALUES'];
        }

        $parts = [$sql . ' (' . implode(', ', $columns) . ') VALUES ('];
        foreach ($values as $index => $value) {
            if ($index > 0) {
                $parts[] = ', ';
            }
            array_push($parts, ...$value);
        }
        $parts[] = ')';

        return $parts;
    }
}
