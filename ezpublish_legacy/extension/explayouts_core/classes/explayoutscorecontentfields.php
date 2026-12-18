<?php
/**
 * The field values of content written through expLayoutsCoreContentService, without a database: which datatypes are
 * supported, how a value given as text is checked and normalised for its datatype, and the checks of a whole set of
 * fields against a class (unknown fields, required fields, lengths, selection options).
 *
 * A class is described as the service's classCatalog() gives it:
 *   array( 'identifier' => 'article', 'fields' => array( 'title' => array( 'datatype' => 'ezstring', 'required' => true,
 *          'max_length' => 255, 'options' => array(), 'multiple' => false, 'supported' => true, 'translatable' => true ) ) )
 *
 * Values are the datatype's text form (fromString()/toString() of the kernel), except ezxmltext, which is HTML and is
 * converted by the service. Every error is { code, path, message } with path a JSON pointer such as /fields/title.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreContentFields
{
    /** The datatypes a value can be written for */
    const SUPPORTED = array( 'ezstring', 'eztext', 'ezxmltext', 'ezinteger', 'ezfloat', 'ezboolean', 'ezkeyword', 'ezurl', 'ezemail',
                             'ezselection', 'ezdate', 'ezdatetime' );

    /** The most bytes of one value */
    const MAX_BYTES = 262144;

    /** A remote id: 1-100 letters, digits, "_", ".", ":", "-" */
    const REMOTE_ID_PATTERN = '/^[A-Za-z0-9_.:\-]{1,100}$/';

    public static function supported( $datatype )
    {
        return in_array( (string)$datatype, self::SUPPORTED, true );
    }

    /**
     * Checks and normalises one value for its field.
     *
     * @param array $field the field of the class (datatype, max_length, options, multiple)
     * @param mixed $value
     * @param string $path JSON pointer for errors
     * @param array $errors errors are added here
     * @return string|null the normalised text; null on an error
     */
    public static function normalise( array $field, $value, $path, array &$errors )
    {
        $datatype = (string)$field['datatype'];
        if ( !self::supported( $datatype ) )
        {
            $errors[] = self::error( 'invalid_field', $path, 'The field is of the datatype ' . $datatype . ', which cannot be written here; supported: ' . implode( ', ', self::SUPPORTED ) . '.' );
            return null;
        }
        if ( is_bool( $value ) )
            $value = $value ? '1' : '0';
        if ( is_int( $value ) || is_float( $value ) )
            $value = is_float( $value ) && !is_finite( $value ) ? null : (string)$value;
        if ( $datatype === 'ezselection' && is_array( $value ) )
        {
            foreach ( $value as $item )
                if ( !is_string( $item ) )
                {
                    $errors[] = self::error( 'invalid_field', $path, 'A selection is a list of option names.' );
                    return null;
                }
            $value = implode( '|', $value );
        }
        if ( !is_string( $value ) )
        {
            $errors[] = self::error( 'invalid_field', $path, 'The value is text (or a number, or true/false).' );
            return null;
        }
        if ( strlen( $value ) > self::MAX_BYTES )
        {
            $errors[] = self::error( 'invalid_field', $path, 'The value is longer than ' . self::MAX_BYTES . ' bytes.' );
            return null;
        }
        if ( function_exists( 'mb_check_encoding' ) && !mb_check_encoding( $value, 'UTF-8' ) )
        {
            $errors[] = self::error( 'invalid_field', $path, 'The value is not valid UTF-8.' );
            return null;
        }
        if ( $datatype !== 'ezxmltext' && $datatype !== 'eztext' && preg_match( '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $value ) )
        {
            $errors[] = self::error( 'invalid_field', $path, 'The value holds control characters.' );
            return null;
        }

        switch ( $datatype )
        {
            case 'ezstring':
                if ( strpos( $value, "\n" ) !== false || strpos( $value, "\r" ) !== false )
                    return self::fail( $errors, $path, 'A text line is one line.' );
                $max = isset( $field['max_length'] ) ? (int)$field['max_length'] : 0;
                if ( $max > 0 && self::length( $value ) > $max )
                    return self::fail( $errors, $path, 'At most ' . $max . ' characters.' );
                if ( expLayoutsCoreSpecSanitizer::plainTextProblem( $value ) !== null )
                    return self::fail( $errors, $path, 'Plain text: no markup.', 'markup_not_allowed' );
                return $value;
            case 'eztext':
            case 'ezkeyword':
                if ( preg_match( '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $value ) )
                    return self::fail( $errors, $path, 'The value holds control characters.' );
                if ( expLayoutsCoreSpecSanitizer::plainTextProblem( str_replace( array( "\r", "\n", "\t" ), ' ', $value ) ) !== null )
                    return self::fail( $errors, $path, 'Plain text: no markup.', 'markup_not_allowed' );
                if ( $datatype === 'ezkeyword' )
                    return implode( ', ', array_values( array_filter( array_map( 'trim', explode( ',', $value ) ), 'strlen' ) ) );
                return str_replace( "\r\n", "\n", $value );
            case 'ezxmltext':
                // HTML; the service converts it (allowlist) and reports what it cleaned
                return $value;
            case 'ezinteger':
                if ( !preg_match( '/^-?\d{1,18}$/', trim( $value ) ) )
                    return self::fail( $errors, $path, 'A whole number.' );
                return (string)(int)trim( $value );
            case 'ezfloat':
                if ( !is_numeric( trim( $value ) ) || !is_finite( (float)$value ) )
                    return self::fail( $errors, $path, 'A number.' );
                return (string)(float)trim( $value );
            case 'ezboolean':
                if ( !in_array( $value, array( '0', '1' ), true ) )
                    return self::fail( $errors, $path, 'A checkbox: true, false, 1 or 0.' );
                return $value;
            case 'ezemail':
                if ( $value !== '' && !filter_var( $value, FILTER_VALIDATE_EMAIL ) )
                    return self::fail( $errors, $path, 'An email address.' );
                return $value;
            case 'ezurl':
                // "url" or "url|text"
                $parts = explode( '|', $value, 2 );
                if ( $parts[0] !== '' && expLayoutsCoreSpecSanitizer::urlProblem( $parts[0] ) !== null )
                    return self::fail( $errors, $path, 'A link: https://, http://, mailto:, tel:, a path or an anchor.', 'unsafe_url' );
                if ( isset( $parts[1] ) && expLayoutsCoreSpecSanitizer::plainTextProblem( $parts[1] ) !== null )
                    return self::fail( $errors, $path, 'The link text is plain text.', 'markup_not_allowed' );
                return $value;
            case 'ezselection':
                if ( $value === '' )
                    return '';
                $names = explode( '|', $value );
                $options = isset( $field['options'] ) ? (array)$field['options'] : array();
                foreach ( $names as $name )
                    if ( !in_array( $name, $options, true ) )
                        return self::fail( $errors, $path, 'Unknown option "' . $name . '"; options: ' . implode( ', ', $options ) . '.' );
                if ( count( $names ) > 1 && empty( $field['multiple'] ) )
                    return self::fail( $errors, $path, 'Only one option may be chosen.' );
                return $value;
            case 'ezdate':
            case 'ezdatetime':
                // a Unix time, or a date and time PHP reads (2026-12-09, 2026-12-09T10:00:00Z)
                if ( $value === '' )
                    return '';
                if ( preg_match( '/^\d{1,11}$/', $value ) )
                    return $value;
                $time = strtotime( $value );
                if ( $time === false || !preg_match( '/^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2})?(Z|[+\-]\d{2}:?\d{2})?)?$/', $value ) )
                    return self::fail( $errors, $path, 'A date (2026-12-09), a date and time (2026-12-09T10:00:00Z) or a Unix time.' );
                return (string)$time;
        }
        return $value;
    }

    /**
     * Checks a set of fields against a class: unknown fields, unsupported datatypes, values, and (for a new object)
     * required fields. Returns the normalised values and the errors.
     *
     * @param array $class the class from classCatalog()
     * @param array $fields identifier => value
     * @param bool $creating a new object: every required field must be given
     * @return array ( values => identifier => text, errors => list )
     */
    public static function check( array $class, $fields, $creating )
    {
        $errors = array();
        $values = array();
        if ( !is_array( $fields ) || ( $fields && array_keys( $fields ) === range( 0, count( $fields ) - 1 ) ) )
            return array( 'values' => array(), 'errors' => array( self::error( 'invalid_item', '/fields', '"fields" is an object: field identifier => value.' ) ) );
        $known = isset( $class['fields'] ) ? (array)$class['fields'] : array();
        foreach ( $fields as $identifier => $value )
        {
            $identifier = (string)$identifier;
            $path = '/fields/' . str_replace( array( '~', '/' ), array( '~0', '~1' ), $identifier );
            if ( !isset( $known[$identifier] ) )
            {
                $errors[] = self::error( 'unknown_field', $path, 'The class ' . ( isset( $class['identifier'] ) ? $class['identifier'] : '' ) . ' has no field "' . $identifier . '"; fields: ' . implode( ', ', array_keys( $known ) ) . '.' );
                continue;
            }
            $normalised = self::normalise( $known[$identifier], $value, $path, $errors );
            if ( $normalised !== null )
                $values[$identifier] = $normalised;
        }
        if ( $creating )
            foreach ( $known as $identifier => $field )
                if ( !empty( $field['required'] ) && ( !isset( $values[$identifier] ) || trim( $values[$identifier] ) === '' ) && !isset( $fields[$identifier] ) )
                    $errors[] = self::error( 'required_field', '/fields/' . $identifier, 'The field "' . $identifier . '" is required.' );
                elseif ( !empty( $field['required'] ) && isset( $values[$identifier] ) && trim( $values[$identifier] ) === '' )
                    $errors[] = self::error( 'required_field', '/fields/' . $identifier, 'The field "' . $identifier . '" is required and may not be empty.' );
        ksort( $values );
        return array( 'values' => $values, 'errors' => $errors );
    }

    /**
     * The changes from the stored values to the new ones: list of { field, from, to }, only the fields that differ.
     *
     * @param array $stored identifier => text (null for a new object)
     * @param array $new identifier => text
     * @param callable|null $same function ( $datatype, $a, $b ): bool for values that are equal in meaning (ezxmltext)
     */
    public static function diff( $stored, array $new, array $class, $same = null )
    {
        $changes = array();
        foreach ( $new as $identifier => $value )
        {
            $from = is_array( $stored ) && array_key_exists( $identifier, $stored ) ? $stored[$identifier] : null;
            $datatype = isset( $class['fields'][$identifier]['datatype'] ) ? $class['fields'][$identifier]['datatype'] : '';
            if ( $from !== null && (string)$from === (string)$value )
                continue;
            if ( $from !== null && $same !== null && call_user_func( $same, $datatype, (string)$from, (string)$value ) )
                continue;
            $changes[] = array( 'field' => (string)$identifier, 'from' => $from, 'to' => $value );
        }
        return $changes;
    }

    public static function error( $code, $path, $message )
    {
        return array( 'code' => $code, 'path' => $path, 'message' => $message );
    }

    protected static function fail( array &$errors, $path, $message, $code = 'invalid_field' )
    {
        $errors[] = self::error( $code, $path, $message );
        return null;
    }

    protected static function length( $text )
    {
        return function_exists( 'mb_strlen' ) ? mb_strlen( $text, 'UTF-8' ) : strlen( $text );
    }
}
