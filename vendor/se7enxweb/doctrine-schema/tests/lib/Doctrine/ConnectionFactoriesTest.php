<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Doctrine;

use Doctrine\Bundle\DoctrineBundle\ConnectionFactory;
use Ibexa\Bundle\DoctrineSchema\DependencyInjection\DoctrineSchemaExtension;
use Ibexa\Bundle\DoctrineSchema\Doctrine\SqliteConnectionFactory;
use Ibexa\DoctrineSchema\Database\MongoDb\MongoDbConnectionFactory;
use Ibexa\DoctrineSchema\Database\MongoDb\MongoDbDriver;
use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSettings;
use Ibexa\DoctrineSchema\Driver\Sqlite\Driver as SqliteDriver;
use PHPUnit\Framework\TestCase;
use Symfony\Component\DependencyInjection\ContainerBuilder;

/**
 * The factories for SQLite and MongoDB both decorate the one of DoctrineBundle, and have to work together.
 */
final class ConnectionFactoriesTest extends TestCase
{
    private const string FACTORY = 'doctrine.dbal.connection_factory';
    private const string URL = 'mongodb://db1,db2:27018/site?replicaSet=rs0';

    private MongoDbConnectionFactory $factory;

    protected function setUp(): void
    {
        $loaded = new ContainerBuilder();
        (new DoctrineSchemaExtension())->load([], $loaded);

        $container = new ContainerBuilder();
        $container->register(self::FACTORY, ConnectionFactory::class)->setPublic(true);
        foreach ([MongoDbConnectionFactory::class, SqliteConnectionFactory::class, SqliteSettings::class] as $id) {
            $container->setDefinition($id, $loaded->getDefinition($id));
        }
        $container->compile();

        $factory = $container->get(self::FACTORY);
        self::assertInstanceOf(MongoDbConnectionFactory::class, $factory, 'It has to see the address first');
        $this->factory = $factory;
    }

    public function testMongoDb(): void
    {
        $connection = $this->factory->createConnection(['url' => self::URL, 'driver' => 'pdo_mysql']);

        self::assertSame(self::URL, MongoDbDriver::getUrl($connection));
    }

    public function testSqliteFile(): void
    {
        $connection = $this->factory->createConnection([
            'driver' => 'pdo_sqlite',
            'path' => sys_get_temp_dir() . '/connection-factories-' . getmypid() . '.db',
        ]);

        self::assertNull(MongoDbDriver::getUrl($connection));
        self::assertInstanceOf(SqliteDriver::class, $connection->getDriver());
    }
}
