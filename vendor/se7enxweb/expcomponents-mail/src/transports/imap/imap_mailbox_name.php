<?php
/**
 * File containing the ezcMailImapMailboxName class.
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
 * @version //autogen//
 * @license http://www.apache.org/licenses/LICENSE-2.0 Apache License, Version 2.0
 */

/**
 * ezcMailImapMailboxName converts mailbox names between UTF-8 and the
 * modified UTF-7 encoding used on the IMAP wire (RFC 3501, section 5.1.3).
 *
 * @package Mail
 * @version //autogen//
 */
class ezcMailImapMailboxName
{
    /**
     * Set to false to force the built-in UTF-16 conversion instead of mbstring.
     *
     * @var bool
     */
    public static $useMbstring = true;

    /**
     * Encodes the UTF-8 mailbox name $utf8 as modified UTF-7.
     *
     * @param string $utf8
     * @return string
     */
    public static function encode( $utf8 )
    {
        $utf8 = (string) $utf8;
        $result = '';
        $run = '';
        $length = strlen( $utf8 );
        for ( $i = 0; $i <= $length; $i++ )
        {
            $char = $i < $length ? $utf8[$i] : '';
            $byte = $i < $length ? ord( $char ) : 0;
            if ( $i < $length && ( $byte < 0x20 || $byte > 0x7e ) )
            {
                $run .= $char;
                continue;
            }
            if ( $run !== '' )
            {
                $result .= '&' . rtrim( strtr( base64_encode( self::utf8ToUtf16be( $run ) ), '/', ',' ), '=' ) . '-';
                $run = '';
            }
            $result .= $char === '&' ? '&-' : $char;
        }
        return $result;
    }

    /**
     * Decodes the modified UTF-7 mailbox name $wire to UTF-8.
     *
     * Malformed input is returned unchanged.
     *
     * @param string $wire
     * @return string
     */
    public static function decode( $wire )
    {
        $wire = (string) $wire;
        if ( strpos( $wire, '&' ) === false )
        {
            return $wire;
        }
        $result = '';
        $length = strlen( $wire );
        $i = 0;
        while ( $i < $length )
        {
            $char = $wire[$i];
            if ( $char !== '&' )
            {
                $byte = ord( $char );
                if ( $byte < 0x20 || $byte > 0x7e )
                {
                    return $wire;
                }
                $result .= $char;
                $i++;
                continue;
            }
            $end = strpos( $wire, '-', $i );
            if ( $end === false )
            {
                return $wire;
            }
            $chunk = substr( $wire, $i + 1, $end - $i - 1 );
            $i = $end + 1;
            if ( $chunk === '' )
            {
                $result .= '&';
                continue;
            }
            if ( !preg_match( '/^[A-Za-z0-9+,]+$/', $chunk ) || strlen( $chunk ) % 4 === 1 )
            {
                return $wire;
            }
            $utf16 = base64_decode( strtr( $chunk, ',', '/' ), true );
            if ( $utf16 === false || $utf16 === '' || strlen( $utf16 ) % 2 !== 0 )
            {
                return $wire;
            }
            $utf8 = self::utf16beToUtf8( $utf16 );
            if ( $utf8 === null )
            {
                return $wire;
            }
            $result .= $utf8;
        }
        return $result;
    }

    /**
     * Returns $utf8 as an IMAP quoted string holding the encoded name.
     *
     * @param string $utf8
     * @return string
     */
    public static function quote( $utf8 )
    {
        return '"' . addcslashes( self::encode( $utf8 ), '\\"' ) . '"';
    }

    /**
     * @param string $utf8
     * @return string
     */
    private static function utf8ToUtf16be( $utf8 )
    {
        if ( self::$useMbstring && function_exists( 'mb_convert_encoding' ) )
        {
            return mb_convert_encoding( $utf8, 'UTF-16BE', 'UTF-8' );
        }
        $out = '';
        $length = strlen( $utf8 );
        $i = 0;
        while ( $i < $length )
        {
            $byte = ord( $utf8[$i] );
            if ( $byte < 0x80 )
            {
                $cp = $byte;
                $n = 1;
            }
            elseif ( $byte >= 0xf0 && $i + 3 < $length )
            {
                $cp = ( ( $byte & 0x07 ) << 18 ) | ( ( ord( $utf8[$i + 1] ) & 0x3f ) << 12 )
                    | ( ( ord( $utf8[$i + 2] ) & 0x3f ) << 6 ) | ( ord( $utf8[$i + 3] ) & 0x3f );
                $n = 4;
            }
            elseif ( $byte >= 0xe0 && $i + 2 < $length )
            {
                $cp = ( ( $byte & 0x0f ) << 12 ) | ( ( ord( $utf8[$i + 1] ) & 0x3f ) << 6 ) | ( ord( $utf8[$i + 2] ) & 0x3f );
                $n = 3;
            }
            elseif ( $byte >= 0xc0 && $i + 1 < $length )
            {
                $cp = ( ( $byte & 0x1f ) << 6 ) | ( ord( $utf8[$i + 1] ) & 0x3f );
                $n = 2;
            }
            else
            {
                $cp = 0xfffd;
                $n = 1;
            }
            $i += $n;
            if ( $cp >= 0x10000 )
            {
                $cp -= 0x10000;
                $out .= pack( 'nn', 0xd800 | ( $cp >> 10 ), 0xdc00 | ( $cp & 0x3ff ) );
            }
            else
            {
                $out .= pack( 'n', $cp );
            }
        }
        return $out;
    }

    /**
     * Returns null if $utf16 is not valid UTF-16BE.
     *
     * @param string $utf16
     * @return string|null
     */
    private static function utf16beToUtf8( $utf16 )
    {
        $units = array_values( unpack( 'n*', $utf16 ) );
        $count = count( $units );
        $out = '';
        for ( $i = 0; $i < $count; $i++ )
        {
            $cp = $units[$i];
            if ( $cp >= 0xd800 && $cp <= 0xdbff )
            {
                if ( $i + 1 >= $count || $units[$i + 1] < 0xdc00 || $units[$i + 1] > 0xdfff )
                {
                    return null;
                }
                $cp = 0x10000 + ( ( $cp - 0xd800 ) << 10 ) + ( $units[++$i] - 0xdc00 );
            }
            elseif ( $cp >= 0xdc00 && $cp <= 0xdfff )
            {
                return null;
            }
            if ( $cp < 0x80 )
            {
                $out .= chr( $cp );
            }
            elseif ( $cp < 0x800 )
            {
                $out .= chr( 0xc0 | ( $cp >> 6 ) ) . chr( 0x80 | ( $cp & 0x3f ) );
            }
            elseif ( $cp < 0x10000 )
            {
                $out .= chr( 0xe0 | ( $cp >> 12 ) ) . chr( 0x80 | ( ( $cp >> 6 ) & 0x3f ) ) . chr( 0x80 | ( $cp & 0x3f ) );
            }
            else
            {
                $out .= chr( 0xf0 | ( $cp >> 18 ) ) . chr( 0x80 | ( ( $cp >> 12 ) & 0x3f ) )
                    . chr( 0x80 | ( ( $cp >> 6 ) & 0x3f ) ) . chr( 0x80 | ( $cp & 0x3f ) );
            }
        }
        return $out;
    }
}
