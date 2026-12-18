<?php
/**
 * File containing the ezcMailVerp class
 *
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 *
 * @package Mail
 * @version //autogentag//
 * @license http://www.apache.org/licenses/LICENSE-2.0 Apache License, Version 2.0
 */

/**
 * Static helper for VERP (variable envelope return path) addresses.
 *
 * A VERP address carries information in the local part of a base address, for
 * example the recipient of a mail (so that a bounce can be attributed to
 * exactly one recipient) or an opaque tag such as a send item code:
 *
 * <code>
 * ezcMailVerp::encodeAddress( 'bounces@example.org', 'joe@example.net' );
 * // bounces+joe=example.net@example.org
 * ezcMailVerp::encodeTag( 'bounces@example.org', 'abc123' );
 * // bounces+abc123@example.org
 * </code>
 *
 * Encoding of a recipient: letters, digits, "." and "-" of the recipient's
 * local part stay as they are, every other byte becomes "+XX" (upper-case
 * hexadecimal). The "@" of the recipient becomes "=". Because a "=" inside the
 * recipient's local part is itself escaped ("+3D"), the last "=" always
 * separates local part and domain when decoding. The recipient's domain is not
 * escaped; a domain containing anything but letters, digits, "." and "-" is
 * rejected.
 *
 * The limits of RFC 5321 section 4.5.3.1 apply: the local part of the result
 * is at most 64 characters, the whole address at most 254 characters.
 *
 * Decoding never guesses: an address which does not match the expected form
 * yields null.
 *
 * @package Mail
 * @version //autogentag//
 */
class ezcMailVerp
{
    /**
     * Maximum length of the local part (RFC 5321 4.5.3.1.1).
     */
    const MAX_LOCAL_LENGTH = 64;

    /**
     * Maximum length of a whole address (RFC 5321 4.5.3.1.3).
     */
    const MAX_ADDRESS_LENGTH = 254;

    /**
     * Not instantiable.
     */
    private function __construct()
    {
    }

    /**
     * Returns a VERP address for $recipient built on the address $base.
     *
     * @throws ezcMailException if $recipient has no single "@", its domain has
     *         unsupported characters, the delimiter is invalid or a length
     *         limit is exceeded
     * @param string|ezcMailAddress $base
     * @param string $recipient
     * @param string $delimiter "+" or "-"
     * @return string
     */
    public static function encodeAddress( $base, $recipient, $delimiter = '+' )
    {
        self::checkDelimiter( $delimiter );
        list( $baseLocal, $baseDomain ) = self::splitBase( $base );
        $recipient = (string) $recipient;
        if ( substr_count( $recipient, '@' ) !== 1 )
        {
            throw new ezcMailException( "The recipient address must contain exactly one '@'." );
        }
        list( $local, $domain ) = explode( '@', $recipient );
        if ( $local === '' || $domain === '' || !preg_match( '/^[A-Za-z0-9.-]+$/D', $domain ) )
        {
            throw new ezcMailException( "The recipient address has an empty local part or a domain with characters other than letters, digits, '.' and '-'." );
        }
        $encoded = preg_replace_callback(
            '/[^A-Za-z0-9.-]/',
            function ( $m ) { return '+' . strtoupper( bin2hex( $m[0] ) ); },
            $local
        );
        return self::assemble( $baseLocal, $baseDomain, $delimiter, $encoded . '=' . $domain );
    }

    /**
     * Returns a VERP address carrying the opaque $tag on the address $base.
     *
     * The tag may consist of letters, digits, ".", "=" and "-".
     *
     * @throws ezcMailException if the tag is empty or has other characters,
     *         the delimiter is invalid or a length limit is exceeded
     * @param string|ezcMailAddress $base
     * @param string $tag
     * @param string $delimiter "+" or "-"
     * @return string
     */
    public static function encodeTag( $base, $tag, $delimiter = '+' )
    {
        self::checkDelimiter( $delimiter );
        list( $baseLocal, $baseDomain ) = self::splitBase( $base );
        $tag = (string) $tag;
        if ( !preg_match( '/^[A-Za-z0-9.=-]+$/D', $tag ) )
        {
            throw new ezcMailException( "The tag must be non-empty and consist of letters, digits, '.', '=' and '-' only." );
        }
        return self::assemble( $baseLocal, $baseDomain, $delimiter, $tag );
    }

