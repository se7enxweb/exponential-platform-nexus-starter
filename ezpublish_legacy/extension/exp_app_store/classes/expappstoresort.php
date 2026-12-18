<?php
/**
 * File containing the expAppStoreSort class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * The order of the store's lists and tables: every column heading is a link with the view parameters (sort)/<column>
 * and (order)/asc|desc (no GET), and the rows are sorted here, on the server, by the natural type of the column:
 * versions by version_compare, dates as dates, sizes and counts as numbers, the rest as text (natural order, without
 * case). A row without a value, and a branch among versions, goes last in both directions.
 */
class expAppStoreSort
{
    const TYPES = array( 'text', 'version', 'number', 'date' );

    /**
     * The sort a request asked for, checked against the page's columns.
     *
     * @param array $columns column id => hash field (the row key, or a list of keys: the first set one), type
     * @param string $sort the (sort) view parameter
     * @param string $order the (order) view parameter
     * @param string $defaultSort the column when none (or an unknown one) is asked for
     * @param string $defaultOrder asc or desc
     * @return array hash sort, order, asked (whether the request named a valid column)
     */
    public static function resolve( array $columns, $sort, $order, $defaultSort, $defaultOrder = 'asc' )
    {
        $sort = strtolower( (string)$sort );
        $asked = $sort !== '' && isset( $columns[$sort] );
        if ( !$asked )
        {
            $sort = $defaultSort;
        }
        $order = strtolower( (string)$order );
        if ( $order !== 'asc' && $order !== 'desc' )
        {
            $order = $asked ? 'asc' : $defaultOrder;
        }
        return array( 'sort' => $sort, 'order' => $order, 'asked' => $asked );
    }

    /**
     * The rows sorted by one column (a stable sort: rows with equal values keep their order).
     *
     * @param array $rows list (or hash) of row hashes
     * @param array $column hash field (string or list of strings), type (text|version|number|date)
     * @param string $order asc or desc
     * @return array the rows as a list
     */
    public static function rows( array $rows, array $column, $order )
    {
        $fields = (array)$column['field'];
        $type = in_array( $column['type'], self::TYPES, true ) ? $column['type'] : 'text';
        $desc = $order === 'desc';
        $keyed = array();
        $i = 0;
        foreach ( $rows as $row )
        {
            $keyed[] = array( self::value( $row, $fields ), $i++, $row );
        }
        usort( $keyed, function ( $a, $b ) use ( $type, $desc )
        {
            // no value, or a branch where versions are compared (dev-master): last in both directions
            $emptyA = $a[0] === null || $a[0] === '' || ( $type === 'version' && expAppStoreSort::version( $a[0] ) === null );
            $emptyB = $b[0] === null || $b[0] === '' || ( $type === 'version' && expAppStoreSort::version( $b[0] ) === null );
            if ( $emptyA || $emptyB )
            {
                return $emptyA === $emptyB ? $a[1] - $b[1] : ( $emptyA ? 1 : -1 );
            }
            $c = self::compare( $a[0], $b[0], $type );
            if ( $desc )
            {
                $c = -$c;
            }
            return $c !== 0 ? $c : $a[1] - $b[1];
        } );
        return array_map( function ( $entry ) { return $entry[2]; }, $keyed );
    }

    /**
     * Two values of one type compared: <0, 0 or >0.
     */
    public static function compare( $a, $b, $type )
    {
        switch ( $type )
        {
            case 'number':
                return ( (float)$a <=> (float)$b );
            case 'date':
                return ( self::time( $a ) <=> self::time( $b ) );
            case 'version':
                $va = self::version( $a );
                $vb = self::version( $b );
                // a release before a branch (dev-master, 2.x-dev): a branch is not a version to compare
                if ( $va === null || $vb === null )
                {
                    return $va === $vb ? strnatcasecmp( (string)$a, (string)$b ) : ( $va === null ? 1 : -1 );
                }
                return version_compare( $va, $vb );
            default:
                return strnatcasecmp( trim( (string)$a ), trim( (string)$b ) );
        }
    }

    /**
     * A version string for version_compare (v1.2.3 -> 1.2.3, 6.0.15.1 stays), null for a branch.
     */
    public static function version( $value )
    {
        $value = trim( (string)$value );
        if ( preg_match( '/^v?(\d+(?:\.\d+)*)(?:[-.+]?((?:alpha|beta|rc|a|b|p|pl|patch)\.?\d*))?/i', $value, $m ) !== 1
             || stripos( $value, 'dev' ) !== false )
        {
            return null;
        }
        return $m[1] . ( isset( $m[2] ) && $m[2] !== '' ? '-' . $m[2] : '' );
    }

    /**
     * A date as a Unix time: an integer is one already, a string is read by strtotime.
     */
    public static function time( $value )
    {
        if ( is_int( $value ) || is_float( $value ) || ( is_string( $value ) && ctype_digit( $value ) ) )
        {
            return (int)$value;
        }
        $time = strtotime( (string)$value );
        return $time === false ? 0 : $time;
    }

    /**
     * The view parameters of a sort, for a link: /(sort)/<column>/(order)/<order>.
     */
    public static function param( $sort, $order )
    {
        return '/(sort)/' . rawurlencode( (string)$sort ) . '/(order)/' . ( $order === 'desc' ? 'desc' : 'asc' );
    }

    protected static function value( $row, array $fields )
    {
        foreach ( $fields as $field )
        {
            $value = $row;
            foreach ( explode( '.', $field ) as $part )
            {
                $value = is_array( $value ) && isset( $value[$part] ) ? $value[$part] : null;
            }
            if ( is_array( $value ) )
            {
                $value = implode( ', ', array_map( 'strval', $value ) );
            }
            if ( is_bool( $value ) )
            {
                $value = $value ? 1 : 0;
            }
            if ( $value !== null && $value !== '' )
            {
                return $value;
            }
        }
        return null;
    }
}
