<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\SqlServer;

/**
 * A statement in the SQL of SQL Server.
 *
 * @internal
 */
final readonly class SqlServerSql
{
    /**
     * @param list<string|SqlServerParameter> $parts
     * @param SqlServerInsert|null $insert set for an INSERT that names its columns
     * @param array<string, string> $columnNames name in the statement, per name in the database that differs from it
     */
    public function __construct(
        public array $parts,
        public ?SqlServerInsert $insert = null,
        public bool $isInsert = false,
        public array $columnNames = [],
    ) {}

    /**
     * @return list<int|string>
     */
    public function getParameterKeys(): array
    {
        $keys = [];
        foreach ($this->parts as $part) {
            if ($part instanceof SqlServerParameter) {
                $keys[] = $part->key;
            }
        }

        return $keys;
    }
}