    /**
     * Returns the recipient address encoded in $address, or null.
     *
     * With $base given the address must be on that base (local part and
     * domain compared case-insensitively). Without a base everything after the
     * first delimiter of the local part is taken and the domain is ignored.
     *
     * @param string $address
     * @param string|ezcMailAddress|null $base
     * @param string $delimiter "+" or "-"
     * @return string|null
     */
    public static function decodeAddress( $address, $base = null, $delimiter = '+' )
    {
        $payload = self::payload( $address, $base, $delimiter );
        if ( $payload === null )
        {
            return null;
        }
        $pos = strrpos( $payload, '=' );
        if ( $pos === false )
        {
            return null;
        }
        $encoded = substr( $payload, 0, $pos );
        $domain = substr( $payload, $pos + 1 );
        if ( $encoded === '' || !preg_match( '/^(?:[A-Za-z0-9.-]|\+[0-9A-Fa-f]{2})+$/D', $encoded )
            || !preg_match( '/^[A-Za-z0-9.-]+$/D', $domain ) )
        {
            return null;
        }
        $local = preg_replace_callback(
            '/\+([0-9A-Fa-f]{2})/',
            function ( $m ) { return hex2bin( $m[1] ); },
            $encoded
        );
        return $local . '@' . $domain;
    }

    /**
     * Returns the tag encoded in $address, or null.
     *
     * Base and delimiter are handled as in {@link decodeAddress()}.
     *
     * @param string $address
     * @param string|ezcMailAddress|null $base
     * @param string $delimiter "+" or "-"
     * @return string|null
     */
    public static function decodeTag( $address, $base = null, $delimiter = '+' )
    {
        $payload = self::payload( $address, $base, $delimiter );
        if ( $payload === null || !preg_match( '/^[A-Za-z0-9.=-]+$/D', $payload ) )
        {
            return null;
        }
        return $payload;
    }

    /**
     * Returns the part of the local part after the base and delimiter, or null.
     */
    private static function payload( $address, $base, $delimiter )
    {
        self::checkDelimiter( $delimiter );
        $address = (string) $address;
        $at = strrpos( $address, '@' );
        if ( $at === false || $at === 0 || $at === strlen( $address ) - 1 )
        {
            return null;
        }
        $local = substr( $address, 0, $at );
        $domain = substr( $address, $at + 1 );
        if ( $base === null )
        {
            $pos = strpos( $local, $delimiter );
            if ( $pos === false || $pos === 0 )
            {
                return null;
            }
            $payload = substr( $local, $pos + 1 );
        }
        else
        {
            list( $baseLocal, $baseDomain ) = self::splitBase( $base );
            if ( strcasecmp( $domain, $baseDomain ) !== 0 )
            {
                return null;
            }
            $prefix = $baseLocal . $delimiter;
            if ( strncasecmp( $local, $prefix, strlen( $prefix ) ) !== 0 )
            {
                return null;
            }
            $payload = substr( $local, strlen( $prefix ) );
        }
        return $payload === '' ? null : $payload;
    }

    /**
     * Joins the parts and checks the length limits.
     */
    private static function assemble( $baseLocal, $baseDomain, $delimiter, $payload )
    {
        $local = $baseLocal . $delimiter . $payload;
        if ( strlen( $local ) > self::MAX_LOCAL_LENGTH )
        {
            throw new ezcMailException( 'The local part of the VERP address exceeds the limit of ' . self::MAX_LOCAL_LENGTH . ' characters.' );
        }
        $address = $local . '@' . $baseDomain;
        if ( strlen( $address ) > self::MAX_ADDRESS_LENGTH )
        {
            throw new ezcMailException( 'The VERP address exceeds the limit of ' . self::MAX_ADDRESS_LENGTH . ' characters.' );
        }
        return $address;
    }

    /**
     * Returns array( local part, domain ) of the base address.
     */
    private static function splitBase( $base )
    {
        if ( $base instanceof ezcMailAddress )
        {
            $base = $base->email;
        }
        $base = (string) $base;
        if ( substr_count( $base, '@' ) !== 1 )
        {
            throw new ezcMailException( "The base address must contain exactly one '@'." );
        }
        list( $local, $domain ) = explode( '@', $base );
        if ( $local === '' || $domain === '' )
        {
            throw new ezcMailException( 'The base address has an empty local part or domain.' );
        }
        if ( preg_match( '/[\x00-\x20\x7F<>,;:"\\()\[\]]/', $base ) )
        {
            throw new ezcMailException( 'The base address contains whitespace, control or special characters.' );
        }
        return array( $local, $domain );
    }

    private static function checkDelimiter( $delimiter )
    {
        if ( $delimiter !== '+' && $delimiter !== '-' )
        {
            throw new ezcMailException( "The delimiter must be '+' or '-'." );
        }
    }
}
?>
