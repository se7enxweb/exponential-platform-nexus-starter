<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineMigrations;

use Ibexa\Bundle\DoctrineMigrations\DependencyInjection\Compiler\HidePlatformMigrationsPass;
use Ibexa\Bundle\DoctrineMigrations\DependencyInjection\Compiler\PlatformMigrationsPass;
use Symfony\Component\DependencyInjection\Compiler\PassConfig;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\HttpKernel\Bundle\Bundle;

/**
 * Runs the database schema migrations of Exponential Platform packages apart from the project's own migrations.
 */
final class IbexaDoctrineMigrationsBundle extends Bundle
{
    public function build(ContainerBuilder $container): void
    {
        $container->addCompilerPass(new HidePlatformMigrationsPass(), PassConfig::TYPE_BEFORE_OPTIMIZATION, 10);

        // After the passes of other packages and the kernel, which runs with -10000: they may still add the tag.
        $container->addCompilerPass(new PlatformMigrationsPass(), PassConfig::TYPE_BEFORE_OPTIMIZATION, -20000);
    }
}
