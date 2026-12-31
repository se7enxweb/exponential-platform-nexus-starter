<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Library;

/**
 * One tag of the Platform library: its own definition (library yaml), not read from the kernel.
 */
final class Definition
{
    const CONTAINS = array( 'any', 'inline', 'block', 'text', 'none' );

    const ID_PATTERN = '/^[A-Za-z][A-Za-z0-9_\-]*$/';

    /** @var string */
    private $id;
    /** @var array */
    private $data;
    /** @var Attribute[] */
    private $attributes = array();

    /**
     * @param string $id
     * @param array $data the yaml entry
     */
    public function __construct( $id, array $data )
    {
        $id = (string)$id;
        if ( !preg_match( self::ID_PATTERN, $id ) )
        {
            throw new \InvalidArgumentException( "Tag id '$id' is not valid (letters, digits, _ and -, starting with a letter)" );
        }
        $this->id = $id;
        $contains = isset( $data['contains'] ) ? (string)$data['contains'] : 'any';
        if ( !in_array( $contains, self::CONTAINS, true ) )
        {
            throw new \InvalidArgumentException( "Tag '$id': contains must be one of " . implode( ', ', self::CONTAINS ) );
        }
        $this->data = array(
            'label' => isset( $data['label'] ) ? (string)$data['label'] : ucfirst( str_replace( '_', ' ', $id ) ),
            'description' => isset( $data['description'] ) ? (string)$data['description'] : '',
            'family' => isset( $data['family'] ) ? strtolower( (string)$data['family'] ) : 'general',
            'since' => isset( $data['since'] ) ? (string)$data['since'] : '',
            'icon' => isset( $data['icon'] ) ? (string)$data['icon'] : '',
            'inline' => !empty( $data['inline'] ) && $data['inline'] !== 'false',
            'in_default_set' => !empty( $data['in_default_set'] ) && $data['in_default_set'] !== 'false',
            'aliases' => self::stringList( isset( $data['aliases'] ) ? $data['aliases'] : array() ),
            'attribute_aliases' => isset( $data['attribute_aliases'] ) ? array_map( 'strval', (array)$data['attribute_aliases'] ) : array(),
            'contains' => $contains,
            'allowed_children' => self::stringList( isset( $data['allowed_children'] ) ? $data['allowed_children'] : array() ),
            'interactive' => !empty( $data['interactive'] ),
            'consent' => isset( $data['consent'] ) ? (string)$data['consent'] : '',
            'schema_type' => isset( $data['schema_type'] ) ? (string)$data['schema_type'] : '',
            'schema_properties' => isset( $data['schema_properties'] ) && is_array( $data['schema_properties'] ) ? array_map( 'strval', $data['schema_properties'] ) : array(),
            'javascript' => self::stringList( isset( $data['javascript'] ) ? $data['javascript'] : array() ),
            'stylesheets' => self::stringList( isset( $data['stylesheets'] ) ? $data['stylesheets'] : array() ),
            'template' => isset( $data['template'] ) ? (string)$data['template'] : '',
        );
        foreach ( $this->data['javascript'] as $script )
        {
            if ( !preg_match( '/^[a-z0-9][a-z0-9_\-]*\.js$/', $script ) )
            {
                throw new \InvalidArgumentException( "Tag '$id': javascript '$script' must be a file name in Resources/public/js" );
            }
        }
        foreach ( $this->data['stylesheets'] as $stylesheet )
        {
            if ( !preg_match( '/^[a-z0-9][a-z0-9_\-]*\.css$/', $stylesheet ) || $stylesheet === 'customtags.css' )
            {
                throw new \InvalidArgumentException( "Tag '$id': stylesheet '$stylesheet' must be a family stylesheet in Resources/public/css" );
            }
        }
        foreach ( $this->data['aliases'] as $alias )
        {
            if ( !preg_match( self::ID_PATTERN, $alias ) )
            {
                throw new \InvalidArgumentException( "Tag '$id': alias '$alias' is not a valid tag id" );
            }
        }
        $attributes = isset( $data['attributes'] ) ? (array)$data['attributes'] : array();
        foreach ( $attributes as $name => $spec )
        {
            $this->attributes[(string)$name] = new Attribute( $name, is_array( $spec ) ? $spec : array( 'type' => (string)$spec ) );
        }
        foreach ( array( 'align', 'class' ) as $reserved )
        {
            if ( isset( $this->attributes[$reserved] ) )
            {
                throw new \InvalidArgumentException( "Tag '$id': attribute name '$reserved' is reserved" );
            }
        }
    }

