<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Media;

/**
 * The images and files the media tags show, read from the content repository by location id: the Platform
 * counterpart of the kernel's fetch( 'customtag', 'media_image' | 'media_images' | 'media_file' | 'media_files' ).
 * Each result is a plain array the templates print escaped, in the kernel's form:
 *
 *   image   url, width, height, full_url (the original), alt, name, node_url; null when there is no readable image
 *   images  the images of the children of a location, in its sort order
 *   file    url (the download address), name, filename, mime, size, node_url, poster (an image or null);
 *           with a kind (audio, video, image, pdf) only a file of that kind
 *   files   the files of the children
 *
 * The repository services are used through the methods every Platform generation has (loadLocation,
 * loadLocationChildren, loadContentByContentInfo, getVariation, generate), so one class serves them all. Without
 * them (a project without a repository, the tests) every lookup is empty and a tag renders its empty state.
 * A location the current user may not read is skipped: the repository refuses it.
 */
final class MediaResolver
{
    /** The image aliases a tag may ask for (as in the kernel) */
    const ALIASES = array( 'reference', 'small', 'tiny', 'medium', 'large', 'original' );

    /** The most children a list returns */
    const MAX_LIMIT = 100;

    const IMAGE_TYPES = array( 'ezimage', 'ibexa_image' );
    const FILE_TYPES = array( 'ezbinaryfile', 'ezmedia', 'ibexa_binaryfile', 'ibexa_media' );
    const DOWNLOAD_ROUTES = array( 'ibexa.content.download', 'ez_content_download' );
    const LOCATION_ROUTES = array( 'ibexa.url.alias', 'ez_urlalias' );

    /** @var object|null */
    private $locationService;
    /** @var object|null */
    private $contentService;
    /** @var object|null */
    private $variationHandler;
    /** @var object|null */
    private $router;

    /**
     * @param object|null $locationService loadLocation( id ), loadLocationChildren( location, offset, limit )
     * @param object|null $contentService loadContentByContentInfo( contentInfo )
     * @param object|null $variationHandler getVariation( field, versionInfo, alias )
     * @param object|null $router generate( route, parameters )
     */
    public function __construct( $locationService = null, $contentService = null, $variationHandler = null, $router = null )
    {
        $this->locationService = is_object( $locationService ) && method_exists( $locationService, 'loadLocation' ) ? $locationService : null;
        $this->contentService = is_object( $contentService ) && method_exists( $contentService, 'loadContentByContentInfo' ) ? $contentService : null;
        $this->variationHandler = is_object( $variationHandler ) && method_exists( $variationHandler, 'getVariation' ) ? $variationHandler : null;
        $this->router = is_object( $router ) && method_exists( $router, 'generate' ) ? $router : null;
    }

    /** @return bool true when images and files can be read */
    public function isAvailable()
    {
        return $this->locationService !== null && $this->contentService !== null;
    }

    /**
     * @param string $kind image, images, file or files
     * @param array $parameters the kernel's fetch parameters (node_id / parent_node_id, alias, kind, limit)
     * @return array|null
     */
    public function fetch( $kind, array $parameters )
    {
        $alias = isset( $parameters['alias'] ) ? (string)$parameters['alias'] : '';
        $fileKind = isset( $parameters['kind'] ) ? (string)$parameters['kind'] : '';
        switch ( (string)$kind )
        {
            case 'image':
                return $this->image( self::id( $parameters, 'node_id' ), $alias !== '' ? $alias : 'large' );
            case 'images':
                return $this->images( self::id( $parameters, 'parent_node_id' ), $alias !== '' ? $alias : 'medium', isset( $parameters['limit'] ) ? (int)$parameters['limit'] : 24 );
            case 'file':
                return $this->file( self::id( $parameters, 'node_id' ), $fileKind );
            case 'files':
                return $this->files( self::id( $parameters, 'parent_node_id' ), $fileKind, isset( $parameters['limit'] ) ? (int)$parameters['limit'] : 50 );
        }
        return null;
    }

    /**
     * @param int $locationId
     * @param string $alias
     * @return array|null
     */
    public function image( $locationId, $alias = 'large' )
    {
        $location = $this->location( $locationId );
        return $location ? $this->imageOf( $location, $alias ) : null;
    }

