<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

/**
 * A statement in the SQL of Oracle.
 *
 * @internal
 */
final readonly class OracleSql
{
    /**
     * @param array<string, string> $columnNames name as written in the statement, per name Oracle reports
     * @param string|null $insertTable table of an INSERT, as Oracle stores its name
     * @param bool $readsDictionary whether it reads the views that describe the tables
     * @param list<self> $furtherRows an INSERT with several rows is one statement per row
     */
    public function __construct(
        private OracleSqlPart $sql,
        public array $columnNames = [],
        public ?string $insertTable = null,
        public bool $readsDictionary = false,
        public array $furtherRows = [],
    ) {}

    /**
     * @param list<self> $rows
     */
    public function withFurtherRows(array $rows): self
    {
        return new self($this->sql, $this->columnNames, $this->insertTable, $this->readsDictionary, $rows);
    }

    /**
     * @param array<int|string, string> $texts parameters that hold a text, an empty one included
     */
    public function toSql(array $texts = []): string
    {
        $bindNames = [];

        return $this->sql->render($texts, $bindNames);
    }

    /**
     * @param array<int|string, string> $texts parameters that hold a text, an empty one included
     *
     * @return array<int|string, string> name in the statement per key of the parameter
     */
    public function getBindNames(array $texts = []): array
    {
        $bindNames = [];
        $this->sql->render($texts, $bindNames);

        return $bindNames;
    }
}
