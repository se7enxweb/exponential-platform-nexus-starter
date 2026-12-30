<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\SqlServer;

use Doctrine\DBAL\Driver\FetchUtils;
use Doctrine\DBAL\Driver\Result;

/**
 * Holds all rows, since a connection of SQL Server runs one statement at a time.
 *
 * @internal
 */
final class SqlServerResult implements Result
{
    /**
     * @param list<string> $names
     * @param list<list<mixed>> $rows
     */
    public function __construct(
        private readonly array $names,
        private array $rows,
        private readonly int $rowCount,
    ) {}

    public function fetchNumeric(): array|false
    {
        $row = current($this->rows);
        next($this->rows);

        return $row;
    }

    public function fetchAssociative(): array|false
    {
        $row = $this->fetchNumeric();

        return $row === false ? false : array_combine($this->names, $row);
    }

    public function fetchOne(): mixed
    {
        return FetchUtils::fetchOne($this);
    }

    public function fetchAllNumeric(): array
    {
        return FetchUtils::fetchAllNumeric($this);
    }

    public function fetchAllAssociative(): array
    {
        return FetchUtils::fetchAllAssociative($this);
    }

    public function fetchFirstColumn(): array
    {
        return FetchUtils::fetchFirstColumn($this);
    }

    public function rowCount(): int
    {
        return $this->rowCount;
    }

    public function columnCount(): int
    {
        return count($this->names);
    }

    public function getColumnName(int $index): string
    {
        return $this->names[$index];
    }

    public function free(): void
    {
        $this->rows = [];
    }
}
