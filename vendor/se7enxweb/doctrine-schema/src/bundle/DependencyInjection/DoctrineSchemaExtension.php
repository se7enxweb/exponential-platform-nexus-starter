<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineSchema\DependencyInjection;

use Doctrine\Bundle\DoctrineBundle\ConnectionFactory;
use Ibexa\Bundle\DoctrineSchema\Doctrine\SqliteConnectionFactory;
use Ibexa\Bundle\DoctrineSchema\Doctrine\SqliteSchemaManagerFactory;
use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSettings;
use Symfony\Component\Config\FileLocator;
use Symfony\Component\Config\Resource\FileResource;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\DependencyInjection\Extension\Extension;
use Symfony\Component\DependencyInjection\Loader\YamlFileLoader;
use Symfony\Component\DependencyInjection\Reference;

class DoctrineSchemaExtension extends Extension
{
    public const string EXTENSION_NAME = 'ibexa_doctrine_schema';

    /** DoctrineBundle has one of them or both, and a connection uses either unless the project names its own. */
    private const array SCHEMA_MANAGER_FACTORIES = [
        'doctrine.dbal.default_schema_manager_factory',
        'doctrine.dbal.legacy_schema_manager_factory',
    ];

    /**
     * Override default extension alias name to include Ibexa vendor in name.
     */
    public function getAlias(): string
    {
        return self::EXTENSION_NAME;
    }

    /**
     * Load Doctrine Schema Extension config.
     *
     * @throws \Exception
     */
    public function load(
        array $configs,
        ContainerBuilder $container
    ): void {
        $loader = new YamlFileLoader(
            $container,
            new FileLocator(__DIR__ . '/../Resources/config')
        );

        $loader->load('services.yaml');
        $container->addResource(new FileResource(__DIR__ . '/../Resources/config/services.yaml'));

        $loader->load('api.yaml');
        $container->addResource(new FileResource(__DIR__ . '/../Resources/config/api.yaml'));

        $configuration = new Configuration();
        $config = $this->processConfiguration($configuration, $configs);

        if (isset($config['tables']['options'])) {
            $container->setParameter(
                'ibexa.schema.default_table_options',
                $config['tables']['options']
            );
        }

        foreach ($config['connection'] as $name => $value) {
            $container->setParameter('ibexa.database.connection.' . $name, $value);
        }

        $this->registerSqliteDriver($config['sqlite'], $container);
        $this->registerSqliteSchemaManager($container);
    }

    /**
     * @param array<string, mixed> $config
     */
    private function registerSqliteDriver(
        array $config,
        ContainerBuilder $container
    ): void {
        if (!class_exists(ConnectionFactory::class)) {
            return;
        }

        $container->register(SqliteSettings::class, SqliteSettings::class)
            ->setArguments([
                $config['enabled'],
                $config['wal'],
                $config['lock_directory'] ?? '',
                $config['transaction_wait'],
                $config['cli_transaction_wait'],
                $config['statement_wait'],
                $config['cli_statement_wait'],
                $config['foreign_keys'],
            ]);

        $container->register(SqliteConnectionFactory::class, SqliteConnectionFactory::class)
            ->setDecoratedService(
                'doctrine.dbal.connection_factory',
                null,
                0,
                ContainerInterface::IGNORE_ON_INVALID_REFERENCE
            )
            ->setArguments([
                new Reference(SqliteConnectionFactory::class . '.inner'),
                new Reference(SqliteSettings::class),
            ]);
    }

    /**
     * Also without the driver above: a database can have a full-text index either way.
     */
    private function registerSqliteSchemaManager(ContainerBuilder $container): void
    {
        foreach (self::SCHEMA_MANAGER_FACTORIES as $factory) {
            $id = $factory . '.ibexa_sqlite';
            $container->register($id, SqliteSchemaManagerFactory::class)
                ->setDecoratedService($factory, null, 0, ContainerInterface::IGNORE_ON_INVALID_REFERENCE)
                ->setArguments([new Reference($id . '.inner')]);
        }
    }
}
