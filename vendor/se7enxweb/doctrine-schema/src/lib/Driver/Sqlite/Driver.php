<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Driver\Sqlite;

use Doctrine\DBAL\Driver\Connection as DriverConnection;
use Doctrine\DBAL\Driver\Middleware\AbstractDriverMiddleware;
use Doctrine\DBAL\Driver\PDO\SQLite\Driver as DoctrineDriver;
use Ibexa\DoctrineSchema\Database\Sqlite\LocalDisk;
use Ibexa\DoctrineSchema\Database\Sqlite\LockFiles;
use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSettings;
use PDO;
use SensitiveParameter;

/**
 * Doctrine's SQLite driver, with connections made for several processes that save at the same time.
 *
 * A database in memory gets Doctrine's own connection.
 */
final class Driver extends AbstractDriverMiddleware
{
    public function __construct(
        private readonly SqliteSettings $settings = new SqliteSettings(),
        private readonly LocalDisk $localDisk = new LocalDisk()
    ) {
        parent::__construct(new DoctrineDriver());
    }

    public function connect(
        #[SensitiveParameter]
        array $params
    ): DriverConnection {
        $connection = parent::connect($params);
        $native = $connection->getNativeConnection();
        $database = LockFiles::resolve((string)($params['path'] ?? ''));
        if ($database === '' || !$native instanceof PDO) {
            return $connection;
        }

        return new Connection(
            $connection,
            $native,
            $params['driverOptions'] ?? [],
            $database,
            $this->settings,
            $this->localDisk
        );
    }
}
