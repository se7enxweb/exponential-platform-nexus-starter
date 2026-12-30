<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\MongoDb;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Driver;
use Doctrine\DBAL\Driver\API\ExceptionConverter;
use Doctrine\DBAL\Driver\Connection as DriverConnection;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\ServerVersionProvider;
use Ibexa\Contracts\DoctrineSchema\Exception\SqlOnMongoDbException;
use SensitiveParameter;

/**
 * Stands in for an SQL driver when the address of the database is one of MongoDB.
 *
 * Services may receive such a connection and never use it. The first one that sends SQL gets an error that names it.
 *
 * @internal
 */
final class MongoDbDriver implements Driver
{
    /** The name of the connection parameter with the address */
    public const string URL_PARAMETER = 'mongodb_url';

    /**
     * @return string|null the address, null when the connection is one to an SQL database
     */
    public static function getUrl(Connection $connection): ?string
    {
        /** @var array<string, mixed> $params with parameters of its own, which DBAL does not list */
        $params = $connection->getParams();
        $url = $params[self::URL_PARAMETER] ?? null;

        return is_string($url) ? $url : null;
    }

    public function connect(#[SensitiveParameter] array $params): DriverConnection
    {
        throw SqlOnMongoDbException::create();
    }

    public function getDatabasePlatform(ServerVersionProvider $versionProvider): AbstractPlatform
    {
        throw SqlOnMongoDbException::create();
    }

    public function getExceptionConverter(): ExceptionConverter
    {
        throw SqlOnMongoDbException::create();
    }
}
