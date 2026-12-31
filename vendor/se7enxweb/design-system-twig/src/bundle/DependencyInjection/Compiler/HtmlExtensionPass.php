<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DesignSystemTwig\DependencyInjection\Compiler;

use Symfony\Component\DependencyInjection\Compiler\CompilerPassInterface;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Twig\Extra\Html\HtmlExtension;

/**
 * Registers the Twig function "html_classes" in projects that do not use TwigExtraBundle.
 */
final class HtmlExtensionPass implements CompilerPassInterface
{
    private const string SERVICE_ID = 'twig.extension.html';

    public function process(ContainerBuilder $container): void
    {
        if ($container->has(self::SERVICE_ID) || $container->has(HtmlExtension::class)) {
            return;
        }

        $container->register(self::SERVICE_ID, HtmlExtension::class)->addTag('twig.extension');
    }
}
