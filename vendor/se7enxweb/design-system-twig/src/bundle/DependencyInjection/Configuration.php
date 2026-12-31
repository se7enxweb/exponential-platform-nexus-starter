<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DesignSystemTwig\DependencyInjection;

use Symfony\Component\Config\Definition\Builder\TreeBuilder;
use Symfony\Component\Config\Definition\ConfigurationInterface;

final class Configuration implements ConfigurationInterface
{
    private const string DEFAULT_ICON_SPRITE = '/bundles/ibexaadminuiassets/vendors/ids-assets/dist/img/all-icons.svg';

    public function getConfigTreeBuilder(): TreeBuilder
    {
        $treeBuilder = new TreeBuilder(IbexaDesignSystemTwigExtension::ALIAS);
        $treeBuilder->getRootNode()
            ->children()
                ->scalarNode('icon_sprite')
                    ->info('Public address of the SVG file that contains all icons')
                    ->cannotBeEmpty()
                    ->defaultValue(self::DEFAULT_ICON_SPRITE)
                ->end()
            ->end();

        return $treeBuilder;
    }
}
