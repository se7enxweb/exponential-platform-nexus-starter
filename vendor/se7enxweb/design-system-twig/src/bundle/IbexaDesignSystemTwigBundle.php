<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DesignSystemTwig;

use Ibexa\Bundle\DesignSystemTwig\DependencyInjection\Compiler\HtmlExtensionPass;
use Symfony\Component\DependencyInjection\Compiler\PassConfig;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\HttpKernel\Bundle\Bundle;

final class IbexaDesignSystemTwigBundle extends Bundle
{
    public function build(ContainerBuilder $container): void
    {
        // Before TwigBundle collects the Twig extensions, whatever the order of the bundles is
        $container->addCompilerPass(new HtmlExtensionPass(), PassConfig::TYPE_BEFORE_OPTIMIZATION, 10);
    }
}
