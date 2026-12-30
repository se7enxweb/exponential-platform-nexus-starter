<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Database\Capabilities;

use Doctrine\DBAL\Connection;

abstract class AbstractDatabaseCapabilities implements DatabaseCapabilitiesInterface
{
    public function getSqlLexicalRules(): SqlLexicalRules
    {
        return new SqlLexicalRules();
    }

    public function getExponentialColumnNames(): array
    {
        return [];
    }

    public function supportsCreateDatabase(): bool
    {
        return true;
    }

    public function supportsRowLock(): bool
    {
        return true;
    }

    public function supportsParallelWriters(): bool
    {
        return true;
    }

    public function isEmptyStringNull(): bool
    {
        return false;
    }

    public function getSequenceNextValueExpression(string $sequenceName): ?string
    {
        return null;
    }

    public function getIntegerCastType(): string
    {
        return 'integer';
    }

    public function getForeignKeyChecksSql(bool $enabled): ?string
    {
        return null;
    }

    public function getEmptyTablesSql(array $quotedTableNames): array
    {
        return array_map(
            static fn (string $table): string => 'DELETE FROM ' . $table,
            $quotedTableNames
        );
    }

    public function resetIdCounters(Connection $connection): void
    {
        // the database counts on from the highest id by itself
    }
}
