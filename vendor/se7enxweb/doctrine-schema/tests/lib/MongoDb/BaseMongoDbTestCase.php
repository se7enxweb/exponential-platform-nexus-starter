<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\MongoDb;

use Ibexa\DoctrineSchema\MongoDb\Connection;
use Ibexa\DoctrineSchema\MongoDb\ConnectionSettings;
use PHPUnit\Framework\TestCase;

/**
 * Runs against a real server: MONGODB_URL names a replica set, for example mongodb://127.0.0.1:27017/. Every test
 * gets a database of its own.
 */
abstract class BaseMongoDbTestCase extends TestCase
{
    protected string $url;

    protected Connection $connection;

    protected function setUp(): void
    {
        $server = (string)getenv('MONGODB_URL');
        if ($server === '') {
            self::markTestSkipped('MONGODB_URL names no MongoDB server');
        }

        $this->url = rtrim($server, '/') . '/exp_test_' . bin2hex(random_bytes(6));
        $this->connection = $this->connect();
    }

    protected function tearDown(): void
    {
        if (isset($this->connection)) {
            $this->connection->runOutsideTransaction(['dropDatabase' => 1]);
        }
    }

    protected function connect(): Connection
    {
        return new Connection(ConnectionSettings::fromUrl($this->url));
    }
}
