<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\MongoDb;

use Ibexa\DoctrineSchema\MongoDb\ConnectionSettings;
use InvalidArgumentException;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

#[CoversClass(ConnectionSettings::class)]
final class ConnectionSettingsTest extends TestCase
{
    public function testUrlIsKeptAsItIs(): void
    {
        $url = 'mongodb://editor:p%40ss@db1:27017,db2:27018/my%2Dsite?replicaSet=rs0&authSource=admin';
        $settings = ConnectionSettings::fromUrl($url);

        self::assertSame($url, $settings->getUri());
        self::assertSame('my-site', $settings->getDatabase());
    }

    #[DataProvider('provideAddresses')]
    public function testSupports(
        string $url,
        bool $expected
    ): void {
        self::assertSame($expected, ConnectionSettings::supports($url));
    }

    /**
     * @return iterable<string, array{string, bool}>
     */
    public static function provideAddresses(): iterable
    {
        yield 'mongodb' => ['mongodb://localhost/site', true];
        yield 'mongodb with a DNS list' => ['mongodb+srv://cluster.example/site', true];
        yield 'mysql' => ['mysql://localhost/site', false];
        yield 'sqlite' => ['sqlite:///var/data.db', false];
    }

    #[DataProvider('provideInvalidUrls')]
    public function testInvalidUrlIsRefusedWithoutShowingThePassword(string $url): void
    {
        try {
            ConnectionSettings::fromUrl($url);
        } catch (InvalidArgumentException $e) {
            self::assertStringNotContainsString('secret', $e->getMessage());

            return;
        }

        self::fail('The address was accepted');
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function provideInvalidUrls(): iterable
    {
        yield 'no database' => ['mongodb://editor:secret@localhost:27017'];
        yield 'no database, with options' => ['mongodb://editor:secret@localhost:27017/?replicaSet=rs0'];
        yield 'other database system' => ['mysql://editor:secret@localhost/site'];
        yield 'no server' => ['mongodb:///site'];
    }

    /**
     * The expected addresses are the ones expMongoDB::clientUri() of Exponential gives for the same settings.
     *
     * @param array<string, mixed> $database
     * @param array<string, mixed> $wire
     */
    #[DataProvider('provideExponentialSettings')]
    public function testExponentialSettings(
        array $database,
        array $wire,
        string $expected
    ): void {
        $settings = ConnectionSettings::fromExponentialSettings($database, $wire);

        self::assertSame($expected, $settings->getUri());
        self::assertSame('site', $settings->getDatabase());
    }

    /**
     * @return iterable<string, array{array<string, mixed>, array<string, mixed>, string}>
     */
    public static function provideExponentialSettings(): iterable
    {
        yield 'only a database' => [['Database' => 'site'], [], 'mongodb://localhost:27017/site'];
        yield 'user without password' => [
            ['Server' => 'db1', 'Port' => '27018', 'User' => 'editor', 'Password' => '', 'Database' => 'site'],
            [],
            'mongodb://editor@db1:27018/site',
        ];
        yield 'signs in a password' => [
            ['Server' => 'db1', 'Port' => '', 'User' => 'editor', 'Password' => 'a:b@c/d', 'Database' => 'site'],
            ['TLS' => '', 'ReplicaSet' => '', 'RetryWrites' => '', 'URIOptions' => []],
            'mongodb://editor:a%3Ab%40c%2Fd@db1:27017/site',
        ];
        yield 'all options' => [
            ['Server' => 'db1', 'Database' => 'site'],
            [
                'TLS' => 'enabled',
                'TLSCAFile' => '/etc/ca.pem',
                'RetryWrites' => 'disabled',
                'ReplicaSet' => 'rs0',
                'AuthSource' => 'admin',
                'ReadPreference' => 'secondaryPreferred',
                'URIOptions' => ['maxIdleTimeMS=120000', 'appName' => 'site', 'no value', 'bad name=1'],
            ],
            'mongodb://db1:27017/site?tls=true&tlsCAFile=%2Fetc%2Fca.pem&retryWrites=false&replicaSet=rs0'
                . '&authSource=admin&readPreference=secondaryPreferred&maxIdleTimeMS=120000&appName=site',
        ];
        yield 'replica set none' => [
            ['Server' => 'db1', 'Database' => 'site'],
            ['ReplicaSet' => 'none'],
            'mongodb://db1:27017/site',
        ];
    }
}
