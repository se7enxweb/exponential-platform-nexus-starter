<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Collation;

use Doctrine\DBAL\Connection;
use Ibexa\Contracts\DoctrineSchema\Database\Collation\CollationCheckInterface;
use Ibexa\Contracts\DoctrineSchema\Database\Collation\SiteCollationReaderInterface;

/**
 * @internal type-hint against {@see CollationCheckInterface}
 */
final readonly class CollationCheck implements CollationCheckInterface
{
    private const string BINARY_SUFFIX = '_bin';

    public function __construct(
        private SiteCollationReaderInterface $siteCollationReader
    ) {}

    public function findDifferences(
        Connection $connection,
        array $tables
    ): array {
        $expected = $this->siteCollationReader->read($connection)?->collation;
        if ($expected === null) {
            return [];
        }

        // The default of a table decides about the columns that are added to it later
        $rows = $connection->fetchAllNumeric(
            'SELECT table_name, table_collation FROM information_schema.tables'
            . " WHERE table_schema = DATABASE() AND table_type = 'BASE TABLE' AND table_collation IS NOT NULL"
            . ' UNION SELECT table_name, collation_name FROM information_schema.columns'
            . ' WHERE table_schema = DATABASE() AND collation_name IS NOT NULL'
            . ' ORDER BY 1, 2'
        );

        $wanted = array_flip(array_map(strtolower(...), $tables));
        $differences = [];
        foreach ($rows as [$table, $collation]) {
            if (
                isset($wanted[strtolower((string)$table)])
                && $collation !== $expected
                && !str_ends_with((string)$collation, self::BINARY_SUFFIX)
            ) {
                $differences[(string)$table][] = (string)$collation;
            }
        }

        return $differences;
    }
}
