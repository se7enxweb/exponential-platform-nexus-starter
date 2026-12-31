<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Library;

/**
 * One typed attribute of a library tag.
 *
 * The type names are the ones of the Exponential kernel library (content.ini AttributeType[]), so the manifest
 * exported by the kernel and this library speak the same vocabulary. How a type is stored in a Platform rich text
 * custom tag is decided by TypeMap, per generation.
 *
 * The code is kept PHP 7.3 compatible on purpose: the same file ships on every branch of the bundle.
 */
final class Attribute
{
    const TYPES = array( 'text', 'textarea', 'number', 'url', 'color', 'node', 'image', 'select', 'boolean', 'date', 'html' );

    const DEFAULT_SCHEMES = array( 'https', 'http', 'mailto', 'tel' );

    const DEFAULT_COLOR_TOKENS = array( 'accent', 'neutral', 'info', 'success', 'warning', 'danger' );

    /** @var string */
    private $name;
    /** @var string */
    private $type;
    /** @var bool */
    private $required;
    /** @var string|null */
    private $default;
    /** @var float|null */
    private $min;
    /** @var float|null */
    private $max;
    /** @var string[] */
    private $options;
    /** @var string */
    private $pattern;
    /** @var string[] */
    private $schemes;
    /** @var string */
    private $label;
    /** @var string[] option value => English label (select and color) */
    private $optionLabels = array();

    /**
     * @param string $name
     * @param array $spec type, required, default, min, max, options, pattern, schemes, label
     */
    public function __construct( $name, array $spec = array() )
    {
        $this->name = (string)$name;
        $type = isset( $spec['type'] ) ? strtolower( trim( (string)$spec['type'] ) ) : 'text';
        if ( !in_array( $type, self::TYPES, true ) )
        {
            throw new \InvalidArgumentException( "Attribute '$name': unknown type '$type' (known: " . implode( ', ', self::TYPES ) . ')' );
        }
        $this->type = $type;
        $this->required = !empty( $spec['required'] ) && $spec['required'] !== 'false';
        $this->default = isset( $spec['default'] ) && $spec['default'] !== '' ? self::stringValue( $spec['default'] ) : null;
        $this->min = isset( $spec['min'] ) && is_numeric( $spec['min'] ) ? (float)$spec['min'] : null;
        $this->max = isset( $spec['max'] ) && is_numeric( $spec['max'] ) ? (float)$spec['max'] : null;
        $options = isset( $spec['options'] ) ? $spec['options'] : array();
        if ( is_string( $options ) )
        {
            $options = explode( ';', $options );
        }
        $this->options = array_values( array_filter( array_map( 'strval', (array)$options ), 'strlen' ) );
        $this->pattern = isset( $spec['pattern'] ) ? (string)$spec['pattern'] : '';
        $schemes = isset( $spec['schemes'] ) ? $spec['schemes'] : array();
        if ( is_string( $schemes ) )
        {
            $schemes = explode( ';', $schemes );
        }
        $this->schemes = array_values( array_filter( array_map( 'strtolower', array_map( 'strval', (array)$schemes ) ), 'strlen' ) );
        $this->label = isset( $spec['label'] ) && $spec['label'] !== '' ? (string)$spec['label'] : ucfirst( str_replace( '_', ' ', $this->name ) );
        foreach ( isset( $spec['option_labels'] ) && is_array( $spec['option_labels'] ) ? $spec['option_labels'] : array() as $value => $text )
        {
            if ( (string)$text !== '' )
            {
                $this->optionLabels[(string)$value] = (string)$text;
            }
        }
        if ( $this->type === 'select' && !$this->options )
        {
            throw new \InvalidArgumentException( "Attribute '$name': a select needs options" );
        }
    }

    /** @return string */
    public function name()
    {
        return $this->name;
    }

    /** @return string */
    public function type()
    {
        return $this->type;
    }

    /** @return bool */
    public function isRequired()
    {
        return $this->required;
    }

    /** @return string|null */
    public function defaultValue()
    {
        return $this->default;
    }

    /** @return float|null */
    public function min()
    {
        return $this->min;
    }

    /** @return float|null */
    public function max()
    {
        return $this->max;
    }

    /** @return string[] */
    public function options()
    {
        return $this->options;
    }

    /** @return string */
    public function pattern()
    {
        return $this->pattern;
    }

    /** @return string[] the allowed URL schemes; the defaults when none are declared */
    /**
     * The English label of an option: option_labels in the library yaml, else the value in words.
     *
     * @param string $value
     * @return string
     */
    public function optionLabel( $value )
    {
        $value = (string)$value;
        return isset( $this->optionLabels[$value] ) ? $this->optionLabels[$value] : ucfirst( str_replace( '_', ' ', $value ) );
    }

