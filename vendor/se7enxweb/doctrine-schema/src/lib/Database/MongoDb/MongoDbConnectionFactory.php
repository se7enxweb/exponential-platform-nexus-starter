<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\MongoDb;

use Doctrine\Bundle\DoctrineBundle\ConnectionFactory;
use Doctrine\DBAL\Configuration;
use Doctrine\DBAL\Connection;
use Ibexa\DoctrineSchema\MongoDb\ConnectionSettings;
use SensitiveParameter;

/**
 * Lets a connection of Doctrine have an address like mongodb://server/database.
 *
 * It decorates the connection factory of DoctrineBundle, which knows SQL databases only.
 *
 * @internal
 */
final readonly class MongoDbConnectionFactory
{
    /**
     * @param ConnectionFactory $innerFactory final and internal, so not named as type
     */
    public function __construct(private object $innerFactory) {}

    /**
     * @param array<string, mixed> $params
     * @param array<string, string> $mappingTypes
     */
    public function createConnection(
        #[SensitiveParameter]
        array $params,
        ?Configuration $config = null,
        array $mappingTypes = []
    ): Connection {
        $url = $params['url'] ?? null;
        if (is_string($url) && ConnectionSettings::supports($url)) {
            unset($params['url'], $params['driver']);
            $params['driverClass'] = MongoDbDriver::class;
            $params[MongoDbDriver::URL_PARAMETER] = $url;
            // Without a character set DoctrineBundle asks the driver for the platform
            $params['charset'] = 'utf8';
            // These are types of SQL columns
            $mappingTypes = [];
        }

        return $this->innerFactory->createConnection($params, $config, $mappingTypes);
    }
}
