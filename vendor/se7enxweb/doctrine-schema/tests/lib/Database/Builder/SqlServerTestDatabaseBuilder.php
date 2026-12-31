<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Builder;

use Doctrine\DBAL\Configuration;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Tools\DsnParser;
use Ibexa\DoctrineSchema\Database\DbPlatform\SqlServerDbPlatform;
use Ibexa\Tests\DoctrineSchema\Database\TestDatabaseConfigurationException;

class SqlServerTestDatabaseBuilder implements TestDatabaseBuilder
{
    public function buildDatabase(): Connection
    {
        $url = getenv('SQLSERVER_DATABASE_URL');
        if ($url === false || $url === '') {
            throw new TestDatabaseConfigurationException('SQLSERVER_DATABASE_URL is not set.');
        }

        $configuration = new Configuration();
        (new SqlServerDbPlatform())->configure($configuration);
        $parameters = (new DsnParser(['sqlsrv' => 'sqlsrv']))->parse($url);
        // the server of the tests has a certificate of its own
        $parameters['driverOptions'] = ['TrustServerCertificate' => true];
        $connection = DriverManager::getConnection($parameters, $configuration);

        $statements = $connection->createSchemaManager()->introspectSchema()->toDropSql(
            $connection->getDatabasePlatform()
        );
        foreach ($statements as $statement) {
            $connection->executeStatement($statement);
        }

        return $connection;
    }
}
