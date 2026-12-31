<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Collation;

use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception;
use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Ibexa\Contracts\DoctrineSchema\Database\Collation\SiteCollationReaderInterface;
use Ibexa\Contracts\DoctrineSchema\Database\Collation\TableCollation;
use Ibexa\DoctrineSchema\Database\MongoDb\MongoDbDriver;

/**
 * @internal type-hint against {@see SiteCollationReaderInterface}
 */
final class SiteCollationReader implements SiteCollationReaderInterface
{
    /** The table of the content items: of the platform, then of Exponential */
    private const array CONTENT_TABLES = ['ibexa_content', 'ezcontentobject'];

    private const string NAME_COLUMN = 'name';

    /** The character set of the platform. The server can compare its texts with those of the older "utf8mb3". */
    private const string CHARSET = 'utf8mb4';

    public function read(Connection $connection): ?TableCollation
    {
        // Such a connection has no platform to ask for
        if (MongoDbDriver::getUrl($connection) !== null) {
            return null;
        }

        try {
            if (!$connection->getDatabasePlatform() instanceof AbstractMySQLPlatform) {
                return null;
            }

            // The column, not the table: the default of a table can be changed without its columns
            $collations = $connection->fetchAllKeyValue(
                'SELECT table_name, collation_name FROM information_schema.columns'
                . ' WHERE table_schema = DATABASE() AND column_name = ? AND table_name IN (?)',
                [self::NAME_COLUMN, self::CONTENT_TABLES],
                [1 => ArrayParameterType::STRING]
            );
        } catch (Exception) {
            return null;
        }

        foreach (self::CONTENT_TABLES as $table) {
            if (!isset($collations[$table])) {
                continue;
            }

            $collation = (string)$collations[$table];

            // The name of a collation starts with its character set
            return str_starts_with($collation, self::CHARSET . '_')
                ? new TableCollation(self::CHARSET, $collation)
                : null;
        }

        return null;
    }
}
