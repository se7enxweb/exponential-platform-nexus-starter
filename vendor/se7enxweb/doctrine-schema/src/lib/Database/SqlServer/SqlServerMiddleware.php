<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\SqlServer;

use Doctrine\DBAL\Driver;
use Doctrine\DBAL\Driver\Middleware;
use Doctrine\DBAL\Driver\SQLSrv\Driver as DoctrineSqlSrvDriver;

/**
 * Puts the SQL Server driver of the repository in the place of Doctrine's sqlsrv driver.
 *
 * It has to sit next to the real driver, so it needs the highest priority of all middlewares.
 *
 * @internal
 */
final class SqlServerMiddleware implements Middleware
{
    public const int PRIORITY = 1000;

    public function wrap(Driver $driver): Driver
    {
        return $driver instanceof DoctrineSqlSrvDriver ? new SqlServerDriver() : $driver;
    }
}
