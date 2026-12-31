<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Doctrine;

use Doctrine\Bundle\DoctrineBundle\ConnectionFactory;
use Doctrine\Bundle\DoctrineBundle\DoctrineBundle;
use Doctrine\DBAL\Configuration;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Connections\PrimaryReadReplicaConnection;
use Doctrine\DBAL\Driver\AbstractSQLiteDriver\Middleware\EnableForeignKeys;
use Doctrine\DBAL\Driver\Middleware\AbstractDriverMiddleware;
use Doctrine\DBAL\Driver\PDO\SQLite\Driver as PdoSqliteDriver;
use Ibexa\Bundle\DoctrineSchema\Doctrine\SqliteConnectionFactory;
use Ibexa\Bundle\DoctrineSchema\DoctrineSchemaBundle;
use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSettings;
use Ibexa\DoctrineSchema\Driver\Sqlite\Driver;
use Ibexa\Tests\DoctrineSchema\Driver\Sqlite\TemporaryDirectoryTrait;
use PHPUnit\Framework\TestCase;
use ReflectionClass;
use ReflectionMethod;
use Symfony\Bundle\FrameworkBundle\FrameworkBundle;
use Symfony\Component\Config\Loader\LoaderInterface;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\HttpKernel\Kernel;

final class SqliteConnectionFactoryTest extends TestCase
{
    use TemporaryDirectoryTrait;

    protected function tearDown(): void
    {
        unset($_SERVER[SqliteSettings::ENV_SWITCH]);
    }

    /**
     * @param array<string, mixed> $params
     *
     * @dataProvider provideOtherConnections
     */
    public function testOtherConnectionsAreTheOnesOfTheDecoratedFactory(array $params): void
    {
        $expected = (new ConnectionFactory())->createConnection($params);
        $connection = $this->createConnection($params);

        self::assertSame($expected->getParams(), $connection->getParams());
        self::assertSame(Connection::class, $connection::class);
        self::assertSame($expected->getDriver()::class, $connection->getDriver()::class);
        self::assertNotInstanceOf(Driver::class, $connection->getDriver());
    }

    /**
     * @return iterable<string, array{array<string, mixed>}>
     */
    public static function provideOtherConnections(): iterable
    {
        yield 'MySQL' => [['url' => 'mysql://user@localhost/db?serverVersion=8.0']];
        yield 'MariaDB' => [['driver' => 'pdo_mysql', 'dbname' => 'db', 'serverVersion' => 'mariadb-10.6.0']];
        yield 'PostgreSQL' => [['url' => 'postgresql://user@localhost/db?serverVersion=16']];
        yield 'SQLite in memory' => [['url' => 'sqlite:///:memory:']];
        yield 'SQLite in memory, by parameter' => [['driver' => 'pdo_sqlite', 'memory' => true]];
    }

    public function testSwitchedOffTheConnectionIsTheOneOfTheDecoratedFactory(): void
    {
        $params = ['driver' => 'pdo_sqlite', 'path' => $this->createTemporaryDirectory() . '/data.db'];

        $connections = [$this->createConnection($params, settings: new SqliteSettings(false))];
        $_SERVER[SqliteSettings::ENV_SWITCH] = 'off';
        $connections[] = $this->createConnection($params);

        foreach ($connections as $connection) {
            self::assertSame(Connection::class, $connection::class);
            self::assertSame(PdoSqliteDriver::class, $connection->getDriver()::class);
        }
    }

    public function testWithoutAutocommitTheConnectionIsTheOneOfTheDecoratedFactory(): void
    {
        $config = new Configuration();
        $config->setAutoCommit(false);
        $connection = $this->createConnection(
            ['driver' => 'pdo_sqlite', 'path' => $this->createTemporaryDirectory() . '/data.db'],
            $config
        );

        self::assertSame(Connection::class, $connection::class);
        self::assertSame(PdoSqliteDriver::class, $connection->getDriver()::class);
    }

    public function testSqliteFileGetsTheDriver(): void
    {
        $path = $this->createTemporaryDirectory() . '/data.db';
        $config = new Configuration();
        $connection = $this->createConnection(['url' => 'sqlite:///' . $path], $config, ['enum' => 'string']);

        self::assertSame(Connection::class, $connection::class);
        self::assertInstanceOf(Driver::class, $connection->getDriver());
        self::assertSame($config, $connection->getConfiguration());
        self::assertSame('string', $connection->getDatabasePlatform()->getDoctrineTypeMapping('enum'));
        self::assertTrue($this->isWriterQueued($connection, $path));
    }

    /**
     * Every middleware stays, in its order, and the driver is the innermost.
     */
    public function testMiddlewaresAreKept(): void
    {
        $path = $this->createTemporaryDirectory() . '/data.db';
        $config = new Configuration();
        $config->setMiddlewares([new EnableForeignKeys()]);
        $connection = $this->createConnection(['driver' => 'pdo_sqlite', 'path' => $path], $config);

        self::assertSame(Connection::class, $connection::class);
        self::assertInstanceOf(AbstractDriverMiddleware::class, $connection->getDriver());
        self::assertSame(1, (int)$connection->fetchOne('PRAGMA foreign_keys'));
        self::assertTrue($this->isWriterQueued($connection, $path));
    }

