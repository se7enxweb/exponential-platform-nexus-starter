<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\DependencyInjection\Compiler;

use Exponential\Platform\CustomTags\Media\MediaResolver;
use Symfony\Component\DependencyInjection\Compiler\CompilerPassInterface;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Reference;

/**
 * Gives the media resolver the repository services of whichever Platform generation the project runs (their service
 * ids differ between generations). A service that is not there stays null: the media tags then render their empty
 * state instead of failing.
 */
final class MediaServicesPass implements CompilerPassInterface
{
    const LOCATION_SERVICE = array( 'Ibexa\\Contracts\\Core\\Repository\\LocationService', 'ibexa.api.service.location',
                                    'eZ\\Publish\\API\\Repository\\LocationService', 'ezpublish.api.service.location' );
    const CONTENT_SERVICE = array( 'Ibexa\\Contracts\\Core\\Repository\\ContentService', 'ibexa.api.service.content',
                                   'eZ\\Publish\\API\\Repository\\ContentService', 'ezpublish.api.service.content' );
    const VARIATION_HANDLER = array( 'ibexa.field_type.ibexa_image.variation_service', 'ibexa.field_type.ezimage.variation_service',
                                     'Ibexa\\Contracts\\Core\\Variation\\VariationHandler', 'ezpublish.fieldType.ezimage.variation_service',
                                     'eZ\\Publish\\SPI\\Variation\\VariationHandler' );
    const ROUTER = array( 'router' );

    public function process( ContainerBuilder $container ): void
    {
        if ( !$container->hasDefinition( MediaResolver::class ) )
        {
            return;
        }
        $definition = $container->getDefinition( MediaResolver::class );
        foreach ( array( self::LOCATION_SERVICE, self::CONTENT_SERVICE, self::VARIATION_HANDLER, self::ROUTER ) as $index => $ids )
        {
            $definition->replaceArgument( $index, self::first( $container, $ids ) );
        }
    }

    /**
     * @param ContainerBuilder $container
     * @param string[] $ids
     * @return Reference|null
     */
    private static function first( ContainerBuilder $container, array $ids )
    {
        foreach ( $ids as $id )
        {
            if ( $container->has( $id ) )
            {
                return new Reference( $id );
            }
        }
        return null;
    }
}
