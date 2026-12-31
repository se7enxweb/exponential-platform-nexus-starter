<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

use Doctrine\Migrations\DependencyFactory;
use Doctrine\Migrations\Tools\Console\Command;
use Ibexa\Bundle\DoctrineMigrations\Migrations\DependencyFactoryBuilder;
use Ibexa\Bundle\DoctrineMigrations\Migrations\TaggedMigrationsRepository;
use Ibexa\Contracts\DoctrineMigrations\Migrations\IbexaOnlyDependencyFactory;
use Ibexa\Contracts\DoctrineMigrations\Migrations\IbexaOnlyMigrationsRepository;
use Ibexa\Contracts\DoctrineMigrations\Migrations\MigrationRunContext;
use Psr\Log\LoggerInterface;
use Symfony\Component\DependencyInjection\Loader\Configurator\ContainerConfigurator;

use function Symfony\Component\DependencyInjection\Loader\Configurator\service;

return static function (ContainerConfigurator $container): void {
    $services = $container->services();

    $services->alias('ibexa.doctrine_migrations.connection', 'ibexa.persistence.connection');

    $services->set('ibexa.doctrine_migrations.run_context', MigrationRunContext::class);

    // The arguments are set by PlatformMigrationsPass.
    $services->set(IbexaOnlyMigrationsRepository::SERVICE_ID, TaggedMigrationsRepository::class);

    $services
        ->set('ibexa.doctrine_migrations.dependency_factory_builder', DependencyFactoryBuilder::class)
        ->args([
            service('ibexa.doctrine_migrations.connection'),
            service('doctrine.migrations.configuration'),
            service(IbexaOnlyMigrationsRepository::SERVICE_ID),
            service('ibexa.doctrine_migrations.run_context'),
            service('logger')->nullOnInvalid(),
        ]);

    $services
        ->set(IbexaOnlyDependencyFactory::SERVICE_ID, DependencyFactory::class)
        ->factory([service('ibexa.doctrine_migrations.dependency_factory_builder'), 'build']);

    // Follows the running command, so that messages of a migration reach the console.
    $services
        ->set('ibexa.doctrine_migrations.logger', LoggerInterface::class)
        ->factory([service(IbexaOnlyDependencyFactory::SERVICE_ID), 'getLogger']);

    $commands = [
        'current' => Command\CurrentCommand::class,
        'diff' => Command\DiffCommand::class,
        'dump-schema' => Command\DumpSchemaCommand::class,
        'execute' => Command\ExecuteCommand::class,
        'generate' => Command\GenerateCommand::class,
        'latest' => Command\LatestCommand::class,
        'migrate' => Command\MigrateCommand::class,
        'status' => Command\StatusCommand::class,
        'sync-metadata-storage' => Command\SyncMetadataCommand::class,
        'up-to-date' => Command\UpToDateCommand::class,
        'version' => Command\VersionCommand::class,
        'versions' => Command\ListCommand::class,
    ];

    foreach ($commands as $name => $class) {
        $services
            ->set(sprintf('ibexa.doctrine_migrations.%s_command', str_replace('-', '_', $name)), $class)
            ->args([service(IbexaOnlyDependencyFactory::SERVICE_ID), 'ibexa:doctrine:migrations:' . $name])
            // Short names such as "migrate" stay with the project's own commands.
            ->call('setAliases', [[]])
            ->tag('console.command', ['command' => 'ibexa:doctrine:migrations:' . $name]);
    }
};
