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
use Ibexa\DoctrineSchema\Database\DbPlatform\OracleDbPlatform;
use Ibexa\Tests\DoctrineSchema\Database\TestDatabaseConfigurationException;

class OracleTestDatabaseBuilder implements TestDatabaseBuilder
{
    public function buildDatabase(): Connection
    {
        $url = getenv('ORACLE_DATABASE_URL');
        if ($url === false || $url === '') {
            throw new TestDatabaseConfigurationException('ORACLE_DATABASE_URL is not set.');
        }

        $configuration = new Configuration();
        (new OracleDbPlatform())->configure($configuration);
        $parameters = (new DsnParser(['oci8' => 'oci8']))->parse($url);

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
