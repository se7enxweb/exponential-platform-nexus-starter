<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Database\Collation;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception;

/**
 * Finds tables whose texts MySQL and MariaDB may refuse to compare with those of the content items. It only reads.
 */
interface CollationCheckInterface
{
    /**
     * Columns with a binary collation ("_bin") are left out: they have it on purpose, for an exact comparison.
     *
     * @param list<string> $tables the tables to look at, with the names they have in the database
     *
     * @return array<string, non-empty-list<string>> the other collations of a table and its columns, by table. Empty as
     *         well when {@see SiteCollationReaderInterface::read()} returns null: nothing was checked then, which does
     *         not mean that all are the same.
     *
     * @throws Exception
     */
    public function findDifferences(
        Connection $connection,
        array $tables
    ): array;
}