    /**
     * @param int $parentLocationId
     * @param string $alias
     * @param int $limit
     * @return array[]
     */
    public function images( $parentLocationId, $alias = 'medium', $limit = 24 )
    {
        $images = array();
        foreach ( $this->children( $parentLocationId, $limit ) as $child )
        {
            $image = $this->imageOf( $child, $alias );
            if ( $image )
            {
                $images[] = $image;
            }
        }
        return $images;
    }

    /**
     * @param int $locationId
     * @param string $kind audio, video, image, pdf or '' for any file
     * @return array|null
     */
    public function file( $locationId, $kind = '' )
    {
        $location = $this->location( $locationId );
        $file = $location ? $this->fileOf( $location ) : null;
        return $file && self::isKind( $file['mime'], $kind ) ? $file : null;
    }

    /**
     * @param int $parentLocationId
     * @param string $kind
     * @param int $limit
     * @return array[]
     */
    public function files( $parentLocationId, $kind = '', $limit = 50 )
    {
        $files = array();
        foreach ( $this->children( $parentLocationId, $limit ) as $child )
        {
            $file = $this->fileOf( $child );
            if ( $file && self::isKind( $file['mime'], $kind ) )
            {
                $files[] = $file;
            }
        }
        return $files;
    }

    /**
     * True when a MIME type belongs to a kind.
     *
     * @param string $mime
     * @param string $kind audio, video, image, pdf or ''
     * @return bool
     */
    public static function isKind( $mime, $kind )
    {
        $mime = strtolower( (string)$mime );
        switch ( (string)$kind )
        {
            case '':
                return true;
            case 'pdf':
                return $mime === 'application/pdf';
            case 'audio':
            case 'video':
            case 'image':
                return strpos( $mime, $kind . '/' ) === 0;
        }
        return false;
    }

    /**
     * @param array $parameters
     * @param string $key
     * @return int
     */
    private static function id( array $parameters, $key )
    {
        $value = isset( $parameters[$key] ) ? $parameters[$key] : 0;
        if ( is_string( $value ) && preg_match( '#^(?:ezlocation|eznode)://(\d+)$#', $value, $match ) )
        {
            return (int)$match[1];
        }
        return is_numeric( $value ) ? (int)$value : 0;
    }

    /**
     * @param int $locationId
     * @return object|null
     */
    private function location( $locationId )
    {
        $locationId = (int)$locationId;
        if ( $locationId <= 0 || !$this->isAvailable() )
        {
            return null;
        }
        try
        {
            return $this->locationService->loadLocation( $locationId );
        }
        catch ( \Throwable $e )
        {
            return null;
        }
    }

    /**
     * @param int $parentLocationId
     * @param int $limit
     * @return object[]
     */
    private function children( $parentLocationId, $limit )
    {
        $parent = $this->location( $parentLocationId );
        if ( !$parent || !method_exists( $this->locationService, 'loadLocationChildren' ) )
        {
            return array();
        }
        $limit = max( 1, min( self::MAX_LIMIT, (int)$limit ) );
        try
        {
            $list = $this->locationService->loadLocationChildren( $parent, 0, $limit );
        }
        catch ( \Throwable $e )
        {
            return array();
        }
        $locations = is_object( $list ) && isset( $list->locations ) ? $list->locations : ( is_array( $list ) ? $list : array() );
        return array_slice( array_values( (array)$locations ), 0, $limit );
    }

    /**
     * @param object $location
     * @return object|null
     */
    private function content( $location )
    {
        try
        {
            return $this->contentService->loadContentByContentInfo( $location->contentInfo );
        }
        catch ( \Throwable $e )
        {
            return null;
        }
    }

    /**
     * The first field of one of the given field types that holds a value.
     *
     * @param object $content
     * @param string[] $types
     * @return object|null
     */
    private static function field( $content, array $types )
    {
        $fields = method_exists( $content, 'getFields' ) ? $content->getFields() : array();
        foreach ( $fields as $field )
        {
            $type = isset( $field->fieldTypeIdentifier ) ? (string)$field->fieldTypeIdentifier : '';
            if ( !in_array( $type, $types, true ) || !isset( $field->value ) || !is_object( $field->value ) )
            {
                continue;
            }
            $value = $field->value;
            if ( ( isset( $value->uri ) && (string)$value->uri !== '' ) || ( isset( $value->id ) && (string)$value->id !== '' ) )
            {
                return $field;
            }
        }
        return null;
    }

