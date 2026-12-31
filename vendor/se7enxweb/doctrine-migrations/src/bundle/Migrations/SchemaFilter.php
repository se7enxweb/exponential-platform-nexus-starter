<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineMigrations\Migrations;

use Doctrine\DBAL\Configuration;

/**
 * Exchanges the schema filter of a connection for the time of one task.
 *
 * Doctrine applies that filter to every look at the database, also to the question whether a table exists.
 */
final class SchemaFilter
{
    /**
     * @template T
     *
     * @param callable(mixed): bool $filter
     * @param callable(): T $task
     *
     * @return T
     */
    public static function replaceDuring(Configuration $configuration, callable $filter, callable $task): mixed
    {
        $previous = $configuration->getSchemaAssetsFilter();
        $configuration->setSchemaAssetsFilter($filter);

        try {
            return $task();
        } finally {
            $configuration->setSchemaAssetsFilter($previous);
        }
    }
}
