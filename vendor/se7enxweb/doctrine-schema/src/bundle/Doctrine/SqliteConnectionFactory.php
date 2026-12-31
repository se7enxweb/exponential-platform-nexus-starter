<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineSchema\Doctrine;

use Doctrine\Bundle\DoctrineBundle\ConnectionFactory;
use Doctrine\Common\EventManager;
use Doctrine\DBAL\Configuration;
use Doctrine\DBAL\Connection;
use Ibexa\DoctrineSchema\Database\Sqlite\LockFiles;
use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSettings;
use Ibexa\DoctrineSchema\Driver\Sqlite\Driver;
use SensitiveParameter;

/**
 * Gives every connection to a SQLite file the driver made for several processes that save at the same time.
 *
 * It decorates DoctrineBundle's factory, so a project changes nothing. A connection to any other database, one in
 * memory, or one with a driver of the project's own is returned exactly as the decorated factory made it.
 *
 * The driver replaces the innermost one, below all middlewares: they see what this driver does, for example a
 * transaction that could not start.
 */
final readonly class SqliteConnectionFactory
{
    public function __construct(
        private ConnectionFactory $innerFactory,
        private SqliteSettings $settings
    ) {}

    /**
     * @param array<string, mixed> $params
     * @param array<string, string> $mappingTypes
     */
    public function createConnection(
        #[SensitiveParameter]
        array $params,
        ?Configuration $config = null,
        ?EventManager $eventManager = null,
        array $mappingTypes = []
    ): Connection {
        $connection = $this->innerFactory->createConnection($params, $config, $eventManager, $mappingTypes);
        if (!$this->settings->isEnabled() || !$this->isPlainSqliteFile($connection)) {
            return $connection;
        }

        $configuration = $connection->getConfiguration();
        $driver = new Driver($this->settings);
        foreach ($configuration->getMiddlewares() as $middleware) {
            $driver = $middleware->wrap($driver);
        }

        // never another class: a lazy service (a native proxy) accepts only the one it was declared with
        $class = $connection::class;
        $connection = new $class($connection->getParams(), $driver, $configuration, $eventManager);
        foreach ($mappingTypes as $databaseType => $doctrineType) {
            $connection->getDatabasePlatform()->registerDoctrineTypeMapping($databaseType, $doctrineType);
        }

        return $connection;
    }

    private function isPlainSqliteFile(Connection $connection): bool
    {
        $params = $connection->getParams();

        return ($params['driver'] ?? null) === 'pdo_sqlite'
            && !isset($params['driverClass'])
            && LockFiles::resolve((string)($params['path'] ?? '')) !== ''
            // without autocommit Doctrine keeps a transaction open all the time, so every process would hold the lock
            && $connection->isAutoCommit();
    }
}