    /**
     * @param object $location
     * @param string $alias
     * @return array|null
     */
    private function imageOf( $location, $alias )
    {
        $content = $this->content( $location );
        $field = $content ? self::field( $content, self::IMAGE_TYPES ) : null;
        if ( !$field )
        {
            return null;
        }
        $alias = in_array( (string)$alias, self::ALIASES, true ) ? (string)$alias : 'large';
        $value = $field->value;
        $original = array( 'url' => isset( $value->uri ) ? (string)$value->uri : '',
                           'width' => isset( $value->width ) ? (int)$value->width : 0,
                           'height' => isset( $value->height ) ? (int)$value->height : 0 );
        $variant = $original;
        if ( $alias !== 'original' && $this->variationHandler )
        {
            try
            {
                $versionInfo = method_exists( $content, 'getVersionInfo' ) ? $content->getVersionInfo() : $content->versionInfo;
                $variation = $this->variationHandler->getVariation( $field, $versionInfo, $alias );
                if ( is_object( $variation ) && isset( $variation->uri ) && (string)$variation->uri !== '' )
                {
                    $variant = array( 'url' => (string)$variation->uri,
                                      'width' => isset( $variation->width ) ? (int)$variation->width : 0,
                                      'height' => isset( $variation->height ) ? (int)$variation->height : 0 );
                }
            }
            catch ( \Throwable $e )
            {
            }
        }
        if ( $variant['url'] === '' )
        {
            return null;
        }
        return array( 'url' => $variant['url'],
                      'width' => $variant['width'],
                      'height' => $variant['height'],
                      'full_url' => $original['url'] !== '' ? $original['url'] : $variant['url'],
                      'alt' => isset( $value->alternativeText ) ? (string)$value->alternativeText : '',
                      'name' => self::name( $content ),
                      'node_url' => $this->route( self::LOCATION_ROUTES, array( 'locationId' => (int)$location->id ) ) );
    }

    /**
     * @param object $location
     * @return array|null
     */
    private function fileOf( $location )
    {
        $content = $this->content( $location );
        $field = $content ? self::field( $content, self::FILE_TYPES ) : null;
        if ( !$field )
        {
            return null;
        }
        $value = $field->value;
        $filename = isset( $value->fileName ) ? (string)$value->fileName : '';
        $url = $this->route( self::DOWNLOAD_ROUTES, array( 'contentId' => (int)$content->contentInfo->id,
                                                           'fieldIdentifier' => (string)$field->fieldDefIdentifier,
                                                           'filename' => $filename ) );
        if ( $url === '' )
        {
            return null;
        }
        return array( 'url' => $url,
                      'name' => self::name( $content ),
                      'filename' => $filename,
                      'mime' => isset( $value->mimeType ) ? (string)$value->mimeType : '',
                      'size' => isset( $value->fileSize ) ? (int)$value->fileSize : 0,
                      'node_url' => $this->route( self::LOCATION_ROUTES, array( 'locationId' => (int)$location->id ) ),
                      'poster' => $this->imageOf( $location, 'large' ) );
    }

    /**
     * @param object $content
     * @return string
     */
    private static function name( $content )
    {
        if ( method_exists( $content, 'getName' ) )
        {
            return (string)$content->getName();
        }
        return isset( $content->contentInfo->name ) ? (string)$content->contentInfo->name : '';
    }

    /**
     * @param string[] $routes the route names of the generations, newest first
     * @param array $parameters
     * @return string
     */
    private function route( array $routes, array $parameters )
    {
        if ( !$this->router )
        {
            return '';
        }
        foreach ( $routes as $route )
        {
            try
            {
                return (string)$this->router->generate( $route, $parameters );
            }
            catch ( \Throwable $e )
            {
                continue;
            }
        }
        return '';
    }
}
