<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineMigrations\DependencyInjection\Compiler;

use Ibexa\Contracts\DoctrineMigrations\Migrations\IbexaMigrationTag;
use Symfony\Component\DependencyInjection\Compiler\CompilerPassInterface;
use Symfony\Component\DependencyInjection\ContainerBuilder;

/**
 * Runs ahead of the pass of Doctrine's bundle, which would take platform migrations for migrations of the project.
 */
final class HidePlatformMigrationsPass implements CompilerPassInterface
{
    /**
     * Set by autoconfiguration when the project turns on "enable_service_migrations".
     */
    public const string PROJECT_MIGRATION_TAG = 'doctrine_migrations.migration';

    public function process(ContainerBuilder $container): void
    {
        foreach (array_keys($container->findTaggedServiceIds(IbexaMigrationTag::TAG)) as $id) {
            $container->getDefinition($id)->clearTag(self::PROJECT_MIGRATION_TAG);
        }
    }
}
