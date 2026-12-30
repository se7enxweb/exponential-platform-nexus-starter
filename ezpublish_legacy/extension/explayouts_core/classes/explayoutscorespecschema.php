<?php
/**
 * JSON Schemas (draft 2020-12) for the layout spec. No database.
 *
 * - document(): the structure of a spec of version 1, the same as share/spec/layout-spec-1.schema.json (a test
 *   keeps the two equal). It says what a spec looks like; which block types, zones and parameters exist depends on
 *   the installation and is in blockSchema().
 * - blockSchema(): one block definition of the installation (its view types, item view types, placeholders,
 *   collection and every parameter), made from the definition's settings (explayouts.ini [BlockDefinition_*]) and the
 *   parameter definitions of its handler (getParameters() plus the standard design parameters).
 * - parameterSchema(): one parameter definition.
 *
 * Every parameter is stored as text; the schemas accept the JSON value a person would write (true, 12, "large") and
 * the stored text ("1", "12"), so a spec read from a layout validates as it is.
 *
 * Keywords starting with x- are annotations of Exponential: x-group (content or design), x-format (plain, rich-html,
 * raw-html, url), x-reference (node), x-view-types, x-parent (the compound parameter a child belongs to), x-hidden.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreSpecSchema
{
    const DIALECT = 'https://json-schema.org/draft/2020-12/schema';

    const DOCUMENT_ID = 'https://exponential.earth/schema/layouts/layout-spec-1.schema.json';

    /**
     * The parameter definitions of a block with every child of a compound parameter on the top level, as they are
     * stored (flat names such as "link:link_type"): name => definition, with 'x-parent' on a child.
     *
     * @param array $definitions handler getParameters() (+ standard design parameters)
     * @return array
     */
    public static function flatten( array $definitions, $parent = null )
    {
        $flat = array();
        foreach ( $definitions as $name => $definition )
        {
            if ( !is_array( $definition ) )
                continue;
            $children = isset( $definition['children'] ) && is_array( $definition['children'] ) ? $definition['children'] : array();
            unset( $definition['children'] );
            if ( $parent !== null )
                $definition['x-parent'] = $parent;
            $flat[(string)$name] = $definition;
            foreach ( self::flatten( $children, (string)$name ) as $childName => $child )
                $flat[$childName] = $child;
        }
        return $flat;
    }

    /**
     * The JSON Schema of one parameter.
     *
     * @param array $definition a flattened parameter definition
     * @param array $annotations x-group, x-format, x-hidden ... added as they are
     * @param int $maxLength the longest text accepted
     * @return array
     */
    public static function parameterSchema( array $definition, array $annotations = array(), $maxLength = 65536 )
    {
        $type = isset( $definition['type'] ) ? (string)$definition['type'] : 'string';
        $schema = array();
        if ( isset( $definition['name'] ) )
            $schema['title'] = (string)$definition['name'];

        switch ( $type )
        {
            case 'checkbox':
            case 'boolean':
            case 'compound_checkbox':
                $schema['anyOf'] = array( array( 'type' => 'boolean' ), array( 'enum' => array( '0', '1', '', 0, 1 ) ) );
                break;
            case 'integer':
                $number = array( 'type' => 'integer' );
                if ( isset( $definition['min'] ) )
                    $number['minimum'] = (int)$definition['min'];
                if ( isset( $definition['max'] ) )
                    $number['maximum'] = (int)$definition['max'];
                $schema['anyOf'] = array( $number, array( 'type' => 'string', 'pattern' => '^(-?[0-9]{1,18})?$' ) );
                break;
            case 'select':
                $options = isset( $definition['options'] ) && is_array( $definition['options'] ) ? $definition['options'] : array();
                $schema['enum'] = array_map( 'strval', array_keys( $options ) );
                if ( $options )
                    $schema['x-options'] = array_map( 'strval', $options );
                break;
            case 'multiselect':
                $options = isset( $definition['options'] ) && is_array( $definition['options'] ) ? $definition['options'] : array();
                $schema['type'] = 'array';
                $schema['items'] = $options ? array( 'enum' => array_map( 'strval', array_keys( $options ) ) ) : array( 'type' => 'string', 'maxLength' => 255 );
                break;
            case 'browse':
                $schema['anyOf'] = array( array( 'type' => 'integer', 'minimum' => 1 ), array( 'type' => 'string', 'pattern' => '^[0-9]{0,18}$' ) );
                break;
            case 'string':
            case 'text':
            case 'textarea':
            default:
                $schema['type'] = array( 'string', 'number' );
                $schema['maxLength'] = (int)$maxLength;
        }

        if ( array_key_exists( 'default', $definition ) && !is_array( $definition['default'] ) )
            $schema['default'] = $definition['default'] === null ? '' : (string)$definition['default'];
        if ( isset( $definition['view_type'] ) && (string)$definition['view_type'] !== '' )
            $schema['x-view-types'] = array_values( array_filter( array_map( 'trim', explode( ',', (string)$definition['view_type'] ) ), 'strlen' ) );
        if ( isset( $definition['x-parent'] ) )
            $schema['x-parent'] = (string)$definition['x-parent'];
        $schema['x-type'] = $type;
        foreach ( $annotations as $key => $value )
            $schema[$key] = $value;
        return $schema;
    }

    /**
     * The JSON Schema of a block of one definition.
     *
     * @param array $block a catalog entry (expLayoutsCoreSpecCatalog::blocks())
     * @return array
     */
    public static function blockSchema( array $block )
    {
        $parameters = array();
        foreach ( $block['parameters'] as $name => $definition )
            $parameters[$name] = $definition['schema'];

        $properties = array(
            'type' => array( 'const' => (string)$block['identifier'] ),
            'name' => array( 'type' => 'string', 'maxLength' => 255, 'title' => 'Label shown in the editor' ),
            'view_type' => array( 'enum' => array_values( array_map( 'strval', $block['view_types'] ) ), 'default' => (string)reset( $block['view_types'] ) ),
            'parameters' => array( 'type' => 'object', 'additionalProperties' => false, 'properties' => $parameters ? $parameters : new stdClass() ),
            'legacy_parameters' => array( 'type' => 'object', 'additionalProperties' => array( 'type' => 'string' ),
                                          'description' => 'Stored parameters this definition does not declare; kept as they are, plain text only.' ),
        );
        $itemViewTypes = array_map( 'strval', array_keys( $block['item_view_types'] ) );
        if ( $itemViewTypes )
            $properties['item_view_type'] = array( 'enum' => array_merge( array( '' ), $itemViewTypes ) );
        if ( !empty( $block['has_collection'] ) )
        {
            $properties['collection'] = array( '$ref' => self::DOCUMENT_ID . '#/$defs/collection' );
            $properties['collections'] = array( 'type' => 'array', 'items' => array( '$ref' => self::DOCUMENT_ID . '#/$defs/collection' ) );
        }
        if ( !empty( $block['is_container'] ) && $block['placeholders'] )
        {
            $placeholders = array();
            foreach ( $block['placeholders'] as $placeholder )
                $placeholders[$placeholder] = array( 'type' => 'array', 'items' => array( '$ref' => self::DOCUMENT_ID . '#/$defs/block' ) );
            $properties['placeholders'] = array( 'type' => 'object', 'additionalProperties' => false, 'properties' => $placeholders );
        }

        return array(
            '$schema' => self::DIALECT,
            'title' => (string)$block['name'],
            'type' => 'object',
            'required' => array( 'type' ),
            'additionalProperties' => false,
            'properties' => $properties,
            'x-category' => (string)$block['category'],
            'x-groups' => array_values( $block['groups'] ),
            'x-content-parameters' => array_values( $block['content_parameters'] ),
        );
    }

    /**
     * The structure of a spec document of version 1.
     *
     * @return array
     */
    public static function document()
    {
        $identifier = array( 'type' => 'string', 'pattern' => '^[A-Za-z0-9_][A-Za-z0-9_.\\-]{0,254}$' );
        $name = array( 'type' => 'string', 'pattern' => '^[A-Za-z0-9_][A-Za-z0-9_\\-]{0,99}$' );
        return array(
            '$schema' => self::DIALECT,
            '$id' => self::DOCUMENT_ID,
            'title' => 'Exponential Layouts spec, version 1',
            'description' => 'What the zones of one layout hold. Zones that are not listed keep what they hold; a zone listed with "blocks": [] is emptied. Which block types, view types and parameters exist depends on the installation (exp:layouts:blocks).',
            'type' => 'object',
            'required' => array( 'format', 'version' ),
            'additionalProperties' => false,
            'properties' => array(
                'format' => array( 'const' => expLayoutsCoreSpecFormat::FORMAT ),
                'version' => array( 'const' => expLayoutsCoreSpecFormat::VERSION ),
                'layout' => array(
                    'type' => 'object',
                    'additionalProperties' => false,
                    'properties' => array(
                        'identifier' => $identifier,
                        'name' => array( 'type' => 'string', 'maxLength' => 255 ),
                        'type' => $identifier,
                        'shared' => array( 'type' => 'boolean' ),
                    ),
                ),
                'zones' => array(
                    'type' => 'object',
                    'propertyNames' => $name,
                    'additionalProperties' => array( '$ref' => '#/$defs/zone' ),
                ),
            ),
            '$defs' => array(
                'zone' => array(
                    'type' => 'object',
                    'additionalProperties' => false,
                    'properties' => array(
                        'link' => array(
                            'description' => 'Show the blocks of a zone of a published shared layout instead of blocks of its own.',
                            'oneOf' => array(
                                array( 'type' => 'null' ),
                                array( 'type' => 'object', 'required' => array( 'layout', 'zone' ), 'additionalProperties' => false,
                                       'properties' => array( 'layout' => $identifier, 'zone' => $name ) ),
                            ),
                        ),
                        'blocks' => array( 'type' => 'array', 'items' => array( '$ref' => '#/$defs/block' ) ),
                    ),
                ),
                'block' => array(
                    'type' => 'object',
                    'required' => array( 'type' ),
                    'additionalProperties' => false,
                    'properties' => array(
                        'type' => $identifier,
                        'name' => array( 'type' => 'string', 'maxLength' => 255 ),
                        'view_type' => array( 'type' => 'string', 'maxLength' => 255 ),
                        'item_view_type' => array( 'type' => 'string', 'maxLength' => 255 ),
                        'parameters' => array( 'type' => 'object', 'additionalProperties' => array( 'type' => array( 'string', 'number', 'boolean', 'array', 'null' ) ) ),
                        'legacy_parameters' => array( 'type' => 'object', 'additionalProperties' => array( 'type' => 'string' ) ),
                        'display' => array( 'type' => 'object', 'additionalProperties' => false,
                                            'description' => 'Visibility, page cache and language settings of the block.',
                                            'properties' => array( 'config' => array( 'type' => 'object' ), 'always_available' => array( 'type' => 'boolean' ),
                                                                   'translatable' => array( 'type' => 'boolean' ) ) ),
                        'collection' => array( '$ref' => '#/$defs/collection' ),
                        'collections' => array( 'type' => 'array', 'items' => array( '$ref' => '#/$defs/collection' ) ),
                        'placeholders' => array( 'type' => 'object', 'propertyNames' => $name,
                                                 'additionalProperties' => array( 'type' => 'array', 'items' => array( '$ref' => '#/$defs/block' ) ) ),
                    ),
                ),
                'collection' => array(
                    'type' => 'object',
                    'required' => array( 'type' ),
                    'additionalProperties' => false,
                    'properties' => array(
                        'type' => array( 'enum' => array( 'manual', 'dynamic' ) ),
                        'offset' => array( 'type' => 'integer', 'minimum' => 0 ),
                        'limit' => array( 'type' => 'integer', 'minimum' => 0 ),
                        'items' => array( 'type' => 'array', 'items' => array(
                            'type' => 'object', 'additionalProperties' => false,
                            'properties' => array(
                                'node' => array( 'type' => 'integer', 'minimum' => 1 ),
                                'object' => array( 'type' => 'integer', 'minimum' => 1 ),
                                'item_type' => array( 'type' => 'string', 'maxLength' => 64 ),
                                'view_type' => array( 'type' => 'string', 'maxLength' => 255 ),
                                'config' => array( 'type' => 'object' ),
                            ),
                            'oneOf' => array( array( 'required' => array( 'node' ) ), array( 'required' => array( 'object' ) ) ),
                        ) ),
                        'query' => array(
                            'type' => 'object', 'required' => array( 'type' ), 'additionalProperties' => false,
                            'properties' => array(
                                'type' => $identifier,
                                'parameters' => array( 'type' => 'object' ),
                            ),
                        ),
                    ),
                ),
            ),
        );
    }
}
