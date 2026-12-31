<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Integration;

use Doctrine\Bundle\DoctrineBundle\DoctrineBundle;
use Doctrine\Bundle\MigrationsBundle\DoctrineMigrationsBundle;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\DriverManager;
use Doctrine\Migrations\Configuration\Configuration;
use Doctrine\Migrations\DependencyFactory;
use Doctrine\Migrations\MigrationsRepository;
use Doctrine\Migrations\Provider\SchemaDiffProvider;
use Doctrine\Migrations\Version\Version;
use Ibexa\Bundle\DoctrineMigrations\DependencyInjection\IbexaDoctrineMigrationsExtension;
use Ibexa\Bundle\DoctrineMigrations\IbexaDoctrineMigrationsBundle;
use Ibexa\Contracts\DoctrineMigrations\Migrations\IbexaMigrationTag;
use Ibexa\Contracts\DoctrineMigrations\Migrations\IbexaOnlyDependencyFactory;
use Ibexa\Contracts\DoctrineMigrations\Migrations\IbexaOnlyMigrationsRepository;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateOrders;
use LogicException;
use stdClass;
use Symfony\Bundle\FrameworkBundle\FrameworkBundle;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Definition;

final class ContainerTest extends IntegrationTestCase
{
    public function testTheOrderOfTheBundlesDoesNotMatter(): void
    {
        $this->useSite(siteBundles: [
            IbexaDoctrineMigrationsBundle::class,
            DoctrineMigrationsBundle::class,
            DoctrineBundle::class,
            FrameworkBundle::class,
        ]);

        self::assertStringContainsString('4 migrations are available', $this->platform('up-to-date')[1]);
    }

    public function testDoctrinesBundleIsNamedWhenItIsMissing(): void
    {
        $this->expectException(LogicException::class);
        $this->expectExceptionMessage(DoctrineMigrationsBundle::class);

        $container = $this->createContainer();
        $container->removeDefinition('doctrine.migrations.configuration');
        $container->compile();
    }

    /**
     * The compiler passes of core look for this definition and add services to it.
     */
    public function testTheFactoryIsADefinitionThatTakesFurtherServices(): void
    {
        $provider = $this->createStub(SchemaDiffProvider::class);
        $container = $this->createContainer();
        self::assertTrue($container->hasDefinition(IbexaOnlyDependencyFactory::SERVICE_ID));

        $container->register('test.provider', SchemaDiffProvider::class)->setSynthetic(true)->setPublic(true);
        $container
            ->getDefinition(IbexaOnlyDependencyFactory::SERVICE_ID)
            ->setPublic(true)
            ->addMethodCall('setService', [
                SchemaDiffProvider::class,
                new \Symfony\Component\DependencyInjection\Reference('test.provider'),
            ]);
        $container->compile();
        $container->set('test.provider', $provider);

        $factory = $container->get(IbexaOnlyDependencyFactory::SERVICE_ID);
        self::assertInstanceOf(DependencyFactory::class, $factory);
        self::assertFalse($factory->isFrozen());
        self::assertSame($provider, $factory->getSchemaDiffProvider());
    }

    /**
     * There is neither a logger nor autowiring here, and the service is private.
     */
    public function testConstructorArgumentsAreFilledIn(): void
    {
        $container = $this->createContainer();
        $container->register(CreateOrders::class)->addTag(IbexaMigrationTag::TAG);
        $container->getDefinition(IbexaOnlyMigrationsRepository::SERVICE_ID)->setPublic(true);
        $container->compile();

        $repository = $container->get(IbexaOnlyMigrationsRepository::SERVICE_ID);
        self::assertInstanceOf(MigrationsRepository::class, $repository);
        self::assertTrue($repository->hasMigration(CreateOrders::class));
        self::assertInstanceOf(CreateOrders::class, $repository->getMigration(new Version(CreateOrders::class))->getMigration());
        self::assertCount(1, $repository->getMigrations());
    }

    public function testAServiceThatIsNoMigrationIsNamed(): void
    {
        $container = $this->createContainer();
        $container->register('app.wrong', stdClass::class)->addTag(IbexaMigrationTag::TAG);

        $this->expectException(LogicException::class);
        $this->expectExceptionMessage('app.wrong');
        $container->compile();
    }

    public function testTheRunningOrderIsTheSameInEveryBuild(): void
    {
        $orders = [];
        $migrations = self::MIGRATIONS;
        mt_srand(20);
        for ($i = 0; $i < 20; ++$i) {
            $container = $this->createContainer();
            shuffle($migrations);
            foreach ($migrations as $migration) {
                $container->register($migration)->addTag(IbexaMigrationTag::TAG);
            }
            $container->getDefinition(IbexaOnlyDependencyFactory::SERVICE_ID)->setPublic(true);
            $container->compile();

            $factory = $container->get(IbexaOnlyDependencyFactory::SERVICE_ID);
            self::assertInstanceOf(DependencyFactory::class, $factory);
            $orders[] = array_map(
                static fn ($migration): string => (string)$migration->getVersion(),
                $factory->getMigrationPlanCalculator()->getMigrations()->getItems(),
            );
        }

        self::assertSame(array_fill(0, 20, self::MIGRATIONS), array_map(array_values(...), $orders));
    }

    /**
     * A container with this bundle and the least it needs from others.
     */
    private function createContainer(): ContainerBuilder
    {
        $container = new ContainerBuilder();
        $container->setDefinition(
            'ibexa.persistence.connection',
            (new Definition(Connection::class, [['driver' => 'pdo_sqlite', 'memory' => true]]))
                ->setFactory([DriverManager::class, 'getConnection']),
        );
        $container->register('doctrine.migrations.configuration', Configuration::class);

        (new IbexaDoctrineMigrationsExtension())->load([[]], $container);
        (new IbexaDoctrineMigrationsBundle())->build($container);

        return $container;
    }
}
