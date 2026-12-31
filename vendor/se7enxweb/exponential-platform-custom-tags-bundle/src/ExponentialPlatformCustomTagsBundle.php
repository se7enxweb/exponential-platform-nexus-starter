<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags;

use Exponential\Platform\CustomTags\DependencyInjection\Compiler\MediaServicesPass;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\HttpKernel\Bundle\Bundle;

/**
 * The Exponential Platform custom tag library: ready-made rich text custom tags with typed attributes, nesting
 * rules, aliases, translated labels and generated editor configuration.
 */
final class ExponentialPlatformCustomTagsBundle extends Bundle
{
    public function build( ContainerBuilder $container ): void
    {
        parent::build( $container );
        $container->addCompilerPass( new MediaServicesPass() );
    }
}
