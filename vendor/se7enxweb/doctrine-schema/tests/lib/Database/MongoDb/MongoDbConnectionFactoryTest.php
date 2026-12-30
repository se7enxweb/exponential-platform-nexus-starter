<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\MongoDb;

use Doctrine\Bundle\DoctrineBundle\ConnectionFactory;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception as DBALException;
use Ibexa\Contracts\DoctrineSchema\Exception\SqlOnMongoDbException;
use Ibexa\DoctrineSchema\Database\MongoDb\MongoDbConnectionFactory;
use Ibexa\DoctrineSchema\Database\MongoDb\MongoDbDriver;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class MongoDbConnectionFactoryTest extends TestCase
{
    private const string URL = 'mongodb://user:secret@db1,db2:27018/site?replicaSet=rs0';

    private MongoDbConnectionFactory $factory;

    protected function setUp(): void
    {
        $this->factory = new MongoDbConnectionFactory(new ConnectionFactory());
    }

    /**
     * With types of SQL columns the factory of DoctrineBundle asks for the platform, which MongoDB does not have.
     */
    public function testConnectionOfMongoDbIsCreatedWithoutAsking(): void
    {
        $connection = $this->factory->createConnection(
            ['url' => self::URL, 'driver' => 'pdo_mysql'],
            null,
            ['enum' => 'string']
        );

        self::assertSame(self::URL, MongoDbDriver::getUrl($connection));
        self::assertArrayNotHasKey('url', $connection->getParams());
        self::assertFalse($connection->isConnected());
    }

    public function testConnectionOfAnSqlDatabaseStaysAsItIs(): void
    {
        $params = ['driver' => 'pdo_sqlite', 'memory' => true];
        $connection = $this->factory->createConnection($params, null, ['enum' => 'string']);

        self::assertNull(MongoDbDriver::getUrl($connection));
        self::assertSame($params, array_intersect_key($connection->getParams(), $params));
        self::assertSame('string', $connection->getDatabasePlatform()->getDoctrineTypeMapping('enum'));
        self::assertSame(1, (int)$connection->fetchOne('SELECT 1'));
    }

    /**
     * @param callable(Connection): mixed $call
     */
    #[DataProvider('provideSqlCalls')]
    public function testSqlIsRefusedAndTheCallerNamed(callable $call): void
    {
        $connection = $this->factory->createConnection(['url' => self::URL]);

        try {
            $call($connection);
        } catch (DBALException $e) {
            self::assertInstanceOf(SqlOnMongoDbException::class, $e);
            self::assertStringContainsString('MongoDB', $e->getMessage());
            self::assertStringNotContainsString('secret', $e->getMessage());

            return;
        }
        self::fail('SQL was accepted');
    }

    /**
     * @return iterable<string, array{callable(Connection): mixed}>
     */
    public static function provideSqlCalls(): iterable
    {
        yield 'query' => [static fn (Connection $c): mixed => $c->fetchOne('SELECT 1')];
        yield 'query builder' => [
            static fn (Connection $c): mixed => $c->createQueryBuilder()->select('id')->from('a')->executeQuery(),
        ];
        yield 'transaction' => [static function (Connection $c): void {
            $c->beginTransaction();
        }];
        yield 'platform' => [static fn (Connection $c): mixed => $c->getDatabasePlatform()];
        yield 'schema' => [static fn (Connection $c): mixed => $c->createSchemaManager()];
    }

    public function testClassThatAskedIsNamed(): void
    {
        $connection = $this->factory->createConnection(['url' => self::URL]);

        $this->expectException(SqlOnMongoDbException::class);
        $this->expectExceptionMessage('"' . self::class . '" does not support MongoDB');
        $connection->fetchOne('SELECT 1');
    }
}
