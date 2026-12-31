<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Doctrine;

use Doctrine\Bundle\DoctrineBundle\DependencyInjection\DoctrineExtension;
use Doctrine\Bundle\DoctrineBundle\DoctrineBundle;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\OraclePlatform;
use Doctrine\DBAL\Platforms\SQLServerPlatform;
use Ibexa\Bundle\DoctrineSchema\DependencyInjection\Compiler\PlatformConnectionsPass;
use Ibexa\Bundle\DoctrineSchema\DependencyInjection\DoctrineSchemaExtension;
use Ibexa\Bundle\DoctrineSchema\DoctrineSchemaBundle;
use Ibexa\DoctrineSchema\Database\DbPlatform\OracleDbPlatform;
use Ibexa\DoctrineSchema\Database\DbPlatform\SqlServerDbPlatform;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Symfony\Component\DependencyInjection\ContainerBuilder;

/**
 * A project can have further connections to Oracle and SQL Server, and they keep the driver of Doctrine.
 */
#[CoversClass(PlatformConnectionsPass::class)]
final class PlatformConnectionsTest extends TestCase
{
    /**
     * @param array<string, mixed> $parameters
     * @param list<string> $connections of the platform
     */
    #[DataProvider('provideProjects')]
    public function testOnlyConnectionsOfThePlatformGetItsDriver(
        array $parameters,
        array $connections
    ): void {
        $container = $this->createContainer($parameters);

        $actual = [];
        foreach (['default', 'oracle', 'sqlserver'] as $name) {
            $connection = $container->get("doctrine.dbal.{$name}_connection");
            self::assertInstanceOf(Connection::class, $connection);
            // other middlewares can stand in front of the driver, but the platform is always its own
            $actual[$name] = $connection->getDatabasePlatform()::class;
        }

        self::assertSame(
            [
                'default' => in_array('default', $connections, true) ? OracleDbPlatform::class : OraclePlatform::class,
                'oracle' => in_array('oracle', $connections, true) ? OracleDbPlatform::class : OraclePlatform::class,
                'sqlserver' => in_array('sqlserver', $connections, true)
                    ? SqlServerDbPlatform::class
                    : SQLServerPlatform::class,
            ],
            $actual
        );
    }

    /**
     * @return iterable<string, array{array<string, mixed>, list<string>}>
     */
    public static function provideProjects(): iterable
    {
        yield 'no repository' => [[], []];
        yield 'a repository without a connection' => [
            ['ibexa.repositories' => ['main' => ['storage' => [], 'search' => []]]],
            ['default'],
        ];
        yield 'a repository with connections' => [
            [
                'search_engine' => 'legacy',
                'ibexa.repositories' => ['main' => [
                    'storage' => ['connection' => 'oracle'],
                    'search' => ['engine' => '%search_engine%', 'connection' => 'sqlserver'],
                ]],
            ],
            ['oracle', 'sqlserver'],
        ];
        yield 'a search engine from the environment' => [
            ['ibexa.repositories' => ['main' => [
                'storage' => ['connection' => 'oracle'],
                'search' => ['engine' => '%env(SEARCH_ENGINE)%', 'connection' => 'sqlserver'],
            ]]],
            ['oracle', 'sqlserver'],
        ];
        yield 'another search engine' => [
            ['ibexa.repositories' => ['main' => [
                'storage' => ['connection' => 'sqlserver'],
                'search' => ['engine' => 'solr', 'connection' => null],
            ]]],
            ['sqlserver'],
        ];
        yield 'two repositories' => [
            ['ibexa.repositories' => [
                'first' => ['storage' => ['connection' => 'default']],
                'second' => ['storage' => ['connection' => 'sqlserver']],
            ]],
            ['default', 'sqlserver'],
        ];
        yield 'the file cluster' => [
            [
                'ibexa.repositories' => ['main' => ['storage' => []]],
                'ibexa.io.metadata_handlers' => [
                    'default' => ['type' => 'flysystem'],
                    'dfs' => ['type' => 'legacy_dfs_cluster', 'connection' => 'doctrine.dbal.oracle_connection'],
                ],
            ],
            ['default', 'oracle'],
        ];
    }

    /**
     * @param array<string, mixed> $parameters
     */
    private function createContainer(array $parameters): ContainerBuilder
    {
        $container = new ContainerBuilder();
        $container->getParameterBag()->add($parameters + [
            'kernel.debug' => false,
            'kernel.bundles' => [],
            'kernel.bundles_metadata' => [],
            'kernel.project_dir' => __DIR__,
            'kernel.cache_dir' => __DIR__,
            'kernel.build_dir' => __DIR__,
            'kernel.environment' => 'test',
        ]);
        (new DoctrineExtension())->load(
            [['dbal' => ['connections' => [
                'default' => ['driver' => 'oci8', 'server_version' => '19.0.0'],
                'oracle' => ['driver' => 'oci8', 'server_version' => '19.0.0'],
                'sqlserver' => ['driver' => 'sqlsrv', 'server_version' => '16.0'],
            ]]]],
            $container
        );
        (new DoctrineSchemaExtension())->load([], $container);
        (new DoctrineBundle())->build($container);
        (new DoctrineSchemaBundle())->build($container);
        foreach (['default', 'oracle', 'sqlserver'] as $name) {
            $container->getDefinition("doctrine.dbal.{$name}_connection")->setPublic(true);
        }
        $container->compile();

        return $container;
    }
}
