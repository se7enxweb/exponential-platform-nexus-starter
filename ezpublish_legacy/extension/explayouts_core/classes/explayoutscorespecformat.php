<?php
/**
 * The layout spec: a JSON document a person (or any program) writes to say what a layout's zones hold. Version 1 is
 * described in doc/SPEC.md and by share/spec/layout-spec-1.schema.json; expLayoutsCoreSpecValidator checks a spec
 * against the block definitions of the installation.
 *
 *   {
 *     "format": "exponential-layouts-spec", "version": 1,
 *     "layout": { "identifier": "spring", "name": "Spring", "type": "layout_2", "shared": false },
 *     "zones": {
 *       "main": { "blocks": [ { "type": "title", "parameters": { "title": "Spring" } } ] },
 *       "header": { "link": { "layout": "header_footer", "zone": "header" } }
 *     }
 *   }
 *
 * This class needs no database: it converts between a spec and the layout document of the layouts transfer format
 * (expLayoutsCoreTransferExporter::exportLayout(), expLayoutsCoreTransferImporter's writers), addresses blocks by
 * path ("main/2", "main/0/left/1") and computes the fingerprint of a layout's content.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreSpecFormat
{
    const FORMAT = 'exponential-layouts-spec';

    /** The version this code writes and reads. A later version is refused, never guessed at. */
    const VERSION = 1;

    /** The keys of "display", the display settings of a block (expLayoutsExtraFields) */
    const DISPLAY = array( 'config' => 1, 'always_available' => 1, 'translatable' => 1 );

    /** Adds settings to a canonical form only when there are any, so the fingerprint of everything else stays. */
    protected static function withSettings( array $canonical, array $settings )
    {
        if ( $settings )
            $canonical[] = $settings;
        return $canonical;
    }

    const IDENTIFIER_PATTERN = '/^[A-Za-z0-9_][A-Za-z0-9_.\-]{0,254}$/';

    /** Zone and placeholder identifiers. */
    const NAME_PATTERN = '/^[A-Za-z0-9_][A-Za-z0-9_\-]{0,99}$/';

    /**
     * An empty spec of the current version.
     *
     * @return array
     */
    public static function emptySpec()
    {
        return array( 'format' => self::FORMAT, 'version' => self::VERSION, 'layout' => new stdClass(), 'zones' => new stdClass() );
    }

    /**
     * Decodes a spec given as JSON text, or returns an array spec as it is.
     *
     * @param string|array $input
     * @param string|null $error set when the text is not a JSON object
     * @return array|null
     */
    public static function decode( $input, &$error = null )
    {
        $error = null;
        if ( is_array( $input ) || $input instanceof stdClass )
            return self::plain( $input );
        if ( !is_string( $input ) )
        {
            $error = 'The spec must be a JSON object.';
            return null;
        }
        $data = json_decode( $input, true, 64 );
        if ( !is_array( $data ) )
        {
            $error = 'The spec is not valid JSON: ' . json_last_error_msg() . '.';
            return null;
        }
        return $data;
    }

    /**
     * A value made of arrays only: objects (stdClass from json_decode() without the second argument, or written in
     * PHP) become arrays, as json_decode( ..., true ) gives them.
     */
    public static function plain( $value )
    {
        if ( !is_array( $value ) && !is_object( $value ) )
            return $value;
        $json = json_encode( $value );
        // text that is not UTF-8 cannot be encoded: the array stays as it is, and the validator names the value
        if ( $json === false )
            return is_array( $value ) ? $value : array();
        $decoded = json_decode( $json, true, 64 );
        return is_array( $decoded ) ? $decoded : array();
    }

    public static function encode( $data, $pretty = true )
    {
        $flags = JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRESERVE_ZERO_FRACTION;
        if ( $pretty )
            $flags |= JSON_PRETTY_PRINT;
        return json_encode( $data, $flags );
    }

    /**
     * The spec of a layout document of the transfer format.
     *
     * Parameters stay the strings they are stored as. A parameter the block's definition does not know
     * ($knownParameters: definition identifier => list of parameter names; null keeps every parameter where it is)
     * goes to "legacy_parameters", so a spec read from a layout and written back changes nothing.
     *
     * @param array $document expLayoutsCoreTransferExporter::exportLayout()
     * @param array|null $knownParameters
     * @return array
     */
    public static function fromDocument( array $document, $knownParameters = null )
    {
        $zones = array();
        $list = isset( $document['zones'] ) && is_array( $document['zones'] ) ? $document['zones'] : array();
        usort( $list, function ( $a, $b ) {
            $pa = isset( $a['position'] ) ? (int)$a['position'] : 0;
            $pb = isset( $b['position'] ) ? (int)$b['position'] : 0;
            return $pa === $pb ? strcmp( (string)$a['identifier'], (string)$b['identifier'] ) : $pa - $pb;
        } );
        foreach ( $list as $zone )
        {
            $entry = array();
            if ( !empty( $zone['link'] ) )
                $entry['link'] = array( 'layout' => (string)$zone['link']['layout'], 'zone' => (string)$zone['link']['zone'] );
            $entry['blocks'] = self::blocksFromDocument( isset( $zone['blocks'] ) ? (array)$zone['blocks'] : array(), $knownParameters );
            $zones[(string)$zone['identifier']] = $entry;
        }

        return array(
            'format' => self::FORMAT,
            'version' => self::VERSION,
            'layout' => array(
                'identifier' => (string)$document['identifier'],
                'name' => (string)$document['name'],
                'type' => (string)$document['layout_type'],
                'shared' => !empty( $document['shared'] ),
            ),
            'zones' => $zones ? $zones : new stdClass(),
        );
    }

    protected static function sortByPosition( array $blocks )
    {
        $indexed = array();
        foreach ( array_values( $blocks ) as $index => $block )
            $indexed[] = array( $index, $block );
        usort( $indexed, function ( $a, $b ) {
            $pa = isset( $a[1]['position'] ) ? (int)$a[1]['position'] : 0;
            $pb = isset( $b[1]['position'] ) ? (int)$b[1]['position'] : 0;
            return $pa === $pb ? $a[0] - $b[0] : $pa - $pb;
        } );
        $sorted = array();
        foreach ( $indexed as $pair )
            $sorted[] = $pair[1];
        return $sorted;
    }

    protected static function blocksFromDocument( array $blocks, $knownParameters )
    {
        $out = array();
        foreach ( self::sortByPosition( $blocks ) as $block )
        {
            $type = (string)$block['definition_identifier'];
            // the imported zone roots of some installations: no definition, render nothing
            if ( $type === '' )
                continue;
            $entry = array( 'type' => $type );
            if ( isset( $block['name'] ) && (string)$block['name'] !== '' )
                $entry['name'] = (string)$block['name'];
            if ( isset( $block['view_type'] ) && (string)$block['view_type'] !== '' )
                $entry['view_type'] = (string)$block['view_type'];
            if ( isset( $block['item_view_type'] ) && (string)$block['item_view_type'] !== '' )
                $entry['item_view_type'] = (string)$block['item_view_type'];

            $parameters = array();
            $legacy = array();
            $known = is_array( $knownParameters ) && isset( $knownParameters[$type] ) ? $knownParameters[$type] : null;
            foreach ( isset( $block['parameters'] ) ? (array)$block['parameters'] : array() as $name => $value )
            {
                $value = $value === null ? '' : (string)$value;
                if ( is_array( $knownParameters ) && ( $known === null || !in_array( (string)$name, $known, true ) ) )
                    $legacy[(string)$name] = $value;
                else
                    $parameters[(string)$name] = $value;
            }
            ksort( $parameters );
            ksort( $legacy );
            if ( $parameters )
                $entry['parameters'] = $parameters;
            if ( $legacy )
                $entry['legacy_parameters'] = $legacy;

            $display = array_intersect_key( expLayoutsCoreTransferDiff::settings( $block ), self::DISPLAY );
            if ( $display )
                $entry['display'] = $display;

            $collections = array();
            foreach ( isset( $block['collections'] ) ? (array)$block['collections'] : array() as $collection )
                $collections[] = self::collectionFromDocument( $collection );
            if ( count( $collections ) === 1 )
                $entry['collection'] = $collections[0];
            elseif ( count( $collections ) > 1 )
                $entry['collections'] = $collections;

            $placeholders = array();
            foreach ( self::sortByPosition( isset( $block['children'] ) ? (array)$block['children'] : array() ) as $child )
            {
                $placeholder = isset( $child['placeholder'] ) && (string)$child['placeholder'] !== '' ? (string)$child['placeholder'] : 'main';
                $placeholders[$placeholder][] = $child;
            }
            if ( $placeholders )
            {
                $entry['placeholders'] = array();
                foreach ( $placeholders as $placeholder => $children )
                    $entry['placeholders'][$placeholder] = self::blocksFromDocument( $children, $knownParameters );
            }
            $out[] = $entry;
        }
        return $out;
    }

    protected static function collectionFromDocument( array $collection )
    {
        $type = isset( $collection['collection_type'] ) ? (string)$collection['collection_type'] : 'manual';
        $entry = array( 'type' => $type );
        $entry['offset'] = isset( $collection['offset'] ) ? (int)$collection['offset'] : 0;
        $entry['limit'] = isset( $collection['limit'] ) ? (int)$collection['limit'] : 0;
        if ( !empty( $collection['query'] ) )
        {
            $parameters = json_decode( (string)$collection['query']['parameters'], true );
            $entry['query'] = array(
                'type' => (string)$collection['query']['query_type'],
                'parameters' => is_array( $parameters ) && $parameters ? $parameters : new stdClass(),
            );
        }
        $items = array();
        foreach ( self::sortByPosition( isset( $collection['items'] ) ? (array)$collection['items'] : array() ) as $item )
        {
            $valueType = isset( $item['value_type'] ) ? (string)$item['value_type'] : '';
            $key = $valueType === 'ez_content' ? 'object' : 'node';
            $one = array( $key => (int)$item['value_id'] );
            if ( isset( $item['item_type'] ) && (string)$item['item_type'] !== '' && (string)$item['item_type'] !== 'manual' )
                $one['item_type'] = (string)$item['item_type'];
            $items[] = $one + expLayoutsCoreTransferDiff::settings( $item );
        }
        if ( $items )
            $entry['items'] = $items;
        return $entry;
    }

    /**
     * The zone of a transfer layout document for a normalised spec zone (expLayoutsCoreSpecValidator::validate()).
     * Parameters and legacy parameters are written as strings, children with their placeholder, items with their
     * position.
     *
     * @param string $identifier
     * @param array $zone normalised spec zone
     * @param int $position
     * @return array
     */
    public static function zoneToDocument( $identifier, array $zone, $position )
    {
        return array(
            'identifier' => (string)$identifier,
            'position' => (int)$position,
            'link' => isset( $zone['link'] ) && is_array( $zone['link'] ) ? array( 'layout' => (string)$zone['link']['layout'], 'zone' => (string)$zone['link']['zone'] ) : null,
            'blocks' => isset( $zone['link'] ) && is_array( $zone['link'] ) ? array() : self::blocksToDocument( isset( $zone['blocks'] ) ? $zone['blocks'] : array(), '' ),
        );
    }

    protected static function blocksToDocument( array $blocks, $placeholder )
    {
        $out = array();
        foreach ( array_values( $blocks ) as $position => $block )
        {
            $parameters = array();
            foreach ( array( 'legacy_parameters', 'parameters' ) as $key )
                if ( isset( $block[$key] ) && is_array( $block[$key] ) )
                    foreach ( $block[$key] as $name => $value )
                        $parameters[(string)$name] = self::stringValue( $value );
            ksort( $parameters );

            $collections = array();
            $list = isset( $block['collections'] ) ? $block['collections'] : ( isset( $block['collection'] ) ? array( $block['collection'] ) : array() );
            foreach ( $list as $collection )
            {
                $query = null;
                if ( isset( $collection['query'] ) && is_array( $collection['query'] ) )
                {
                    $queryParameters = isset( $collection['query']['parameters'] ) ? (array)$collection['query']['parameters'] : array();
                    $query = array(
                        'query_type' => (string)$collection['query']['type'],
                        'parameters' => json_encode( $queryParameters ? $queryParameters : new stdClass(), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ),
                        'refs' => array(),
                    );
                }
                $items = array();
                foreach ( array_values( isset( $collection['items'] ) ? $collection['items'] : array() ) as $itemPosition => $item )
                {
                    $isObject = isset( $item['object'] );
                    $items[] = array(
                        'position' => $itemPosition,
                        'value_type' => $isObject ? 'ez_content' : 'ez_location',
                        'item_type' => isset( $item['item_type'] ) ? (string)$item['item_type'] : 'manual',
                        'value_id' => (int)( $isObject ? $item['object'] : $item['node'] ),
                        'ref' => null,
                    ) + array_intersect_key( $item, array( 'view_type' => 1, 'config' => 1 ) );
                }
                $collections[] = array(
                    'collection_type' => (string)$collection['type'],
                    'offset' => isset( $collection['offset'] ) ? (int)$collection['offset'] : 0,
                    'limit' => isset( $collection['limit'] ) ? (int)$collection['limit'] : 0,
                    'query' => $query,
                    'items' => $items,
                );
            }

            $children = array();
            foreach ( isset( $block['placeholders'] ) && is_array( $block['placeholders'] ) ? $block['placeholders'] : array() as $name => $list )
                foreach ( self::blocksToDocument( (array)$list, (string)$name ) as $child )
                    $children[] = $child;

            $out[] = array(
                'definition_identifier' => (string)$block['type'],
                'name' => isset( $block['name'] ) ? (string)$block['name'] : '',
                'view_type' => isset( $block['view_type'] ) ? (string)$block['view_type'] : 'default',
                'item_view_type' => isset( $block['item_view_type'] ) ? (string)$block['item_view_type'] : '',
                'position' => $position,
                'placeholder' => (string)$placeholder,
                'parameters' => $parameters,
                'parameter_refs' => array(),
                'collections' => $collections,
                'children' => $children,
            ) + ( isset( $block['display'] ) && is_array( $block['display'] ) ? array_intersect_key( $block['display'], self::DISPLAY ) : array() );
        }
        return $out;
    }

    /**
     * How a parameter value is stored: booleans as "1" and "0", numbers as their text, arrays as JSON.
     */
    public static function stringValue( $value )
    {
        if ( $value === null )
            return '';
        if ( is_bool( $value ) )
            return $value ? '1' : '0';
        if ( is_array( $value ) || is_object( $value ) )
            return json_encode( $value, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
        return (string)$value;
    }

    /**
     * The fingerprint of a layout's content: SHA-256 of its canonical form. Ids, timestamps and the status are left
     * out, so the same content has the same fingerprint on every installation and after every rewrite of its rows.
     *
     * @param array|null $document expLayoutsCoreTransferExporter::exportLayout(), null for "no draft"
     * @return string 64 hex characters, or '' for null
     */
    public static function fingerprint( $document )
    {
        if ( !is_array( $document ) )
            return '';
        return hash( 'sha256', self::encode( self::canonical( $document ), false ) );
    }

    /**
     * The canonical form of a layout document: what the layout holds, in a fixed order.
     */
    public static function canonical( array $document )
    {
        $zones = array();
        foreach ( isset( $document['zones'] ) ? (array)$document['zones'] : array() as $zone )
        {
            $zones[(string)$zone['identifier']] = array(
                'position' => isset( $zone['position'] ) ? (int)$zone['position'] : 0,
                'link' => !empty( $zone['link'] ) ? array( (string)$zone['link']['layout'], (string)$zone['link']['zone'] ) : null,
                'blocks' => self::canonicalBlocks( isset( $zone['blocks'] ) ? (array)$zone['blocks'] : array() ),
            );
        }
        ksort( $zones );
        return array(
            'identifier' => (string)$document['identifier'],
            'name' => (string)$document['name'],
            'layout_type' => (string)$document['layout_type'],
            'shared' => !empty( $document['shared'] ),
            'zones' => $zones,
        );
    }

    protected static function canonicalBlocks( array $blocks )
    {
        $out = array();
        foreach ( self::sortByPosition( $blocks ) as $block )
        {
            $parameters = array();
            foreach ( isset( $block['parameters'] ) ? (array)$block['parameters'] : array() as $name => $value )
                $parameters[(string)$name] = $value === null ? '' : (string)$value;
            ksort( $parameters );
            $collections = array();
            foreach ( isset( $block['collections'] ) ? (array)$block['collections'] : array() as $collection )
            {
                $items = array();
                foreach ( self::sortByPosition( isset( $collection['items'] ) ? (array)$collection['items'] : array() ) as $item )
                    $items[] = self::withSettings( array( (string)$item['value_type'], (int)$item['value_id'], isset( $item['item_type'] ) ? (string)$item['item_type'] : 'manual' ),
                                                   expLayoutsCoreTransferDiff::settings( $item ) );
                $query = null;
                if ( !empty( $collection['query'] ) )
                {
                    $decoded = json_decode( (string)$collection['query']['parameters'], true );
                    if ( is_array( $decoded ) )
                        ksort( $decoded );
                    $query = array( (string)$collection['query']['query_type'], is_array( $decoded ) ? $decoded : (string)$collection['query']['parameters'] );
                }
                $collections[] = array( (string)$collection['collection_type'], (int)$collection['offset'], (int)$collection['limit'], $query, $items );
            }
            $children = array();
            foreach ( isset( $block['children'] ) ? (array)$block['children'] : array() as $child )
            {
                $placeholder = isset( $child['placeholder'] ) && (string)$child['placeholder'] !== '' ? (string)$child['placeholder'] : 'main';
                $children[$placeholder][] = $child;
            }
            ksort( $children );
            foreach ( $children as $placeholder => $list )
                $children[$placeholder] = self::canonicalBlocks( $list );
            $out[] = self::withSettings( array(
                (string)$block['definition_identifier'],
                isset( $block['name'] ) ? (string)$block['name'] : '',
                isset( $block['view_type'] ) ? (string)$block['view_type'] : '',
                isset( $block['item_view_type'] ) ? (string)$block['item_view_type'] : '',
                $parameters,
                $collections,
                $children,
            ), array_intersect_key( expLayoutsCoreTransferDiff::settings( $block ), self::DISPLAY ) );
        }
        return $out;
    }

    /**
     * The key of a spec block's whole content (itself, its collections and every block below it): two blocks with
     * the same key hold the same thing. The validator accepts a block whose key is one of the layout's current
     * blocks as it is: it is what the layout holds already.
     *
     * @param array $block
     * @return string
     */
    public static function blockKey( array $block )
    {
        return hash( 'sha256', self::encode( self::canonicalSpecBlock( $block ), false ) );
    }

    protected static function canonicalSpecBlock( array $block )
    {
        $parameters = array();
        foreach ( array( 'legacy_parameters', 'parameters' ) as $key )
            if ( isset( $block[$key] ) && is_array( $block[$key] ) )
                foreach ( $block[$key] as $name => $value )
                    $parameters[(string)$name] = self::stringValue( $value );
        ksort( $parameters );
        $collections = array();
        $list = isset( $block['collections'] ) && is_array( $block['collections'] ) ? $block['collections']
              : ( isset( $block['collection'] ) && is_array( $block['collection'] ) ? array( $block['collection'] ) : array() );
        foreach ( $list as $collection )
        {
            if ( !is_array( $collection ) )
                continue;
            $query = null;
            if ( isset( $collection['query'] ) && is_array( $collection['query'] ) )
            {
                $queryParameters = isset( $collection['query']['parameters'] ) ? (array)$collection['query']['parameters'] : array();
                ksort( $queryParameters );
                $query = array( isset( $collection['query']['type'] ) ? (string)$collection['query']['type'] : '', $queryParameters );
            }
            $items = array();
            foreach ( isset( $collection['items'] ) && is_array( $collection['items'] ) ? $collection['items'] : array() as $item )
                if ( is_array( $item ) )
                    $items[] = self::withSettings( array( isset( $item['object'] ) ? 'o' . (int)$item['object'] : 'n' . ( isset( $item['node'] ) ? (int)$item['node'] : 0 ),
                                      isset( $item['item_type'] ) ? (string)$item['item_type'] : 'manual' ), expLayoutsCoreTransferDiff::settings( $item ) );
            $collections[] = array( isset( $collection['type'] ) ? (string)$collection['type'] : '', isset( $collection['offset'] ) ? (int)$collection['offset'] : 0,
                                    isset( $collection['limit'] ) ? (int)$collection['limit'] : 0, $query, $items );
        }
        $placeholders = array();
        foreach ( isset( $block['placeholders'] ) && is_array( $block['placeholders'] ) ? $block['placeholders'] : array() as $name => $children )
        {
            $list = array();
            foreach ( is_array( $children ) ? $children : array() as $child )
                if ( is_array( $child ) )
                    $list[] = self::canonicalSpecBlock( $child );
            if ( $list )
                $placeholders[(string)$name] = $list;
        }
        ksort( $placeholders );
        return self::withSettings( array(
            isset( $block['type'] ) ? (string)$block['type'] : '',
            isset( $block['name'] ) ? (string)$block['name'] : '',
            isset( $block['view_type'] ) ? (string)$block['view_type'] : '',
            isset( $block['item_view_type'] ) ? (string)$block['item_view_type'] : '',
            $parameters,
            $collections,
            $placeholders,
        ), isset( $block['display'] ) && is_array( $block['display'] ) ? array_intersect_key( expLayoutsCoreTransferDiff::settings( $block['display'] ), self::DISPLAY ) : array() );
    }

    /**
     * What a spec holds now, for the validator: the keys of every block (blockKey()) and the parameter values
     * ("<type>|<name>|<value>" hashes) of every block, at any depth.
     *
     * @param array|null $spec
     * @return array array( 'blocks' => key => true, 'values' => hash => true )
     */
    public static function existing( $spec )
    {
        $out = array( 'blocks' => array(), 'values' => array() );
        if ( !is_array( $spec ) || !isset( $spec['zones'] ) )
            return $out;
        foreach ( (array)$spec['zones'] as $zone )
            if ( is_array( $zone ) && isset( $zone['blocks'] ) && is_array( $zone['blocks'] ) )
                self::collectExisting( $zone['blocks'], $out );
        return $out;
    }

    protected static function collectExisting( array $blocks, array &$out )
    {
        foreach ( $blocks as $block )
        {
            if ( !is_array( $block ) )
                continue;
            $out['blocks'][self::blockKey( $block )] = true;
            $type = isset( $block['type'] ) ? (string)$block['type'] : '';
            foreach ( array( 'legacy_parameters', 'parameters' ) as $key )
                if ( isset( $block[$key] ) && is_array( $block[$key] ) )
                    foreach ( $block[$key] as $name => $value )
                        $out['values'][self::valueKey( $type, $name, $value )] = true;
            foreach ( isset( $block['placeholders'] ) && is_array( $block['placeholders'] ) ? $block['placeholders'] : array() as $children )
                if ( is_array( $children ) )
                    self::collectExisting( $children, $out );
        }
    }

    public static function valueKey( $type, $name, $value )
    {
        return hash( 'sha256', (string)$type . '|' . (string)$name . '|' . self::stringValue( $value ) );
    }

    /**
     * Splits a block path ("main/2", "main/0/left/1") into the zone and the steps below it.
     *
     * @param string $path
     * @return array|null array( zone, array( index, placeholder, index, ... ) ), null when malformed
     */
    public static function parsePath( $path )
    {
        if ( !is_string( $path ) )
            return null;
        $parts = explode( '/', trim( $path, '/' ) );
        if ( count( $parts ) < 2 || count( $parts ) % 2 !== 0 || !preg_match( self::NAME_PATTERN, $parts[0] ) )
            return null;
        $steps = array();
        for ( $i = 1; $i < count( $parts ); $i++ )
        {
            if ( $i % 2 === 1 )
            {
                if ( !ctype_digit( $parts[$i] ) )
                    return null;
                $steps[] = (int)$parts[$i];
            }
            else
            {
                if ( !preg_match( self::NAME_PATTERN, $parts[$i] ) )
                    return null;
                $steps[] = $parts[$i];
            }
        }
        return array( $parts[0], $steps );
    }

    /**
     * A reference to the list a block of a path is in, and its index there, inside a spec's zones (by reference, so
     * the caller can change the list). The zone must exist; every step but the last must exist.
     *
     * @param array $zones the spec's zones, by reference
     * @param string $path
     * @param bool $forInsert the last index may be the length of the list (append)
     * @param string|null $error
     * @return array|null array( &$list, index )
     */
    public static function locate( array &$zones, $path, $forInsert, &$error = null )
    {
        $error = null;
        $parsed = self::parsePath( $path );
        if ( !$parsed )
        {
            $error = 'The path "' . $path . '" is not a block path (zone/index, zone/index/placeholder/index, ...).';
            return null;
        }
        list( $zone, $steps ) = $parsed;
        if ( !isset( $zones[$zone] ) || !is_array( $zones[$zone] ) )
        {
            $error = 'The layout has no zone "' . $zone . '".';
            return null;
        }
        if ( !isset( $zones[$zone]['blocks'] ) || !is_array( $zones[$zone]['blocks'] ) )
            $zones[$zone]['blocks'] = array();
        $list = &$zones[$zone]['blocks'];
        $count = count( $steps );
        for ( $i = 0; $i < $count; $i += 2 )
        {
            $index = $steps[$i];
            $last = $i === $count - 1;
            if ( $last )
            {
                $max = $forInsert ? count( $list ) : count( $list ) - 1;
                if ( $index > $max )
                {
                    $error = 'The path "' . $path . '" leads to no block.';
                    return null;
                }
                $result = array( &$list, $index );
                return $result;
            }
            if ( !isset( $list[$index] ) )
            {
                $error = 'The path "' . $path . '" leads to no block.';
                return null;
            }
            $placeholder = $steps[$i + 1];
            if ( !isset( $list[$index]['placeholders'] ) || !is_array( $list[$index]['placeholders'] ) )
                $list[$index]['placeholders'] = array();
            if ( !isset( $list[$index]['placeholders'][$placeholder] ) )
                $list[$index]['placeholders'][$placeholder] = array();
            $list = &$list[$index]['placeholders'][$placeholder];
        }
        return null;
    }
}
