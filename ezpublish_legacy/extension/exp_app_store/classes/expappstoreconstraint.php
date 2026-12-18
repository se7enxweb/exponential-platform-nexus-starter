<?php
/**
 * File containing the expAppStoreConstraint class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * Composer's version constraints, as far as a site's composer.json uses them: "||" alternatives, conjunctions
 * separated by "," or spaces, the operators >=, <=, >, <, =, ==, !=, the tilde (~1.2.3, ~0.0.1.9), the caret (^1.2,
 * ^0.3.1), wildcards (1.2.*, 1.x, *) and exact versions; stability flags (@dev) and "as" aliases are left out. A
 * constraint it cannot read counts as satisfied, so a package is never updated on a guess.
 *
 * staleLocked() names the packages whose locked version no longer satisfies what composer.json requires (the lock
 * fell behind the root): the App Store brings exactly those up with an install, as the owner decided.
 */
class expAppStoreConstraint
{
    /**
     * Whether $version satisfies $constraint (null: the constraint could not be read).
     */
    public static function satisfies( $version, $constraint )
    {
        $version = self::normalize( $version );
        if ( $version === null )
        {
            return null;
        }
        $constraint = trim( preg_replace( '/@[a-z]+/i', '', (string)$constraint ) );
        if ( $constraint === '' || $constraint === '*' )
        {
            return true;
        }
        $known = false;
        foreach ( preg_split( '/\s*\|\|?\s*/', $constraint ) as $alternative )
        {
            $parts = preg_split( '/\s*,\s*|\s+(?![^\s]*\s*-)/', trim( $alternative ), -1, PREG_SPLIT_NO_EMPTY );
            $all = true;
            foreach ( $parts as $part )
            {
                $result = self::single( $version, $part );
                if ( $result === null )
                {
                    return null;
                }
                $all = $all && $result;
            }
            $known = true;
            if ( $all )
            {
                return true;
            }
        }
        return $known ? false : null;
    }

    protected static function single( $version, $part )
    {
        if ( preg_match( '/^(>=|<=|>|<|==|=|!=)\s*(.+)$/', $part, $m ) )
        {
            $other = self::normalize( $m[2] );
            if ( $other === null )
            {
                return null;
            }
            $op = $m[1] === '==' ? '=' : $m[1];
            return version_compare( $version, $other, $op === '=' ? '==' : $op );
        }
        if ( $part[0] === '~' || $part[0] === '^' )
        {
            $base = self::normalize( substr( $part, 1 ) );
            if ( $base === null )
            {
                return null;
            }
            $pieces = explode( '.', $base );
            $given = count( explode( '.', ltrim( substr( $part, 1 ), 'vV' ) ) );
            $upper = $part[0] === '~' ? self::tildeUpper( $pieces, $given ) : self::caretUpper( $pieces, $given );
            return version_compare( $version, $base, '>=' ) && version_compare( $version, $upper, '<' );
        }
        if ( preg_match( '/^v?(\d+(?:\.\d+)*)\.(?:\*|x)$/i', $part, $m ) || preg_match( '/^v?(\d+(?:\.\d+)*)\.x-dev$/i', $part, $m ) )
        {
            $pieces = explode( '.', $m[1] );
            $low = implode( '.', $pieces );
            $pieces[count( $pieces ) - 1]++;
            return version_compare( $version, $low, '>=' ) && version_compare( $version, implode( '.', $pieces ), '<' );
        }
        $exact = self::normalize( $part );
        if ( $exact === null )
        {
            return null;
        }
        return version_compare( $version, $exact, '==' );
    }

    /** ~1.2.3 -> 1.3, ~1.2 -> 2, ~0.0.1.9 -> 0.0.2: the second to last given number goes up */
    protected static function tildeUpper( array $pieces, $given )
    {
        $pieces = array_slice( $pieces, 0, max( 1, $given ) );
        if ( count( $pieces ) === 1 )
        {
            return ( (int)$pieces[0] + 1 ) . '';
        }
        array_pop( $pieces );
        $pieces[count( $pieces ) - 1]++;
        return implode( '.', $pieces );
    }

    /** ^1.2.3 -> 2, ^0.3.1 -> 0.4, ^0.0.3 -> 0.0.4: the first number that is not 0 goes up */
    protected static function caretUpper( array $pieces, $given )
    {
        $pieces = array_slice( $pieces, 0, max( 1, $given ) );
        foreach ( $pieces as $i => $piece )
        {
            if ( (int)$piece !== 0 || $i === count( $pieces ) - 1 )
            {
                $upper = array_slice( $pieces, 0, $i + 1 );
                $upper[$i] = (int)$upper[$i] + 1;
                return implode( '.', $upper );
            }
        }
        return '1';
    }

    /** v1.2.3 -> 1.2.3; a branch (dev-main, 1.x-dev) -> null */
    public static function normalize( $version )
    {
        $version = trim( (string)$version );
        if ( preg_match( '/\s+as\s+/', $version ) )
        {
            $version = preg_replace( '/\s+as\s+.*$/', '', $version );
        }
        if ( !preg_match( '/^v?(\d+(?:\.\d+)*)(?:[-.]?(stable|rc|beta|alpha|b|a|p|pl|patch)\.?(\d*))?$/i', $version, $m ) )
        {
            return null;
        }
        return $m[1] . ( isset( $m[2] ) && $m[2] !== '' && strtolower( $m[2] ) !== 'stable' ? '-' . strtolower( $m[2] ) . ( isset( $m[3] ) ? $m[3] : '' ) : '' );
    }

    /**
     * The packages composer.json requires directly (require and require-dev, platform packages left out) whose locked
     * version does not satisfy the constraint: name => array( locked version, constraint ). Branch versions and
     * constraints it cannot read are left out.
     */
    public static function staleLocked( $root )
    {
        $json = json_decode( (string)@file_get_contents( $root . '/composer.json' ), true );
        $lock = json_decode( (string)@file_get_contents( $root . '/composer.lock' ), true );
        if ( !is_array( $json ) || !is_array( $lock ) )
        {
            return array();
        }
        $locked = array();
        foreach ( array( 'packages', 'packages-dev' ) as $section )
        {
            foreach ( isset( $lock[$section] ) && is_array( $lock[$section] ) ? $lock[$section] : array() as $package )
            {
                if ( isset( $package['name'], $package['version'] ) )
                {
                    $locked[strtolower( $package['name'] )] = (string)$package['version'];
                }
            }
        }
        $stale = array();
        foreach ( array( 'require', 'require-dev' ) as $section )
        {
            foreach ( isset( $json[$section] ) && is_array( $json[$section] ) ? $json[$section] : array() as $name => $constraint )
            {
                $name = strtolower( $name );
                if ( strpos( $name, '/' ) === false || !isset( $locked[$name] ) )
                {
                    continue;
                }
                if ( self::satisfies( $locked[$name], $constraint ) === false )
                {
                    $stale[$name] = array( $locked[$name], (string)$constraint );
                }
            }
        }
        ksort( $stale );
        return $stale;
    }
}
