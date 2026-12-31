<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Library;

/**
 * How a library attribute type is stored in a Platform rich text custom tag.
 *
 * Platform rich text knows five attribute types on every line: string, number, boolean, choice, link. 2.5 and 3.3
 * have them as a closed list; from 4.6 on more may be enabled (enabled_attribute_types). The library keeps its
 * richer types and checks them itself (Validation\DocumentValidator); this map only decides the stored form and
 * the editor widget the rich text field shows.
 */
final class TypeMap
{
    const PLATFORM_TYPES = array( 'string', 'number', 'boolean', 'choice', 'link' );

    /**
     * @param Attribute $attribute
     * @return string one of PLATFORM_TYPES
     */
    public static function platformType( Attribute $attribute )
    {
        switch ( $attribute->type() )
        {
            case 'number':
                return 'number';
            case 'boolean':
                return 'boolean';
            case 'select':
            case 'color':
                return 'choice';
            case 'url':
                return 'link';
            case 'node':
            case 'image':
                return 'number';
            default:
                return 'string';
        }
    }

    /**
     * The choices of a choice attribute.
     *
     * @param Attribute $attribute
     * @param string[] $colorTokens
     * @return string[]
     */
    public static function choices( Attribute $attribute, array $colorTokens = Attribute::DEFAULT_COLOR_TOKENS )
    {
        if ( $attribute->type() === 'color' )
        {
            return $attribute->options() ? $attribute->options() : $colorTokens;
        }
        return $attribute->options();
    }

    /**
     * The default in Platform's stored form (booleans as true/false).
     *
     * @param Attribute $attribute
     * @return string|bool|float|null
     */
    public static function defaultValue( Attribute $attribute )
    {
        $default = $attribute->defaultValue();
        if ( $default === null )
        {
            return null;
        }
        if ( $attribute->type() === 'boolean' )
        {
            return in_array( strtolower( $default ), array( 'true', '1', 'yes', 'on' ), true );
        }
        if ( $attribute->type() === 'number' && is_numeric( $default ) )
        {
            return $default + 0;
        }
        return $default;
    }

    /**
     * Whether two attribute types agree for the parity check: the same type, or two that store the same way.
     *
     * @param string $kernelType
     * @param string $platformType a library type
     * @return bool
     */
    public static function compatible( $kernelType, $platformType )
    {
        if ( $kernelType === $platformType )
        {
            return true;
        }
        $text = array( 'text', 'textarea' );
        return in_array( $kernelType, $text, true ) && in_array( $platformType, $text, true );
    }
}
