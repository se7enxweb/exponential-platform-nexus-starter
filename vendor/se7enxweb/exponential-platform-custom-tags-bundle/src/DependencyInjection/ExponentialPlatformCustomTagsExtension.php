<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\DependencyInjection;

use Exponential\Platform\CustomTags\Config\RichTextConfigBuilder;
use Exponential\Platform\CustomTags\Generation;
use Exponential\Platform\CustomTags\Library\LibraryLoader;
use Symfony\Component\Config\Definition\Processor;
use Symfony\Component\Config\FileLocator;
use Symfony\Component\Config\Resource\DirectoryResource;
use Symfony\Component\Config\Resource\FileResource;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Extension\Extension;
use Symfony\Component\DependencyInjection\Extension\PrependExtensionInterface;
use Symfony\Component\DependencyInjection\Loader\YamlFileLoader;

/**
 * Loads the services and writes the rich text configuration of the library before the rich text bundle reads
 * its own: custom_tags for every tag and alias, and for each configured scope the offered tags and their toolbar.
 */
final class ExponentialPlatformCustomTagsExtension extends Extension implements PrependExtensionInterface
{
    public function getAlias(): string
    {
        return Configuration::ROOT;
    }

    public function load( array $configs, ContainerBuilder $container ): void
    {
        $config = $this->processConfiguration( new Configuration(), $configs );
        $container->setParameter( 'exponential_platform_custom_tags.library_paths', self::libraryPaths( $config, $container ) );
        $container->setParameter( 'exponential_platform_custom_tags.color_tokens', $config['color_tokens'] );
        $container->setParameter( 'exponential_platform_custom_tags.validation', $config['validation'] );
        $container->setParameter( 'exponential_platform_custom_tags.assets', $config['assets'] );
        $container->setParameter( 'exponential_platform_custom_tags.stylesheets', $config['stylesheets'] );
        $container->setParameter( 'exponential_platform_custom_tags.consent_frame_hosts', $config['consent_frame_hosts'] );
        $container->setParameter( 'exponential_platform_custom_tags.translation_prefix', Generation::TRANSLATION_PREFIX );
        $container->setParameter( 'exponential_platform_custom_tags.bundle_dir', dirname( __DIR__ ) );
        $loader = new YamlFileLoader( $container, new FileLocator( dirname( __DIR__ ) . '/Resources/config' ) );
        $loader->load( 'services.yaml' );
        $container->getDefinition( 'Exponential\\Platform\\CustomTags\\Bridge\\RichTextValidator' )->addTag( Generation::VALIDATOR_TAG );
    }

    public function prepend( ContainerBuilder $container ): void
    {
        $config = ( new Processor() )->processConfiguration( new Configuration(), $container->getExtensionConfig( Configuration::ROOT ) );
        $paths = self::libraryPaths( $config, $container );
        foreach ( LibraryLoader::files( $paths ) as $file )
        {
            $container->addResource( new FileResource( $file ) );
        }
        foreach ( $paths as $path )
        {
            if ( is_dir( $path ) )
            {
                $container->addResource( new DirectoryResource( $path, '/\.yaml$/' ) );
            }
        }
        $library = LibraryLoader::load( $paths );
        $builder = new RichTextConfigBuilder( $library, Generation::DESIGN_NAMESPACE, Generation::EDITOR, $config['color_tokens'] );
        $container->prependExtensionConfig( Generation::RICHTEXT_CONFIG_ROOT, array( 'custom_tags' => $builder->customTags() ) );
        $editor = $builder->editorSettings( $library->offered( $config['tag_set'], $config['enabled'], $config['disabled'] ) );
        $system = array();
        foreach ( $config['scopes'] as $scope )
        {
            $system[$scope] = array( 'fieldtypes' => array( Generation::SITEACCESS_FIELDTYPE_KEY => $editor ) );
        }
        if ( $system )
        {
            $container->prependExtensionConfig( Generation::SITEACCESS_CONFIG_ROOT, array( 'system' => $system ) );
        }
    }

    /**
     * The bundle's library and the project's own library files, %kernel.project_dir% resolved.
     *
     * @param array $config
     * @param ContainerBuilder $container
     * @return string[]
     */
    private static function libraryPaths( array $config, ContainerBuilder $container )
    {
        $paths = array( dirname( __DIR__ ) . '/Resources/config/library' );
        foreach ( $config['library_paths'] as $path )
        {
            $paths[] = (string)$container->getParameterBag()->resolveValue( $path );
        }
        return $paths;
    }
}
