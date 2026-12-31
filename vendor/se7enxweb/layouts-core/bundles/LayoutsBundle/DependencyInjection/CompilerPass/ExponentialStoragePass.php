<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\DependencyInjection\CompilerPass;

use Symfony\Component\DependencyInjection\Compiler\CompilerPassInterface;
use Symfony\Component\DependencyInjection\ContainerBuilder;

/**
 * Provides the locales configured in the CMS to the storage which reads the tables of Exponential Layouts.
 */
final class ExponentialStoragePass implements CompilerPassInterface
{
    private const string SERVICE_NAME = 'netgen_layouts.persistence.exponential.locale_mapper';

    private const string CONVERSION_MAP = 'ibexa.locale.conversion_map';

    public function process(ContainerBuilder $container): void
    {
        if ($container->has(self::SERVICE_NAME) && $container->hasParameter(self::CONVERSION_MAP)) {
            $container->findDefinition(self::SERVICE_NAME)->replaceArgument(2, '%' . self::CONVERSION_MAP . '%');
        }
    }
}
