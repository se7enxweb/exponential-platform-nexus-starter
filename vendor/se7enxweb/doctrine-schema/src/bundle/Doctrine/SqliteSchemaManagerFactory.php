<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineSchema\Doctrine;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Platforms\SqlitePlatform;
use Doctrine\DBAL\Schema\AbstractSchemaManager;
use Doctrine\DBAL\Schema\SchemaManagerFactory;
use Doctrine\DBAL\Schema\SqliteSchemaManager as DoctrineSqliteSchemaManager;
use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSchemaManager;

/**
 * Puts {@see SqliteSchemaManager} in the place of Doctrine's schema manager for SQLite.
 *
 * It decorates the factories of DoctrineBundle, so a project changes nothing. The schema manager of any other database,
 * or one of the project's own, is returned exactly as the decorated factory made it.
 */
final readonly class SqliteSchemaManagerFactory implements SchemaManagerFactory
{
    public function __construct(
        private SchemaManagerFactory $innerFactory
    ) {}

    /**
     * @return AbstractSchemaManager<AbstractPlatform>
     */
    public function createSchemaManager(Connection $connection): AbstractSchemaManager
    {
        $schemaManager = $this->innerFactory->createSchemaManager($connection);
        $platform = $connection->getDatabasePlatform();
        if ($schemaManager::class !== DoctrineSqliteSchemaManager::class || !$platform instanceof SqlitePlatform) {
            return $schemaManager;
        }

        return new SqliteSchemaManager($connection, $platform);
    }
}
