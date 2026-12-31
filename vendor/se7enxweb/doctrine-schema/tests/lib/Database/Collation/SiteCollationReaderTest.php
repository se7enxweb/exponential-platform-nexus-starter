<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Collation;

use Doctrine\Bundle\DoctrineBundle\ConnectionFactory;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Exception\InvalidArgumentException;
use Doctrine\DBAL\Platforms\MariaDBPlatform;
use Doctrine\DBAL\Platforms\MySQLPlatform;
use Ibexa\DoctrineSchema\Database\Collation\CollationCheck;
use Ibexa\DoctrineSchema\Database\Collation\SiteCollationReader;
use Ibexa\DoctrineSchema\Database\MongoDb\MongoDbConnectionFactory;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

#[CoversClass(SiteCollationReader::class)]
#[CoversClass(CollationCheck::class)]
final class SiteCollationReaderTest extends TestCase
{
    /**
     * @param array<string, string|null> $columns table => collation of its column for the name
     * @param array{charset: string, collation: string}|null $expected
     */
    #[DataProvider('provideColumns')]
    public function testCollationOfTheContentNames(
        array $columns,
        ?array $expected
    ): void {
        $connection = $this->createStub(Connection::class);
        $connection->method('getDatabasePlatform')->willReturn(new MariaDBPlatform());
        $connection->method('fetchAllKeyValue')->willReturn($columns);

        self::assertSame($expected, (new SiteCollationReader())->read($connection)?->toTableOptions());
    }

    /**
     * @return iterable<string, array{array<string, string|null>, array{charset: string, collation: string}|null}>
     */
    public static function provideColumns(): iterable
    {
        yield 'no table' => [[], null];
        yield 'platform' => [
            ['ibexa_content' => 'utf8mb4_unicode_520_ci'],
            ['charset' => 'utf8mb4', 'collation' => 'utf8mb4_unicode_520_ci'],
        ];
        yield 'Exponential' => [
            ['ezcontentobject' => 'utf8mb4_uca1400_ai_ci'],
            ['charset' => 'utf8mb4', 'collation' => 'utf8mb4_uca1400_ai_ci'],
        ];
        yield 'both, the platform has its own' => [
            ['ezcontentobject' => 'utf8mb4_general_ci', 'ibexa_content' => 'utf8mb4_0900_ai_ci'],
            ['charset' => 'utf8mb4', 'collation' => 'utf8mb4_0900_ai_ci'],
        ];
        yield 'not a text' => [['ibexa_content' => null], null];
        yield 'utf8mb3' => [['ibexa_content' => 'utf8mb3_general_ci'], null];
        yield 'utf8mb3 by its old name' => [['ezcontentobject' => 'utf8_general_ci'], null];
        yield 'the table of the platform decides' => [
            ['ezcontentobject' => 'utf8mb4_general_ci', 'ibexa_content' => 'utf8mb3_general_ci'],
            null,
        ];
        yield 'bytes' => [['ibexa_content' => 'binary'], null];
    }

    public function testADatabaseThatCannotBeReadHasNoCollationToFollow(): void
    {
        $connection = $this->createStub(Connection::class);
        $connection->method('getDatabasePlatform')->willReturn(new MySQLPlatform());
        $connection->method('fetchAllKeyValue')->willThrowException(new InvalidArgumentException('No connection'));

        self::assertNull((new SiteCollationReader())->read($connection));
    }

    public function testOtherDatabasesAreNotAsked(): void
    {
        $connection = DriverManager::getConnection(['driver' => 'pdo_sqlite', 'memory' => true]);
        $connection->executeStatement('CREATE TABLE ibexa_content (id INTEGER, name VARCHAR(255))');
        $reader = new SiteCollationReader();

        self::assertNull($reader->read($connection));
        self::assertSame([], (new CollationCheck($reader))->findDifferences($connection, ['ibexa_content']));
    }

    /**
     * Such a connection refuses every question, even the one for its platform.
     */
    public function testAConnectionToMongoDbHasNoCollationToFollow(): void
    {
        $connection = (new MongoDbConnectionFactory(new ConnectionFactory()))
            ->createConnection(['url' => 'mongodb://127.0.0.1/site']);
        $reader = new SiteCollationReader();

        self::assertNull($reader->read($connection));
        self::assertSame([], (new CollationCheck($reader))->findDifferences($connection, ['ibexa_content']));
    }
}
