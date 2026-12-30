<?php
/**
 * Checks a layout spec against a catalog of the installation (expLayoutsCoreSpecCatalog) and returns it normalised:
 * every parameter as the text it is stored as, a view type on every block, the defaults of a dynamic query filled
 * in. No database: node and object lookups are callables of the context, so the checks run in unit tests as they run
 * on a site.
 *
 *   $result = expLayoutsCoreSpecValidator::validate( $spec, $catalog, $context );
 *   $result['ok']        no error
 *   $result['errors']    list of array( 'code', 'path' (JSON pointer into the spec), 'message' )
 *   $result['warnings']  the same, for what was accepted with a change (rich text cleaned) or is ignored
 *   $result['spec']      the normalised spec (only when ok)
 *   $result['counts']    zones, blocks, collections, items
 *
 * $context:
 *   layout          array( identifier, type, group, shared ) of the layout the spec is for; null for a new layout
 *   existing_zones  zone identifiers the layout's draft has (zones outside its type that older layouts carry)
 *   existing        expLayoutsCoreSpecFormat::existing() of the layout's current content: a block that is exactly
 *                   one of them, and a parameter value the layout holds already, pass as they are
 *   node_exists     callable( int ) => bool: the node exists and the user may read it
 *   object_exists   callable( int ) => bool: the object exists and the user may read it
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreSpecValidator
{
    /** Defaults of the limits ([SpecSettings] of explayouts.ini overrides them). */
    public static $defaultLimits = array(
        'max_spec_bytes' => 1048576,
        'max_blocks' => 200,
        'max_depth' => 4,
        'max_parameter_bytes' => 65536,
        'max_collection_items' => 100,
        'max_offset' => 10000,
        'allow_raw_html' => false,
    );

    protected $catalog;
    protected $context;
    protected $limits;
    protected $errors = array();
    protected $warnings = array();
    protected $counts = array( 'zones' => 0, 'blocks' => 0, 'collections' => 0, 'items' => 0 );
    protected $group = 'site';

    protected function __construct( array $catalog, array $context )
    {
        $this->catalog = $catalog;
        $this->context = $context + array( 'layout' => null, 'existing_zones' => array(), 'existing' => array( 'blocks' => array(), 'values' => array() ),
                                           'node_exists' => null, 'object_exists' => null );
        $this->limits = ( isset( $catalog['limits'] ) && is_array( $catalog['limits'] ) ? $catalog['limits'] : array() ) + self::$defaultLimits;
    }

    /**
     * @param mixed $spec the decoded spec
     * @param array $catalog
     * @param array $context
     * @return array
     */
    public static function validate( $spec, array $catalog, array $context = array() )
    {
        $validator = new static( $catalog, $context );
        $normalised = $validator->run( $spec );
        $ok = !$validator->errors;
        return array(
            'ok' => $ok,
            'errors' => $validator->errors,
            'warnings' => $validator->warnings,
            'spec' => $ok ? $normalised : null,
            'counts' => $validator->counts,
        );
    }

    protected function error( $code, $path, $message )
    {
        if ( count( $this->errors ) < 200 )
            $this->errors[] = array( 'code' => $code, 'path' => $path, 'message' => $message );
    }

    protected function warning( $code, $path, $message )
    {
        if ( count( $this->warnings ) < 200 )
            $this->warnings[] = array( 'code' => $code, 'path' => $path, 'message' => $message );
    }

    protected static function pointer( $path, $key )
    {
        return $path . '/' . str_replace( array( '~', '/' ), array( '~0', '~1' ), (string)$key );
    }

    protected static function isList( $value )
    {
        return is_array( $value ) && ( $value === array() || array_keys( $value ) === range( 0, count( $value ) - 1 ) );
    }

    protected static function isMap( $value )
    {
        return is_array( $value ) && ( $value === array() || !self::isList( $value ) );
    }

    protected function unknownKeys( array $data, array $allowed, $path )
    {
        foreach ( array_keys( $data ) as $key )
            if ( !in_array( (string)$key, $allowed, true ) )
                $this->error( 'unknown_property', self::pointer( $path, $key ), 'Unknown property "' . $key . '"; allowed: ' . implode( ', ', $allowed ) . '.' );
    }

    protected function run( $spec )
    {
        if ( !is_array( $spec ) || self::isList( $spec ) && $spec !== array() )
        {
            $this->error( 'invalid_spec', '', 'The spec must be a JSON object.' );
            return null;
        }
        $bytes = strlen( (string)json_encode( $spec ) );
        if ( $bytes > (int)$this->limits['max_spec_bytes'] )
        {
            $this->error( 'spec_too_large', '', 'The spec has ' . $bytes . ' bytes; at most ' . (int)$this->limits['max_spec_bytes'] . ' are accepted.' );
            return null;
        }
        if ( !isset( $spec['format'] ) || $spec['format'] !== expLayoutsCoreSpecFormat::FORMAT )
            $this->error( 'format_unknown', '/format', 'The spec must say "format": "' . expLayoutsCoreSpecFormat::FORMAT . '".' );
        if ( !isset( $spec['version'] ) || !is_int( $spec['version'] ) )
            $this->error( 'version_unsupported', '/version', 'The spec must say "version": ' . expLayoutsCoreSpecFormat::VERSION . '.' );
        elseif ( $spec['version'] !== expLayoutsCoreSpecFormat::VERSION )
            $this->error( 'version_unsupported', '/version', 'Version ' . $spec['version'] . ' is not supported; this installation reads version ' . expLayoutsCoreSpecFormat::VERSION . '.' );
        $this->unknownKeys( $spec, array( 'format', 'version', 'layout', 'zones' ), '' );
        if ( $this->errors )
            return null;

        $layout = $this->checkLayout( isset( $spec['layout'] ) ? $spec['layout'] : array() );
        if ( $layout === null )
            return null;

        $zones = array();
        $input = isset( $spec['zones'] ) ? $spec['zones'] : array();
        if ( $input instanceof stdClass )
            $input = (array)$input;
        if ( !self::isMap( $input ) )
        {
            $this->error( 'invalid_type', '/zones', '"zones" must be an object: zone identifier => zone.' );
            return null;
        }
        $typeZones = isset( $this->catalog['layout_types'][$layout['type']] ) ? $this->catalog['layout_types'][$layout['type']]['zones'] : array();
        $knownZones = array_values( array_unique( array_merge( $typeZones, (array)$this->context['existing_zones'] ) ) );
        foreach ( $input as $identifier => $zone )
        {
            $path = self::pointer( '/zones', $identifier );
            $identifier = (string)$identifier;
            if ( !in_array( $identifier, $knownZones, true ) )
            {
                $this->error( 'unknown_zone', $path, 'The layout type "' . $layout['type'] . '" has no zone "' . $identifier . '"; its zones: ' . implode( ', ', $typeZones ) . '.' );
                continue;
            }
            $normalised = $this->checkZone( $zone, $path, $layout );
            if ( $normalised !== null )
                $zones[$identifier] = $normalised;
            $this->counts['zones']++;
        }

        if ( $this->counts['blocks'] > (int)$this->limits['max_blocks'] )
            $this->error( 'too_many_blocks', '/zones', 'The spec has ' . $this->counts['blocks'] . ' blocks; at most ' . (int)$this->limits['max_blocks'] . ' are accepted in one change.' );

        return array(
            'format' => expLayoutsCoreSpecFormat::FORMAT,
            'version' => expLayoutsCoreSpecFormat::VERSION,
            'layout' => $layout,
            'zones' => $zones,
        );
    }

    /**
     * The layout part. For an existing layout (context layout) identifier and shared may only repeat what it is; the
     * type may change within the group. A new layout needs an identifier and a type.
     */
    protected function checkLayout( $data )
    {
        if ( $data instanceof stdClass )
            $data = (array)$data;
        if ( !is_array( $data ) || ( $data && self::isList( $data ) ) )
        {
            $this->error( 'invalid_type', '/layout', '"layout" must be an object.' );
            return null;
        }
        $this->unknownKeys( $data, array( 'identifier', 'name', 'type', 'shared' ), '/layout' );
        $current = $this->context['layout'];
        $allowedGroups = isset( $this->catalog['allowed_groups'] ) ? (array)$this->catalog['allowed_groups'] : array( 'site', 'mail' );

        $identifier = isset( $data['identifier'] ) ? $data['identifier'] : ( $current ? $current['identifier'] : null );
        if ( !is_string( $identifier ) || !preg_match( expLayoutsCoreSpecFormat::IDENTIFIER_PATTERN, $identifier ) )
            $this->error( 'invalid_identifier', '/layout/identifier', 'A layout identifier is 1-255 letters, digits, "_", "." or "-", starting with a letter, digit or "_".' );
        elseif ( $current && $identifier !== $current['identifier'] )
            $this->error( 'identifier_mismatch', '/layout/identifier', 'The spec is for "' . $identifier . '" but is applied to "' . $current['identifier'] . '"; an identifier cannot be changed.' );

        $name = isset( $data['name'] ) ? $data['name'] : ( $current && isset( $current['name'] ) ? $current['name'] : $identifier );
        if ( !is_string( $name ) || mb_strlen( $name ) > 255 || expLayoutsCoreSpecSanitizer::plainTextProblem( $name ) !== null )
            $this->error( 'invalid_name', '/layout/name', 'The layout name is plain text of at most 255 characters.' );

        $type = isset( $data['type'] ) ? $data['type'] : ( $current ? $current['type'] : null );
        if ( !is_string( $type ) || !isset( $this->catalog['layout_types'][$type] ) )
        {
            $known = isset( $this->catalog['layout_types'] ) ? array_keys( $this->catalog['layout_types'] ) : array();
            $this->error( 'unknown_layout_type', '/layout/type', 'Unknown layout type "' . ( is_string( $type ) ? $type : '' ) . '"; known: ' . implode( ', ', $known ) . '.' );
            return null;
        }
        $group = (string)$this->catalog['layout_types'][$type]['group'];
        if ( !in_array( $group, $allowedGroups, true ) )
        {
            $this->error( 'group_not_allowed', '/layout/type', 'Layouts of the group "' . $group . '" are not changed through specs ([SpecSettings] AllowedGroups[]: ' . implode( ', ', $allowedGroups ) . ').' );
            return null;
        }
        if ( $current && isset( $current['group'] ) && $current['group'] !== $group )
            $this->error( 'group_mismatch', '/layout/type', 'The layout is a ' . $current['group'] . ' layout; its type cannot become a ' . $group . ' type.' );
        $this->group = $group;

        $shared = $current ? !empty( $current['shared'] ) : false;
        if ( array_key_exists( 'shared', $data ) )
        {
            if ( !is_bool( $data['shared'] ) )
                $this->error( 'invalid_type', '/layout/shared', '"shared" is true or false.' );
            elseif ( $current && $data['shared'] !== $shared )
                $this->error( 'shared_change_not_allowed', '/layout/shared', 'Whether a layout is shared is changed in the layout editor, not through a spec.' );
            else
                $shared = $data['shared'];
        }

        if ( $this->errors )
            return null;
        return array( 'identifier' => $identifier, 'name' => $name, 'type' => $type, 'shared' => $shared );
    }

    protected function checkZone( $zone, $path, array $layout )
    {
        if ( $zone instanceof stdClass )
            $zone = (array)$zone;
        if ( !is_array( $zone ) || ( $zone && self::isList( $zone ) ) )
        {
            $this->error( 'invalid_type', $path, 'A zone is an object with "blocks" or "link".' );
            return null;
        }
        $this->unknownKeys( $zone, array( 'link', 'blocks' ), $path );

        if ( isset( $zone['link'] ) )
        {
            $link = $zone['link'] instanceof stdClass ? (array)$zone['link'] : $zone['link'];
            if ( !is_array( $link ) || !isset( $link['layout'], $link['zone'] ) || !is_string( $link['layout'] ) || !is_string( $link['zone'] ) )
            {
                $this->error( 'invalid_type', $path . '/link', 'A link is { "layout": "<shared layout identifier>", "zone": "<zone>" }.' );
                return null;
            }
            $this->unknownKeys( $link, array( 'layout', 'zone' ), $path . '/link' );
            if ( !empty( $zone['blocks'] ) )
                $this->error( 'zone_linked_has_blocks', $path . '/blocks', 'A linked zone shows the blocks of the shared layout and has none of its own.' );
            if ( $link['layout'] === $layout['identifier'] )
            {
                $this->error( 'link_self', $path . '/link/layout', 'A layout cannot link to itself.' );
                return null;
            }
            $shared = isset( $this->catalog['shared_layouts'][$link['layout']] ) ? $this->catalog['shared_layouts'][$link['layout']] : null;
            if ( !$shared )
            {
                $this->error( 'link_target_unknown', $path . '/link/layout', '"' . $link['layout'] . '" is not a published shared layout.' );
                return null;
            }
            if ( (string)$shared['group'] !== $this->group )
            {
                $this->error( 'link_group_mismatch', $path . '/link/layout', 'A ' . $this->group . ' layout links only to shared ' . $this->group . ' layouts; "' . $link['layout'] . '" is a ' . $shared['group'] . ' layout.' );
                return null;
            }
            if ( !in_array( $link['zone'], (array)$shared['zones'], true ) )
            {
                $this->error( 'link_zone_unknown', $path . '/link/zone', 'The shared layout "' . $link['layout'] . '" has no zone "' . $link['zone'] . '"; its zones: ' . implode( ', ', (array)$shared['zones'] ) . '.' );
                return null;
            }
            return array( 'link' => array( 'layout' => $link['layout'], 'zone' => $link['zone'] ), 'blocks' => array() );
        }

        $blocks = isset( $zone['blocks'] ) ? $zone['blocks'] : array();
        if ( !self::isList( $blocks ) )
        {
            $this->error( 'invalid_type', $path . '/blocks', '"blocks" must be a list.' );
            return null;
        }
        return array( 'link' => null, 'blocks' => $this->checkBlocks( $blocks, $path . '/blocks', 1 ) );
    }

    protected function checkBlocks( array $blocks, $path, $depth )
    {
        $out = array();
        foreach ( $blocks as $index => $block )
        {
            $normalised = $this->checkBlock( $block, self::pointer( $path, $index ), $depth );
            if ( $normalised !== null )
                $out[] = $normalised;
        }
        return $out;
    }

    protected function countBlocks( array $block )
    {
        $count = 1;
        foreach ( isset( $block['placeholders'] ) && is_array( $block['placeholders'] ) ? $block['placeholders'] : array() as $children )
            foreach ( is_array( $children ) ? $children : array() as $child )
                if ( is_array( $child ) )
                    $count += $this->countBlocks( $child );
        return $count;
    }

    protected function checkBlock( $block, $path, $depth )
    {
        if ( $block instanceof stdClass )
            $block = json_decode( json_encode( $block ), true );
        if ( !is_array( $block ) || self::isList( $block ) )
        {
            $this->error( 'invalid_type', $path, 'A block is an object with at least "type".' );
            return null;
        }
        if ( $depth > (int)$this->limits['max_depth'] )
        {
            $this->error( 'too_deep', $path, 'Blocks are nested at most ' . (int)$this->limits['max_depth'] . ' levels deep.' );
            return null;
        }

        // exactly what the layout holds already: kept as it is
        $key = expLayoutsCoreSpecFormat::blockKey( $block );
        if ( isset( $this->context['existing']['blocks'][$key] ) )
        {
            $count = $this->countBlocks( $block );
            $this->counts['blocks'] += $count;
            return $block;
        }

        $this->counts['blocks']++;
        $this->unknownKeys( $block, array( 'type', 'name', 'view_type', 'item_view_type', 'parameters', 'legacy_parameters', 'display', 'collection', 'collections', 'placeholders' ), $path );

        $type = isset( $block['type'] ) && is_string( $block['type'] ) ? $block['type'] : '';
        $definition = $type !== '' && isset( $this->catalog['blocks'][$type] ) ? $this->catalog['blocks'][$type] : null;
        if ( !$definition )
        {
            $this->error( 'unknown_block_type', $path . '/type', 'Unknown block type "' . $type . '" (exp:layouts:blocks lists them).' );
            return null;
        }
        if ( !in_array( $this->group, (array)$definition['groups'], true ) )
        {
            $this->error( 'block_not_in_group', $path . '/type', 'The block type "' . $type . '" is not offered in ' . $this->group . ' layouts.' );
            return null;
        }

        $out = array( 'type' => $type );

        $name = isset( $block['name'] ) ? $block['name'] : '';
        if ( !is_string( $name ) || mb_strlen( $name ) > 255 || expLayoutsCoreSpecSanitizer::plainTextProblem( $name ) !== null )
            $this->error( 'invalid_name', $path . '/name', 'A block name is plain text of at most 255 characters.' );
        elseif ( $name !== '' )
            $out['name'] = $name;

        $viewTypes = $this->group === 'mail' && !empty( $definition['mail_view_types'] ) ? $definition['mail_view_types'] : $definition['view_types'];
        $viewType = isset( $block['view_type'] ) ? $block['view_type'] : (string)reset( $viewTypes );
        if ( !is_string( $viewType ) || !in_array( $viewType, $viewTypes, true ) )
            $this->error( 'unknown_view_type', $path . '/view_type', 'The view types of "' . $type . '" are: ' . implode( ', ', $viewTypes ) . '.' );
        else
            $out['view_type'] = $viewType;

        if ( isset( $block['item_view_type'] ) && $block['item_view_type'] !== '' )
        {
            $itemViewTypes = array_map( 'strval', array_keys( (array)$definition['item_view_types'] ) );
            if ( !is_string( $block['item_view_type'] ) || !in_array( $block['item_view_type'], $itemViewTypes, true ) )
                $this->error( 'unknown_item_view_type', $path . '/item_view_type', 'The item view types of "' . $type . '" are: ' . ( $itemViewTypes ? implode( ', ', $itemViewTypes ) : '(none)' ) . '.' );
            else
                $out['item_view_type'] = $block['item_view_type'];
        }

        $parameters = $this->checkParameters( $type, $definition, isset( $block['parameters'] ) ? $block['parameters'] : array(), $path . '/parameters' );
        if ( $parameters )
            $out['parameters'] = $parameters;
        if ( isset( $block['display'] ) )
        {
            if ( !self::isMap( $block['display'] ) )
                $this->error( 'invalid_type', $path . '/display', '"display" must be an object.' );
            else
            {
                $this->unknownKeys( $block['display'], array_keys( expLayoutsCoreSpecFormat::DISPLAY ), $path . '/display' );
                if ( isset( $block['display']['config'] ) && !self::isMap( $block['display']['config'] ) )
                    $this->error( 'invalid_type', $path . '/display/config', '"config" must be an object.' );
                foreach ( array( 'always_available', 'translatable' ) as $flag )
                    if ( isset( $block['display'][$flag] ) && !is_bool( $block['display'][$flag] ) )
                        $this->error( 'invalid_type', $path . '/display/' . $flag, '"' . $flag . '" must be true or false.' );
                $out['display'] = $block['display'];
            }
        }

        $legacy = $this->checkLegacyParameters( $type, $definition, isset( $block['legacy_parameters'] ) ? $block['legacy_parameters'] : array(), $path . '/legacy_parameters' );
        if ( $legacy )
            $out['legacy_parameters'] = $legacy;

        if ( isset( $block['collection'] ) && isset( $block['collections'] ) )
            $this->error( 'invalid_type', $path . '/collections', 'Give "collection" or "collections", not both.' );
        $collections = isset( $block['collections'] ) ? $block['collections'] : ( isset( $block['collection'] ) ? array( $block['collection'] ) : array() );
        if ( !self::isList( $collections ) )
            $this->error( 'invalid_type', $path . '/collections', '"collections" must be a list.' );
        elseif ( $collections )
        {
            if ( empty( $definition['has_collection'] ) )
                $this->warning( 'collection_unused', $path, 'The block type "' . $type . '" shows no collection; the collection is stored but not shown.' );
            $normalised = array();
            foreach ( $collections as $index => $collection )
            {
                $collectionPath = isset( $block['collections'] ) ? self::pointer( $path . '/collections', $index ) : $path . '/collection';
                $one = $this->checkCollection( $collection, $collectionPath );
                if ( $one !== null )
                    $normalised[] = $one;
            }
            if ( count( $normalised ) === 1 && !isset( $block['collections'] ) )
                $out['collection'] = $normalised[0];
            elseif ( $normalised )
                $out['collections'] = $normalised;
        }

        if ( isset( $block['placeholders'] ) )
        {
            $placeholders = $block['placeholders'];
            if ( !self::isMap( $placeholders ) )
                $this->error( 'invalid_type', $path . '/placeholders', '"placeholders" must be an object: placeholder => list of blocks.' );
            elseif ( $placeholders && ( empty( $definition['is_container'] ) || !$definition['placeholders'] ) )
                $this->error( 'not_a_container', $path . '/placeholders', 'The block type "' . $type . '" holds no blocks.' );
            else
            {
                $out['placeholders'] = array();
                foreach ( $placeholders as $placeholder => $children )
                {
                    $placeholderPath = self::pointer( $path . '/placeholders', $placeholder );
                    if ( !in_array( (string)$placeholder, (array)$definition['placeholders'], true ) )
                    {
                        $this->error( 'unknown_placeholder', $placeholderPath, 'The placeholders of "' . $type . '" are: ' . implode( ', ', (array)$definition['placeholders'] ) . '.' );
                        continue;
                    }
                    if ( !self::isList( $children ) )
                    {
                        $this->error( 'invalid_type', $placeholderPath, 'A placeholder holds a list of blocks.' );
                        continue;
                    }
                    $out['placeholders'][(string)$placeholder] = $this->checkBlocks( $children, $placeholderPath, $depth + 1 );
                }
                if ( !$out['placeholders'] )
                    unset( $out['placeholders'] );
            }
        }

        return $out;
    }

    /**
     * Whether a parameter value is one the layout holds already (it passes the markup checks as it is).
     */
    protected function isExistingValue( $type, $name, $value )
    {
        return isset( $this->context['existing']['values'][expLayoutsCoreSpecFormat::valueKey( $type, $name, $value )] );
    }

    protected function checkParameters( $type, array $definition, $parameters, $path )
    {
        if ( $parameters instanceof stdClass )
            $parameters = (array)$parameters;
        if ( !self::isMap( $parameters ) )
        {
            $this->error( 'invalid_type', $path, '"parameters" must be an object: parameter => value.' );
            return array();
        }
        $out = array();
        foreach ( $parameters as $name => $value )
        {
            $name = (string)$name;
            $parameterPath = self::pointer( $path, $name );
            if ( !isset( $definition['parameters'][$name] ) )
            {
                $known = array_keys( $definition['parameters'] );
                $this->error( 'unknown_parameter', $parameterPath, 'The block type "' . $type . '" has no parameter "' . $name . '"; it has: ' . implode( ', ', $known ) . '.' );
                continue;
            }
            $normalised = $this->checkValue( $type, $name, $definition['parameters'][$name], $value, $parameterPath, $parameters );
            if ( $normalised !== null )
                $out[$name] = $normalised;
        }
        ksort( $out );
        return $out;
    }

    protected function checkLegacyParameters( $type, array $definition, $parameters, $path )
    {
        if ( $parameters instanceof stdClass )
            $parameters = (array)$parameters;
        if ( !self::isMap( $parameters ) )
        {
            $this->error( 'invalid_type', $path, '"legacy_parameters" must be an object.' );
            return array();
        }
        $out = array();
        foreach ( $parameters as $name => $value )
        {
            $name = (string)$name;
            $parameterPath = self::pointer( $path, $name );
            if ( isset( $definition['parameters'][$name] ) )
            {
                $this->error( 'not_legacy', $parameterPath, '"' . $name . '" is a parameter of "' . $type . '"; give it in "parameters".' );
                continue;
            }
            if ( !is_string( $value ) )
            {
                $this->error( 'invalid_parameter_value', $parameterPath, 'A legacy parameter is text.' );
                continue;
            }
            if ( !$this->isExistingValue( $type, $name, $value ) )
            {
                $problem = strlen( $value ) > (int)$this->limits['max_parameter_bytes'] ? 'is too long' : expLayoutsCoreSpecSanitizer::plainTextProblem( $value );
                if ( $problem !== null )
                {
                    $this->error( 'markup_not_allowed', $parameterPath, 'The legacy parameter "' . $name . '" ' . $problem . '.' );
                    continue;
                }
            }
            $out[$name] = $value;
        }
        ksort( $out );
        return $out;
    }

    /**
     * One parameter value, normalised to the text it is stored as; null after an error.
     *
     * @param array $parameter catalog entry: definition, format, reference, schema
     * @param array $siblings the block's other parameters as given (a link's type decides whether "link" is a URL)
     */
    protected function checkValue( $type, $name, array $parameter, $value, $path, array $siblings )
    {
        $definition = $parameter['definition'];
        $kind = isset( $definition['type'] ) ? (string)$definition['type'] : 'string';
        $label = '"' . $name . '"';

        switch ( $kind )
        {
            case 'checkbox':
            case 'boolean':
            case 'compound_checkbox':
                if ( $value === true || $value === 1 || $value === '1' || $value === 'true' || $value === 'on' )
                    return '1';
                if ( $value === false || $value === 0 || $value === '0' || $value === '' || $value === 'false' || $value === null )
                    return '0';
                $this->error( 'invalid_parameter_value', $path, $label . ' is true or false.' );
                return null;

            case 'integer':
                if ( is_int( $value ) || ( is_string( $value ) && preg_match( '/^-?[0-9]{1,18}$/', $value ) ) )
                {
                    $number = (int)$value;
                    if ( isset( $definition['min'] ) && $number < (int)$definition['min'] )
                    {
                        $this->error( 'invalid_parameter_value', $path, $label . ' is at least ' . (int)$definition['min'] . '.' );
                        return null;
                    }
                    if ( isset( $definition['max'] ) && $number > (int)$definition['max'] )
                    {
                        $this->error( 'invalid_parameter_value', $path, $label . ' is at most ' . (int)$definition['max'] . '.' );
                        return null;
                    }
                    return (string)$number;
                }
                if ( $value === '' || $value === null )
                    return '';
                $this->error( 'invalid_parameter_value', $path, $label . ' is a whole number.' );
                return null;

            case 'select':
                $options = isset( $definition['options'] ) && is_array( $definition['options'] ) ? array_map( 'strval', array_keys( $definition['options'] ) ) : array();
                if ( !is_scalar( $value ) && $value !== null )
                {
                    $this->error( 'invalid_parameter_value', $path, $label . ' is one of: ' . implode( ', ', $options ) . '.' );
                    return null;
                }
                $text = expLayoutsCoreSpecFormat::stringValue( $value );
                if ( $options && !in_array( $text, $options, true ) && !$this->isExistingValue( $type, $name, $text ) )
                {
                    $this->error( 'invalid_parameter_value', $path, $label . ' is one of: ' . implode( ', ', array_map( function ( $o ) { return $o === '' ? '""' : $o; }, $options ) ) . '.' );
                    return null;
                }
                if ( !$options && expLayoutsCoreSpecSanitizer::plainTextProblem( $text ) !== null )
                {
                    $this->error( 'markup_not_allowed', $path, $label . ' takes plain text.' );
                    return null;
                }
                return $text;

            case 'multiselect':
                $options = isset( $definition['options'] ) && is_array( $definition['options'] ) ? array_map( 'strval', array_keys( $definition['options'] ) ) : array();
                if ( !self::isList( $value ) )
                {
                    $this->error( 'invalid_parameter_value', $path, $label . ' is a list.' );
                    return null;
                }
                foreach ( $value as $one )
                {
                    if ( !is_scalar( $one ) || ( $options && !in_array( (string)$one, $options, true ) ) || expLayoutsCoreSpecSanitizer::plainTextProblem( (string)$one ) !== null )
                    {
                        $this->error( 'invalid_parameter_value', $path, $label . ' holds ' . ( $options ? 'values of: ' . implode( ', ', $options ) : 'plain text values' ) . '.' );
                        return null;
                    }
                }
                return expLayoutsCoreSpecFormat::stringValue( array_values( array_map( 'strval', $value ) ) );

            case 'browse':
                if ( $value === '' || $value === null || $value === 0 || $value === '0' )
                    return '';
                if ( !( is_int( $value ) && $value > 0 ) && !( is_string( $value ) && ctype_digit( $value ) ) )
                {
                    $this->error( 'invalid_parameter_value', $path, $label . ' is the id of a ' . ( $parameter['reference'] === 'object' ? 'content object' : 'node' ) . '.' );
                    return null;
                }
                $id = (int)$value;
                if ( !$this->isExistingValue( $type, $name, (string)$id ) && !$this->referenceExists( $parameter['reference'], $id, $path, $label ) )
                    return null;
                return (string)$id;
        }

        // text: plain, rich-html, raw-html or url
        if ( !is_string( $value ) && !is_int( $value ) && !is_float( $value ) && $value !== null )
        {
            $this->error( 'invalid_parameter_value', $path, $label . ' is text.' );
            return null;
        }
        $text = expLayoutsCoreSpecFormat::stringValue( $value );
        if ( strlen( $text ) > (int)$this->limits['max_parameter_bytes'] )
        {
            $this->error( 'parameter_too_long', $path, $label . ' has ' . strlen( $text ) . ' bytes; at most ' . (int)$this->limits['max_parameter_bytes'] . ' are accepted.' );
            return null;
        }
        if ( $text === '' || $this->isExistingValue( $type, $name, $text ) )
            return $text;
        if ( !mb_check_encoding( $text, 'UTF-8' ) )
        {
            $this->error( 'invalid_parameter_value', $path, $label . ' is not valid UTF-8.' );
            return null;
        }

        switch ( $parameter['format'] )
        {
            case 'raw-html':
                if ( empty( $this->limits['allow_raw_html'] ) )
                {
                    $this->error( 'raw_html_not_allowed', $path, $label . ' of "' . $type . '" is raw HTML, which specs may not set ([SpecSettings] AllowRawHtml=disabled); use a rich text block.' );
                    return null;
                }
                return $text;

            case 'rich-html':
                list( $clean, $removed ) = expLayoutsCoreSpecSanitizer::richText( $text );
                if ( $removed > 0 )
                {
                    $this->warning( 'rich_text_cleaned', $path, $removed . ' element(s) or attribute(s) not allowed in rich text were removed from ' . $label . '.' );
                    return $clean;
                }
                return $text;

            case 'url':
                $problem = expLayoutsCoreSpecSanitizer::plainTextProblem( $text );
                $linkType = isset( $siblings[$name . ':link_type'] ) ? (string)$siblings[$name . ':link_type'] : '';
                if ( $problem === null && !in_array( $linkType, array( 'email', 'phone' ), true ) )
                    $problem = expLayoutsCoreSpecSanitizer::urlProblem( $text );
                if ( $problem !== null )
                {
                    $this->error( 'unsafe_url', $path, $label . ' ' . $problem . '.' );
                    return null;
                }
                return $text;

            default:
                $problem = expLayoutsCoreSpecSanitizer::plainTextProblem( $text );
                if ( $problem !== null )
                {
                    $this->error( 'markup_not_allowed', $path, $label . ' ' . $problem . '.' );
                    return null;
                }
                return $text;
        }
    }

    protected function referenceExists( $kind, $id, $path, $label )
    {
        $check = $kind === 'object' ? $this->context['object_exists'] : $this->context['node_exists'];
        if ( $kind === null || !is_callable( $check ) )
            return true;
        if ( call_user_func( $check, (int)$id ) )
            return true;
        $this->error( $kind === 'object' ? 'object_not_found' : 'node_not_found', $path,
            $label . ': there is no ' . ( $kind === 'object' ? 'content object' : 'node' ) . ' ' . (int)$id . ' you may read.' );
        return false;
    }

    protected function checkCollection( $collection, $path )
    {
        if ( $collection instanceof stdClass )
            $collection = json_decode( json_encode( $collection ), true );
        if ( !is_array( $collection ) || self::isList( $collection ) )
        {
            $this->error( 'invalid_type', $path, 'A collection is an object with "type" (manual or dynamic).' );
            return null;
        }
        $this->unknownKeys( $collection, array( 'type', 'offset', 'limit', 'items', 'query' ), $path );
        $type = isset( $collection['type'] ) ? $collection['type'] : null;
        if ( $type !== 'manual' && $type !== 'dynamic' )
        {
            $this->error( 'unknown_collection_type', $path . '/type', 'A collection is "manual" or "dynamic".' );
            return null;
        }
        $this->counts['collections']++;
        $out = array( 'type' => $type );
        foreach ( array( 'offset' => (int)$this->limits['max_offset'], 'limit' => (int)$this->limits['max_collection_items'] ) as $key => $max )
        {
            $value = isset( $collection[$key] ) ? $collection[$key] : 0;
            if ( !is_int( $value ) || $value < 0 || $value > $max )
            {
                $this->error( 'invalid_collection_value', $path . '/' . $key, '"' . $key . '" is a whole number from 0 to ' . $max . '.' );
                continue;
            }
            $out[$key] = $value;
        }

        $items = isset( $collection['items'] ) ? $collection['items'] : array();
        if ( !self::isList( $items ) )
            $this->error( 'invalid_type', $path . '/items', '"items" must be a list.' );
        elseif ( count( $items ) > (int)$this->limits['max_collection_items'] )
            $this->error( 'too_many_items', $path . '/items', 'A collection holds at most ' . (int)$this->limits['max_collection_items'] . ' items.' );
        elseif ( $items )
        {
            $out['items'] = array();
            foreach ( $items as $index => $item )
            {
                $itemPath = self::pointer( $path . '/items', $index );
                if ( !is_array( $item ) || self::isList( $item ) )
                {
                    $this->error( 'invalid_type', $itemPath, 'An item is { "node": <id> } or { "object": <id> }.' );
                    continue;
                }
                $this->unknownKeys( $item, array( 'node', 'object', 'item_type', 'view_type', 'config' ), $itemPath );
                $kind = isset( $item['object'] ) ? 'object' : ( isset( $item['node'] ) ? 'node' : null );
                if ( $kind === null || ( isset( $item['node'] ) && isset( $item['object'] ) ) || !is_int( $item[$kind] ) || $item[$kind] < 1 )
                {
                    $this->error( 'invalid_type', $itemPath, 'An item is { "node": <id> } or { "object": <id> }, with a positive id.' );
                    continue;
                }
                if ( !$this->referenceExists( $kind, $item[$kind], $itemPath, 'The item' ) )
                    continue;
                $one = array( $kind => $item[$kind] );
                if ( isset( $item['item_type'] ) )
                {
                    if ( !is_string( $item['item_type'] ) || !preg_match( '/^[a-z][a-z0-9_]{0,63}$/', $item['item_type'] ) )
                    {
                        $this->error( 'invalid_type', $itemPath . '/item_type', '"item_type" is a lower-case identifier.' );
                        continue;
                    }
                    if ( $item['item_type'] !== 'manual' )
                        $one['item_type'] = $item['item_type'];
                }
                if ( ( isset( $item['view_type'] ) && !is_string( $item['view_type'] ) ) || ( isset( $item['config'] ) && !self::isMap( $item['config'] ) ) )
                {
                    $this->error( 'invalid_type', $itemPath, '"view_type" of an item is a text and "config" an object.' );
                    continue;
                }
                $one += array_intersect_key( $item, array( 'view_type' => 1, 'config' => 1 ) );
                $out['items'][] = $one;
                $this->counts['items']++;
            }
        }

        if ( $type === 'manual' && isset( $collection['query'] ) )
            $this->error( 'query_on_manual', $path . '/query', 'A manual collection has no query; use "type": "dynamic".' );
        if ( $type === 'dynamic' )
        {
            $query = isset( $collection['query'] ) ? $collection['query'] : null;
            if ( $query instanceof stdClass )
                $query = json_decode( json_encode( $query ), true );
            if ( !is_array( $query ) || !isset( $query['type'] ) || !is_string( $query['type'] ) )
            {
                $this->error( 'query_missing', $path . '/query', 'A dynamic collection needs "query": { "type": "<query type>", "parameters": { ... } }.' );
                return null;
            }
            $this->unknownKeys( $query, array( 'type', 'parameters' ), $path . '/query' );
            $queryType = isset( $this->catalog['queries'][$query['type']] ) ? $this->catalog['queries'][$query['type']] : null;
            if ( !$queryType )
            {
                $known = isset( $this->catalog['queries'] ) ? array_keys( $this->catalog['queries'] ) : array();
                $this->error( 'unknown_query_type', $path . '/query/type', 'Unknown query type "' . $query['type'] . '"; known: ' . implode( ', ', $known ) . '.' );
                return null;
            }
            $given = isset( $query['parameters'] ) ? $query['parameters'] : array();
            if ( !self::isMap( $given ) )
            {
                $this->error( 'invalid_type', $path . '/query/parameters', '"parameters" must be an object.' );
                return null;
            }
            $parameters = array();
            foreach ( $given as $name => $value )
            {
                $name = (string)$name;
                $parameterPath = self::pointer( $path . '/query/parameters', $name );
                if ( !isset( $queryType['parameters'][$name] ) )
                {
                    $this->error( 'unknown_query_parameter', $parameterPath, 'The query type "' . $query['type'] . '" has no parameter "' . $name . '"; it has: ' . implode( ', ', array_keys( $queryType['parameters'] ) ) . '.' );
                    continue;
                }
                $kind = isset( $queryType['parameters'][$name]['definition']['type'] ) ? $queryType['parameters'][$name]['definition']['type'] : 'text';
                $normalised = $this->checkValue( 'query:' . $query['type'], $name, $queryType['parameters'][$name], $value, $parameterPath, $given );
                if ( $normalised === null )
                    continue;
                // a query keeps its lists as lists (expLayoutsUIApplicationApi::normalizeQueryParameters())
                $parameters[$name] = $kind === 'multiselect' ? array_values( array_map( 'strval', (array)$value ) ) : $normalised;
            }
            foreach ( $queryType['parameters'] as $name => $parameter )
            {
                if ( array_key_exists( $name, $parameters ) || array_key_exists( $name, $given ) )
                    continue;
                $default = isset( $parameter['definition']['default'] ) ? $parameter['definition']['default'] : '';
                $parameters[$name] = is_array( $default ) ? $default : (string)$default;
            }
            ksort( $parameters );
            $out['query'] = array( 'type' => $query['type'], 'parameters' => $parameters );
        }
        return $out;
    }
}
