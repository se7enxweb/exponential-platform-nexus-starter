<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\DependencyInjection;

use Exponential\Platform\CustomTags\Generation;
use Exponential\Platform\CustomTags\Library\Attribute;
use Symfony\Component\Config\Definition\Builder\TreeBuilder;
use Symfony\Component\Config\Definition\ConfigurationInterface;

/**
 * exponential_platform_custom_tags:
 *     tag_set: default        # default (the curated set), all or none
 *     enabled: []             # tags offered in addition
 *     disabled: []            # tags not offered (stored ones still render)
 *     scopes: [admin_group]   # siteaccess scopes whose editor offers the tags
 *     library_paths: []       # more library yaml files or directories (the project's own tags)
 *     color_tokens: [...]     # the values of color attributes
 *     validation: true        # check typed values and nesting when content is saved
 *     assets: true            # templates add the shared stylesheet and scripts once per page
 *     consent_frame_hosts: [] # more hosts third-party tags may load from after consent (the kernel's list is built in)
 */
final class Configuration implements ConfigurationInterface
{
    const ROOT = 'exponential_platform_custom_tags';

    public function getConfigTreeBuilder(): TreeBuilder
    {
        if ( method_exists( TreeBuilder::class, 'getRootNode' ) )
        {
            $treeBuilder = new TreeBuilder( self::ROOT );
            $root = $treeBuilder->getRootNode();
        }
        else
        {
            $treeBuilder = new TreeBuilder();
            $root = $treeBuilder->root( self::ROOT );
        }
        $root
            ->children()
                ->enumNode( 'tag_set' )->values( array( 'default', 'all', 'none' ) )->defaultValue( 'default' )->end()
                ->arrayNode( 'enabled' )->scalarPrototype()->end()->defaultValue( array() )->end()
                ->arrayNode( 'disabled' )->scalarPrototype()->end()->defaultValue( array() )->end()
                ->arrayNode( 'scopes' )->scalarPrototype()->end()->defaultValue( array( Generation::EDITOR_SCOPE ) )->end()
                ->arrayNode( 'library_paths' )->scalarPrototype()->end()->defaultValue( array() )->end()
                ->arrayNode( 'color_tokens' )->scalarPrototype()->end()->defaultValue( Attribute::DEFAULT_COLOR_TOKENS )->end()
                ->booleanNode( 'validation' )->defaultTrue()->end()
                ->booleanNode( 'assets' )->defaultTrue()->end()
                ->booleanNode( 'stylesheets' )->defaultTrue()->end()
                ->arrayNode( 'consent_frame_hosts' )->scalarPrototype()->end()->defaultValue( array() )->end()
            ->end();
        return $treeBuilder;
    }
}
