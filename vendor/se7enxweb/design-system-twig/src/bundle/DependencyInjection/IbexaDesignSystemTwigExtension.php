<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DesignSystemTwig\DependencyInjection;

use Symfony\Component\Config\FileLocator;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Extension\PrependExtensionInterface;
use Symfony\Component\DependencyInjection\Loader\PhpFileLoader;
use Symfony\Component\HttpKernel\DependencyInjection\ConfigurableExtension;

final class IbexaDesignSystemTwigExtension extends ConfigurableExtension implements PrependExtensionInterface
{
    public const string ALIAS = 'ibexa_design_system_twig';

    private const array TWIG_COMPONENT_CONFIG = [
        'anonymous_template_directory' => 'components/',
        'defaults' => [
            'App\Twig\Components\\' => 'components/',
            'Ibexa\DesignSystemTwig\Twig\Components\\' => [
                'template_directory' => '@ibexadesign/design_system/components/',
                'name_prefix' => 'ibexa',
            ],
        ],
    ];

    /**
     * Prepended settings have the lowest priority: whatever the project configures itself wins.
     */
    public function prepend(ContainerBuilder $container): void
    {
        $container->prependExtensionConfig('twig_component', self::TWIG_COMPONENT_CONFIG);

        if ($container->hasExtension('jms_translation')) {
            $container->prependExtensionConfig('jms_translation', self::getTranslationExtractionConfig());
        }
    }

    /**
     * @param array{icon_sprite: string} $mergedConfig
     */
    protected function loadInternal(array $mergedConfig, ContainerBuilder $container): void
    {
        $container->setParameter('ibexa.design_system_twig.icon_sprite', $mergedConfig['icon_sprite']);

        $loader = new PhpFileLoader($container, new FileLocator(__DIR__ . '/../Resources/config'));
        $loader->load('services.php');
    }

    /**
     * @return array<string, mixed>
     */
    private static function getTranslationExtractionConfig(): array
    {
        $packageDirectory = dirname(__DIR__, 3);

        return [
            'configs' => [
                self::ALIAS => [
                    'dirs' => [$packageDirectory . '/src'],
                    'excluded_dirs' => ['Behat'],
                    'output_dir' => $packageDirectory . '/src/bundle/Resources/translations',
                    'output_format' => 'xliff',
                ],
            ],
        ];
    }
}