    public function schemes()
    {
        return $this->schemes ? $this->schemes : self::DEFAULT_SCHEMES;
    }

    /** @return string */
    public function label()
    {
        return $this->label;
    }

    /**
     * What is wrong with a stored value, or null when it is fine. An empty value is fine unless required.
     *
     * @param string|null $value
     * @param string[] $colorTokens
     * @return string|null an English message
     */
    public function validate( $value, array $colorTokens = self::DEFAULT_COLOR_TOKENS )
    {
        $value = $value === null ? '' : trim( (string)$value );
        if ( $value === '' )
        {
            return $this->required ? "Attribute '{$this->name}' is required" : null;
        }
        switch ( $this->type )
        {
            case 'number':
                if ( !is_numeric( $value ) )
                {
                    return "Attribute '{$this->name}' must be a number";
                }
                if ( $this->min !== null && (float)$value < $this->min )
                {
                    return "Attribute '{$this->name}' must be at least " . self::number( $this->min );
                }
                if ( $this->max !== null && (float)$value > $this->max )
                {
                    return "Attribute '{$this->name}' must be at most " . self::number( $this->max );
                }
                break;
            case 'text':
            case 'textarea':
            case 'html':
                $length = function_exists( 'mb_strlen' ) ? mb_strlen( $value, 'UTF-8' ) : strlen( $value );
                if ( $this->min !== null && $length < $this->min )
                {
                    return "Attribute '{$this->name}' must be at least " . self::number( $this->min ) . ' characters';
                }
                if ( $this->max !== null && $length > $this->max )
                {
                    return "Attribute '{$this->name}' must be at most " . self::number( $this->max ) . ' characters';
                }
                break;
            case 'url':
                if ( preg_match( '#^(ezlocation|ezcontent|eznode|ezobject)://\d+$#', $value ) )
                {
                    break;
                }
                if ( preg_match( '/^[\x00-\x20]|[\x00-\x1f\x7f]/', $value ) )
                {
                    return "Attribute '{$this->name}' contains control characters";
                }
                if ( preg_match( '#^([a-z][a-z0-9+.\-]*):#i', $value, $match ) )
                {
                    if ( !in_array( strtolower( $match[1] ), $this->schemes(), true ) )
                    {
                        return "Attribute '{$this->name}' uses a scheme that is not allowed: " . strtolower( $match[1] );
                    }
                }
                elseif ( strpos( $value, '//' ) === 0 )
                {
                    return "Attribute '{$this->name}' must not be protocol-relative";
                }
                break;
            case 'color':
                if ( !in_array( $value, $this->options ? $this->options : $colorTokens, true ) )
                {
                    return "Attribute '{$this->name}' must be one of the color tokens";
                }
                break;
            case 'select':
                if ( !in_array( $value, $this->options, true ) )
                {
                    return "Attribute '{$this->name}' must be one of: " . implode( ', ', $this->options );
                }
                break;
            case 'boolean':
                if ( !in_array( strtolower( $value ), array( 'true', 'false', '1', '0', 'yes', 'no', 'on', 'off' ), true ) )
                {
                    return "Attribute '{$this->name}' must be true or false";
                }
                break;
            case 'node':
            case 'image':
                if ( !ctype_digit( $value ) && !preg_match( '#^(ezlocation|eznode)://\d+$#', $value ) )
                {
                    return "Attribute '{$this->name}' must be a location id";
                }
                break;
            case 'date':
                if ( !preg_match( '/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(Z|[+\-]\d{2}:?\d{2})?)?$/', $value ) || strtotime( $value ) === false )
                {
                    return "Attribute '{$this->name}' must be a date (YYYY-MM-DD)";
                }
                break;
        }
        if ( $this->pattern !== '' && in_array( $this->type, array( 'text', 'textarea', 'number' ), true ) )
        {
            $delimited = '~' . str_replace( '~', '\~', $this->pattern ) . '~u';
            if ( @preg_match( $delimited, $value ) !== 1 )
            {
                return "Attribute '{$this->name}' does not match the expected form";
            }
        }
        return null;
    }

    /**
     * The definition as data (the manifest's attribute form).
     *
     * @return array
     */
    public function toArray()
    {
        return array( 'type' => $this->type, 'required' => $this->required, 'default' => $this->default,
                      'min' => $this->min, 'max' => $this->max, 'options' => $this->options,
                      'pattern' => $this->pattern, 'schemes' => $this->schemes, 'label' => $this->label );
    }

    /**
     * @param mixed $value
     * @return string
     */
    private static function stringValue( $value )
    {
        if ( is_bool( $value ) )
        {
            return $value ? 'true' : 'false';
        }
        return (string)$value;
    }

    /**
     * @param float $number
     * @return string
     */
    private static function number( $number )
    {
        return floor( $number ) == $number ? (string)(int)$number : (string)$number;
    }
}