    /** @return string */
    public function id()
    {
        return $this->id;
    }

    /** @return string */
    public function label()
    {
        return $this->data['label'];
    }

    /** @return string */
    public function description()
    {
        return $this->data['description'];
    }

    /** @return string */
    public function family()
    {
        return $this->data['family'];
    }

    /** @return bool */
    public function isInline()
    {
        return $this->data['inline'];
    }

    /** @return bool */
    public function inDefaultSet()
    {
        return $this->data['in_default_set'];
    }

    /** @return string[] */
    public function aliases()
    {
        return $this->data['aliases'];
    }

    /** @return string */
    public function contains()
    {
        return $this->data['contains'];
    }

    /** @return string[] */
    public function allowedChildren()
    {
        return $this->data['allowed_children'];
    }

    /**
     * @param string $key
     * @param mixed $default
     * @return mixed
     */
    public function get( $key, $default = null )
    {
        return array_key_exists( $key, $this->data ) ? $this->data[$key] : $default;
    }

    /** @return Attribute[] by name */
    public function attributes()
    {
        return $this->attributes;
    }

    /**
     * @param string $name an attribute name or one of its aliases
     * @return Attribute|null
     */
    public function attribute( $name )
    {
        if ( isset( $this->attributes[$name] ) )
        {
            return $this->attributes[$name];
        }
        if ( isset( $this->data['attribute_aliases'][$name] ) && isset( $this->attributes[$this->data['attribute_aliases'][$name]] ) )
        {
            return $this->attributes[$this->data['attribute_aliases'][$name]];
        }
        return null;
    }

    /**
     * Whether a child tag may be placed inside this one. contains text (plain text only, as the kernel's
     * Contains=text) and none take no child tag.
     *
     * @param string $childId
     * @param bool $childIsInline
     * @return bool
     */
    public function mayContain( $childId, $childIsInline )
    {
        if ( $this->data['contains'] === 'none' || $this->data['contains'] === 'text' )
        {
            return false;
        }
        if ( $this->data['contains'] === 'inline' && !$childIsInline )
        {
            return false;
        }
        if ( $this->data['allowed_children'] && !in_array( $childId, $this->data['allowed_children'], true ) )
        {
            return false;
        }
        return true;
    }

    /**
     * The template reference, or the bundle's default for this tag.
     *
     * @param string $designNamespace '@ezdesign' or '@ibexadesign'
     * @return string
     */
    public function template( $designNamespace )
    {
        return $this->data['template'] !== '' ? $this->data['template'] : $designNamespace . '/custom_tags/' . $this->id . '.html.twig';
    }

    /**
     * The definition in manifest form (the same keys as the kernel manifest).
     *
     * @return array
     */
    public function toArray()
    {
        $attributes = array();
        foreach ( $this->attributes as $name => $attribute )
        {
            $attributes[$name] = $attribute->toArray();
        }
        $data = $this->data;
        unset( $data['template'] );
        return array( 'id' => $this->id ) + $data + array( 'attributes' => $attributes );
    }

    /**
     * @param mixed $value
     * @return string[]
     */
    private static function stringList( $value )
    {
        return array_values( array_filter( array_map( 'strval', (array)$value ), 'strlen' ) );
    }
}