    /**
     * Symfony declares a lazy service with Doctrine's class; PHP refuses an object of a class below it.
     */
    public function testTheConnectionCanBeALazyService(): void
    {
        if (\PHP_VERSION_ID < 80400) {
            self::markTestSkipped('PHP has lazy objects since 8.4.');
        }

        $path = $this->createTemporaryDirectory() . '/data.db';
        // this line supports PHP 8.3 too, whose reflection does not have the method
        $connection = (new ReflectionMethod(ReflectionClass::class, 'newLazyProxy'))->invoke(
            new ReflectionClass(Connection::class),
            fn (): Connection => $this->createConnection(['driver' => 'pdo_sqlite', 'path' => $path])
        );
        self::assertInstanceOf(Connection::class, $connection);

        self::assertTrue($this->isWriterQueued($connection, $path));
    }

    public function testConnectionClassOfTheProjectIsKept(): void
    {
        $path = $this->createTemporaryDirectory() . '/data.db';
        $connection = $this->createConnection([
            'driver' => 'pdo_sqlite',
            'path' => $path,
            'wrapperClass' => PrimaryReadReplicaConnection::class,
            'primary' => ['path' => $path],
            'replica' => [['path' => $path]],
        ]);

        self::assertInstanceOf(PrimaryReadReplicaConnection::class, $connection);
        self::assertInstanceOf(Driver::class, $connection->getDriver());
        self::assertTrue($this->isWriterQueued($connection, $path));
    }

    public function testAProjectNeedsNoConfiguration(): void
    {
        $connection = $this->bootKernel([]);

        self::assertSame(Connection::class, $connection::class);
        self::assertTrue($this->isWriterQueued($connection, (string)($connection->getParams()['path'] ?? '')));
        self::assertSame(0, (int)$connection->fetchOne('PRAGMA foreign_keys'));
    }

    public function testAProjectCanSwitchTheForeignKeysOn(): void
    {
        $connection = $this->bootKernel(['sqlite' => ['foreign_keys' => true]]);

        self::assertSame(1, (int)$connection->fetchOne('PRAGMA foreign_keys'));
    }

    public function testAProjectCanSwitchTheDriverOff(): void
    {
        $connection = $this->bootKernel(['sqlite' => ['enabled' => false]]);

        self::assertSame(Connection::class, $connection::class);
    }

    /**
     * @param array<string, mixed> $schemaConfig
     */
    private function bootKernel(array $schemaConfig): Connection
    {
        $kernel = new class($this->createTemporaryDirectory(), $schemaConfig) extends Kernel {
            /**
             * @param array<string, mixed> $schemaConfig
             */
            public function __construct(
                private readonly string $directory,
                private readonly array $schemaConfig
            ) {
                parent::__construct('test' . substr(md5($directory), 0, 8), false);
            }

            public function registerBundles(): iterable
            {
                return [new FrameworkBundle(), new DoctrineBundle(), new DoctrineSchemaBundle()];
            }

            public function registerContainerConfiguration(LoaderInterface $loader): void
            {
                $loader->load(function (ContainerBuilder $container): void {
                    $container->loadFromExtension('framework', ['secret' => 'test', 'http_method_override' => false]);
                    // as in a project: the address is only known at run time
                    $container->setParameter('env(TEST_SQLITE_URL)', 'sqlite:///' . $this->directory . '/data.db');
                    $container->loadFromExtension('doctrine', ['dbal' => ['url' => '%env(resolve:TEST_SQLITE_URL)%']]);
                    $container->loadFromExtension('ibexa_doctrine_schema', $this->schemaConfig);
                });
            }

            public function getProjectDir(): string
            {
                return $this->directory;
            }

            public function getCacheDir(): string
            {
                return $this->directory . '/cache';
            }

            public function getLogDir(): string
            {
                return $this->directory . '/log';
            }
        };
        $kernel->boot();
        $connection = $kernel->getContainer()->get('doctrine.dbal.default_connection');
        self::assertInstanceOf(Connection::class, $connection);

        // the kernel's error handler would outlive the test
        restore_exception_handler();

        return $connection;
    }

    /**
     * @param array<string, mixed> $params
     * @param array<string, string> $mappingTypes
     */
    private function createConnection(
        array $params,
        ?Configuration $config = null,
        array $mappingTypes = [],
        SqliteSettings $settings = new SqliteSettings()
    ): Connection {
        return (new SqliteConnectionFactory(new ConnectionFactory(), $settings))
            ->createConnection($params, $config, null, $mappingTypes);
    }

    /**
     * Whether a writer stands in the queue: its lock file is there and taken.
     */
    private function isWriterQueued(
        Connection $connection,
        string $path
    ): bool {
        $connection->executeStatement('CREATE TABLE IF NOT EXISTS queued (id INT)');
        $connection->beginTransaction();
        $connection->fetchOne('SELECT COUNT(*) FROM queued');
        $file = fopen($path . '.writer-lock', 'r');
        self::assertNotFalse($file);
        $isTaken = !flock($file, LOCK_EX | LOCK_NB);
        $connection->rollBack();

        return $isTaken && flock($file, LOCK_EX | LOCK_NB);
    }
}
