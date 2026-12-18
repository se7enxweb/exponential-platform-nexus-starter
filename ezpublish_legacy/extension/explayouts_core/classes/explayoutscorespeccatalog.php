<?php
/**
 * What the layouts of this installation can hold, read from its settings and block handlers: the catalog the spec
 * validator checks against and the read operations of expLayoutsCoreSpecService answer with.
 *
 *   layout_types       identifier => identifier, name, group, zones
 *   blocks             identifier => identifier, name, category, groups (site, mail, admin it is offered in),
 *                      view_types, mail_view_types, view_type_names, item_view_types, placeholders, is_container,
 *                      has_collection, content_parameters, parameters (name => definition, format, group, hidden,
 *                      reference, schema)
 *   queries            identifier => identifier, name, parameters (as for blocks)
 *   shared_layouts     identifier => id, identifier, name, group, zones (published shared layouts only)
 *   rule_target_types, rule_condition_types
 *   allowed_groups     the layout groups specs may change ([SpecSettings] AllowedGroups[])
 *   limits             expLayoutsCoreSpecValidator::$defaultLimits with [SpecSettings]
 *
 * Settings ([SpecSettings] of explayouts.ini):
 *   RawHtmlParameters[]=<block>/<parameter>   raw HTML, refused unless AllowRawHtml=enabled
 *   RichTextParameters[]=<block>/<parameter>  rich text, through the allowlist
 *   UrlParameterNames[]=<parameter>           links (also every parameter whose name ends in _url or :url)
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreSpecCatalog
{
    /** The defaults when explayouts.ini has no [SpecSettings] (an explayouts_core without its settings). */
    public static $defaultSettings = array(
        'AllowedGroups' => array( 'site', 'mail' ),
        'RawHtmlParameters' => array( 'html/content' ),
        'RichTextParameters' => array( 'rich_text/content' ),
        'UrlParameterNames' => array( 'link', 'url', 'href', 'image_url', 'link_url', 'video_url', 'embed_url', 'src' ),
        'MaxSpecBytes' => 1048576,
        'MaxBlocksPerApply' => 200,
        'MaxDepth' => 4,
        'MaxParameterBytes' => 65536,
        'MaxCollectionItems' => 100,
        'AllowRawHtml' => 'disabled',
        'HistoryLimit' => 200,
        'PublishChannels' => array( 'cli', 'tron', 'api' ),
    );

    /** Rule target and condition types when the resolver does not list its own. */
    public static $fallbackTargetTypes = array( 'path_prefix', 'path_info_prefix', 'path', 'path_regex', 'node', 'subtree', 'route', 'module', 'module_view' );
    public static $fallbackConditionTypes = array( 'siteaccess', 'content_type', 'class', 'query_parameter', 'route_parameter', 'time' );

    /**
     * A [SpecSettings] value of explayouts.ini, or its default.
     */
    public static function setting( $name )
    {
        $default = isset( self::$defaultSettings[$name] ) ? self::$defaultSettings[$name] : null;
        if ( !class_exists( 'eZINI' ) )
            return $default;
        $ini = eZINI::instance( 'explayouts.ini' );
        if ( !$ini->hasVariable( 'SpecSettings', $name ) )
            return $default;
        $value = $ini->variable( 'SpecSettings', $name );
        if ( is_array( $default ) )
            return array_values( array_filter( array_map( 'trim', (array)$value ), 'strlen' ) );
        if ( is_int( $default ) )
            return max( 0, (int)$value );
        return (string)$value;
    }

    public static function limits()
    {
        return array(
            'max_spec_bytes' => self::setting( 'MaxSpecBytes' ),
            'max_blocks' => self::setting( 'MaxBlocksPerApply' ),
            'max_depth' => max( 1, self::setting( 'MaxDepth' ) ),
            'max_parameter_bytes' => self::setting( 'MaxParameterBytes' ),
            'max_collection_items' => self::setting( 'MaxCollectionItems' ),
            'max_offset' => 10000,
            'allow_raw_html' => self::setting( 'AllowRawHtml' ) === 'enabled',
        );
    }

    /**
     * The whole catalog.
     *
     * @return array
     */
    public static function build()
    {
        return array(
            'layout_types' => self::layoutTypes(),
            'blocks' => self::blocks(),
            'queries' => self::queries(),
            'shared_layouts' => self::sharedLayouts(),
            'rule_target_types' => self::ruleTypes( 'target' ),
            'rule_condition_types' => self::ruleTypes( 'condition' ),
            'allowed_groups' => self::setting( 'AllowedGroups' ),
            'limits' => self::limits(),
        );
    }

    public static function layoutTypes()
    {
        $types = array();
        foreach ( expLayoutsLayoutType::getAvailableTypes( false ) as $type )
        {
            $identifier = (string)$type['identifier'];
            $types[$identifier] = array(
                'identifier' => $identifier,
                'name' => (string)$type['name'],
                'group' => (string)$type['group'],
                'zones' => array_values( array_map( 'strval', expLayoutsLayoutType::getZones( $identifier ) ) ),
            );
        }
        ksort( $types );
        return $types;
    }

    /**
     * The groups a block definition is offered in.
     */
    protected static function blockGroups( $identifier )
    {
        $groups = array();
        foreach ( array( 'site', 'mail', 'admin' ) as $group )
        {
            $list = method_exists( 'expLayoutsBlockHandlerFactory', 'blocksForGroup' )
                ? (array)expLayoutsBlockHandlerFactory::blocksForGroup( $group )
                : ( $group === 'mail' ? array() : expLayoutsBlockHandlerFactory::getAvailableBlocks() );
            if ( in_array( $identifier, $list, true ) )
                $groups[] = $group;
        }
        return $groups;
    }

    /**
     * Every block definition of the installation (of any group), or only the ones asked for.
     *
     * @param string[]|null $only
     * @return array
     */
    public static function blocks( $only = null )
    {
        $identifiers = expLayoutsBlockHandlerFactory::getAvailableBlocks();
        if ( method_exists( 'expLayoutsBlockHandlerFactory', 'blocksForGroup' ) )
            foreach ( array( 'mail', 'admin' ) as $group )
                $identifiers = array_merge( $identifiers, (array)expLayoutsBlockHandlerFactory::blocksForGroup( $group ) );
        $identifiers = array_values( array_unique( array_map( 'strval', $identifiers ) ) );

        $limits = self::limits();
        $blocks = array();
        foreach ( $identifiers as $identifier )
        {
            if ( is_array( $only ) && !in_array( $identifier, $only, true ) )
                continue;
            // a block type whose handler fails is left out of the catalog (and so cannot be written through a spec);
            // the others are not held up by it
            try
            {
                $info = expLayoutsBlockHandlerFactory::getBlockInfo( $identifier );
                $handler = expLayoutsBlockHandlerFactory::get( $identifier );
                if ( !is_array( $info ) || !is_object( $handler ) )
                    continue;
                $definitions = (array)$handler->getParameters();
            }
            catch ( Throwable $e )
            {
                self::handlerFailed( 'block type ' . $identifier, $e );
                continue;
            }
            if ( class_exists( 'expLayoutsStandardDesignParameters' ) )
                $definitions = $definitions + expLayoutsStandardDesignParameters::get();
            $hidden = isset( $info['hidden_parameters'] ) ? (array)$info['hidden_parameters'] : array();
            $content = isset( $info['content_parameters'] ) ? (array)$info['content_parameters'] : array();

            $parameters = array();
            $flat = expLayoutsCoreSpecSchema::flatten( $definitions );
            foreach ( $flat as $name => $definition )
            {
                $top = self::topParent( $name, $flat );
                $format = self::parameterFormat( $identifier, $name, $definition );
                $reference = self::parameterReference( $name, $definition );
                $group = in_array( $top, $content, true ) ? 'content' : 'design';
                $annotations = array( 'x-group' => $group, 'x-format' => $format );
                if ( $reference )
                    $annotations['x-reference'] = $reference;
                if ( in_array( $name, $hidden, true ) )
                    $annotations['x-hidden'] = true;
                $parameters[$name] = array(
                    'definition' => $definition,
                    'format' => $format,
                    'group' => $group,
                    'hidden' => in_array( $name, $hidden, true ),
                    'reference' => $reference,
                    'schema' => expLayoutsCoreSpecSchema::parameterSchema( $definition, $annotations, $limits['max_parameter_bytes'] ),
                );
            }
            ksort( $parameters );

            $mailViewTypes = method_exists( 'expLayoutsBlockHandlerFactory', 'mailViewTypes' )
                ? array_values( array_map( 'strval', (array)expLayoutsBlockHandlerFactory::mailViewTypes( $identifier ) ) ) : array();

            $blocks[$identifier] = array(
                'identifier' => $identifier,
                'name' => (string)$info['name'],
                'category' => (string)$info['category'],
                'groups' => self::blockGroups( $identifier ),
                'view_types' => array_values( array_map( 'strval', (array)$info['view_types'] ) ),
                'mail_view_types' => $mailViewTypes,
                'view_type_names' => isset( $info['view_type_names'] ) ? (array)$info['view_type_names'] : array(),
                'item_view_types' => isset( $info['item_view_types'] ) ? (array)$info['item_view_types'] : array(),
                'placeholders' => array_values( array_map( 'strval', (array)$info['placeholders'] ) ),
                'is_container' => !empty( $info['is_container'] ),
                'has_collection' => !empty( $info['has_collection'] ),
                'content_parameters' => array_values( $content ),
                'parameters' => $parameters,
            );
            $blocks[$identifier]['schema'] = expLayoutsCoreSpecSchema::blockSchema( $blocks[$identifier] );
        }
        ksort( $blocks );
        return $blocks;
    }

    /**
     * The top-level parameter a flattened parameter belongs to (itself when it is one).
     */
    public static function topParent( $name, array $flat )
    {
        $seen = array();
        while ( isset( $flat[$name]['x-parent'] ) && !isset( $seen[$name] ) )
        {
            $seen[$name] = true;
            $name = (string)$flat[$name]['x-parent'];
        }
        return $name;
    }

    /**
     * plain, rich-html, raw-html, url, or none for a parameter that is not text.
     */
    public static function parameterFormat( $block, $name, array $definition )
    {
        $type = isset( $definition['type'] ) ? (string)$definition['type'] : 'string';
        if ( !in_array( $type, array( 'string', 'text', 'textarea' ), true ) )
            return 'none';
        $key = $block . '/' . $name;
        if ( in_array( $key, self::setting( 'RawHtmlParameters' ), true ) )
            return 'raw-html';
        if ( in_array( $key, self::setting( 'RichTextParameters' ), true ) )
            return 'rich-html';
        if ( in_array( $name, self::setting( 'UrlParameterNames' ), true ) || preg_match( '/(_url|:url)$/', $name ) )
            return 'url';
        return 'plain';
    }

    /**
     * node for a browse parameter that holds a node id (the transfer format's node parameters and background
     * images), null otherwise.
     */
    public static function parameterReference( $name, array $definition )
    {
        $type = isset( $definition['type'] ) ? (string)$definition['type'] : '';
        if ( $type !== 'browse' )
            return null;
        if ( in_array( $name, expLayoutsCoreTransferDiff::$nodeParameters, true ) || preg_match( '/:image$/', $name ) )
            return 'node';
        return null;
    }

    protected static function handlerFailed( $what, Throwable $e )
    {
        if ( class_exists( 'eZDebug' ) )
            eZDebug::writeError( 'The ' . $what . ' is left out of the layout spec catalog: ' . $e->getMessage(), __METHOD__ );
    }

    public static function queries()
    {
        $limits = self::limits();
        $queries = array();
        foreach ( expLayoutsQueryHandlerFactory::getAvailableQueries() as $identifier )
        {
            try
            {
                $handler = expLayoutsQueryHandlerFactory::get( $identifier );
                if ( !is_object( $handler ) )
                    continue;
                $definitions = method_exists( $handler, 'getParameters' ) ? (array)$handler->getParameters() : array();
            }
            catch ( Throwable $e )
            {
                self::handlerFailed( 'query type ' . $identifier, $e );
                continue;
            }
            $parameters = array();
            foreach ( expLayoutsCoreSpecSchema::flatten( $definitions ) as $name => $definition )
            {
                $format = self::parameterFormat( 'query:' . $identifier, $name, $definition );
                $reference = isset( expLayoutsCoreTransferDiff::$queryReferenceKeys[$name] ) ? expLayoutsCoreTransferDiff::$queryReferenceKeys[$name] : self::parameterReference( $name, $definition );
                $annotations = array( 'x-format' => $format );
                if ( $reference )
                    $annotations['x-reference'] = $reference;
                $parameters[$name] = array(
                    'definition' => $definition,
                    'format' => $format,
                    'group' => 'query',
                    'hidden' => false,
                    'reference' => $reference,
                    'schema' => expLayoutsCoreSpecSchema::parameterSchema( $definition, $annotations, $limits['max_parameter_bytes'] ),
                );
            }
            ksort( $parameters );
            $queries[(string)$identifier] = array(
                'identifier' => (string)$identifier,
                'name' => method_exists( $handler, 'getName' ) ? (string)$handler->getName() : (string)$identifier,
                'parameters' => $parameters,
            );
        }
        ksort( $queries );
        return $queries;
    }

    public static function sharedLayouts()
    {
        $shared = array();
        $list = expLayoutsLayout::fetchShared( 2 );
        foreach ( is_array( $list ) ? $list : array() as $layout )
        {
            $identifier = (string)$layout->attribute( 'identifier' );
            $zones = array();
            foreach ( expLayoutsZone::fetchByLayout( (int)$layout->attribute( 'id' ), 2 ) as $zone )
                $zones[] = (string)$zone->attribute( 'identifier' );
            $shared[$identifier] = array(
                'id' => (int)$layout->attribute( 'id' ),
                'identifier' => $identifier,
                'name' => (string)$layout->attribute( 'name' ),
                'group' => expLayoutsLayoutType::getGroup( (string)$layout->attribute( 'layout_type' ) ),
                'zones' => array_values( array_unique( $zones ) ),
            );
        }
        ksort( $shared );
        return $shared;
    }

    public static function ruleTypes( $kind )
    {
        $constant = 'expLayoutsResolver::' . strtoupper( $kind ) . '_TYPES';
        if ( class_exists( 'expLayoutsResolver' ) && defined( $constant ) )
            return array_values( (array)constant( $constant ) );
        return $kind === 'target' ? self::$fallbackTargetTypes : self::$fallbackConditionTypes;
    }

    /**
     * The parameter names each block definition declares (for expLayoutsCoreSpecFormat::fromDocument()).
     */
    public static function knownParameters( array $catalog )
    {
        $known = array();
        foreach ( $catalog['blocks'] as $identifier => $block )
            $known[$identifier] = array_keys( $block['parameters'] );
        return $known;
    }

    /**
     * The catalog for a client: without the raw handler definitions (the schemas say it all).
     */
    public static function publicBlock( array $block )
    {
        $parameters = array();
        foreach ( $block['parameters'] as $name => $parameter )
            $parameters[$name] = $parameter['schema'];
        $block['parameters'] = $parameters;
        return $block;
    }
}
