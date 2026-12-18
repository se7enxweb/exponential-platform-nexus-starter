<?php
/**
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
 * @license http://www.apache.org/licenses/LICENSE-2.0 Apache License, Version 2.0
 * @version //autogen//
 * @filesource
 * @package Mail
 * @subpackage Tests
 */

/**
 * Independent DKIM verifier for tests, written from RFC 6376 (sections
 * 3.4.2, 3.4.4, 3.5, 3.7) without calling any signer code of the package.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailDkimTestVerifier
{
    /**
     * Reason of the last failed verify() call, empty after a success.
     *
     * @var string
     */
    public $error = '';

    /**
     * Returns the base64 SHA-256 hash of the relaxed canonical body.
     *
     * @param string $body
     * @return string
     */
    public static function relaxedBodyHash( $body )
    {
        return base64_encode( hash( 'sha256', self::relaxedBody( $body ), true ) );
    }

    /**
     * Relaxed body canonicalization (RFC 6376 3.4.4).
     *
     * @param string $body
     * @return string
     */
    public static function relaxedBody( $body )
    {
        $body = self::normalizeLineEnds( $body );
        $lines = explode( "\r\n", $body );
        foreach ( $lines as $i => $line )
        {
            $line = preg_replace( '/[ \t]+/', ' ', $line );
            $lines[$i] = preg_replace( '/ $/', '', $line );
        }
        while ( count( $lines ) > 0 && end( $lines ) === '' )
        {
            array_pop( $lines );
        }
        return count( $lines ) === 0 ? '' : implode( "\r\n", $lines ) . "\r\n";
    }

    /**
     * Relaxed header canonicalization (RFC 6376 3.4.2) of one field, without
     * trailing CRLF.
     *
     * @param string $name
     * @param string $value Raw value, may contain folding.
     * @return string
     */
    public static function relaxedHeader( $name, $value )
    {
        $value = preg_replace( '/\r\n(?=[ \t])/', '', $value );
        $value = preg_replace( '/[ \t]+/', ' ', $value );
        return strtolower( rtrim( $name, " \t" ) ) . ':' . trim( $value, " \t" );
    }

    /**
     * Converts bare CR and bare LF to CRLF.
     *
     * @param string $s
     * @return string
     */
    private static function normalizeLineEnds( $s )
    {
        return preg_replace( '/\r\n|\r|\n/', "\r\n", $s );
    }

    /**
     * Creates a 2048 bit RSA key pair. The private key is written to a new
     * temporary file.
     *
     * @return array array( 'file' => path, 'public' => public key PEM )
     */
    public static function createKeyPair()
    {
        $key = openssl_pkey_new( array( 'private_key_bits' => 2048, 'private_key_type' => OPENSSL_KEYTYPE_RSA ) );
        if ( $key === false )
        {
            throw new RuntimeException( 'openssl_pkey_new() failed' );
        }
        if ( !openssl_pkey_export( $key, $pem ) )
        {
            throw new RuntimeException( 'openssl_pkey_export() failed' );
        }
        $details = openssl_pkey_get_details( $key );
        if ( $details === false )
        {
            throw new RuntimeException( 'openssl_pkey_get_details() failed' );
        }
        $file = tempnam( sys_get_temp_dir(), 'dkimkey' );
        if ( $file === false )
        {
            throw new RuntimeException( 'tempnam() failed' );
        }
        if ( file_put_contents( $file, $pem ) === false )
        {
            unlink( $file );
            throw new RuntimeException( 'writing the key file failed' );
        }
        chmod( $file, 0600 );
        return array( 'file' => $file, 'public' => $details['key'] );
    }

    /**
     * Removes the temporary private key file.
     *
     * @param string $file
     */
    public static function removeKeyFile( $file )
    {
        if ( is_string( $file ) && is_file( $file ) )
        {
            unlink( $file );
        }
    }

    /**
     * Verifies the first DKIM-Signature of a raw message.
     *
     * On failure the reason is in $error.
     *
     * @param string $rawMessage Message with a DKIM-Signature header.
     * @param string $publicKeyPem Public key PEM.
     * @return bool
     */
    public function verify( $rawMessage, $publicKeyPem )
    {
        $this->error = '';
        $raw = self::normalizeLineEnds( $rawMessage );
        $pos = strpos( $raw, "\r\n\r\n" );
        if ( $pos === false )
        {
            $head = $raw;
            $body = '';
        }
        else
        {
            $head = substr( $raw, 0, $pos );
            $body = substr( $raw, $pos + 4 );
        }

        // Split into fields, keeping folding inside the field.
        $fields = array();
        foreach ( explode( "\r\n", $head ) as $line )
        {
            if ( $line === '' )
            {
                continue;
            }
            if ( $line !== '' && ( $line[0] === ' ' || $line[0] === "\t" ) && count( $fields ) > 0 )
            {
                $fields[count( $fields ) - 1][1] .= "\r\n" . $line;
            }
            else
            {
                $p = strpos( $line, ':' );
                if ( $p === false )
                {
                    return $this->fail( 'malformed header line' );
                }
                $fields[] = array( substr( $line, 0, $p ), substr( $line, $p + 1 ) );
            }
        }

        $sigIndex = null;
        foreach ( $fields as $i => $f )
        {
            if ( strtolower( rtrim( $f[0], " \t" ) ) === 'dkim-signature' )
            {
                $sigIndex = $i;
                break;
            }
        }
        if ( $sigIndex === null )
        {
            return $this->fail( 'no DKIM-Signature header' );
        }
        $sigValue = $fields[$sigIndex][1];

        // Tags (3.2): whitespace inside the value is ignored for b= and bh=.
        $tags = array();
        foreach ( explode( ';', preg_replace( '/\r\n(?=[ \t])/', '', $sigValue ) ) as $part )
        {
            if ( trim( $part ) === '' )
            {
                continue;
            }
            $eq = strpos( $part, '=' );
            if ( $eq === false )
            {
                return $this->fail( 'malformed tag' );
            }
            $tn = trim( substr( $part, 0, $eq ) );
            if ( isset( $tags[$tn] ) )
            {
                return $this->fail( 'duplicate tag ' . $tn );
            }
            $tags[$tn] = trim( substr( $part, $eq + 1 ) );
        }
        foreach ( array( 'v', 'a', 'b', 'bh', 'd', 'h', 's' ) as $req )
        {
            if ( !isset( $tags[$req] ) )
            {
                return $this->fail( 'missing tag ' . $req );
            }
        }
        if ( $tags['v'] !== '1' )
        {
            return $this->fail( 'unsupported version' );
        }
        if ( $tags['a'] !== 'rsa-sha256' )
        {
            return $this->fail( 'unsupported algorithm ' . $tags['a'] );
        }
        $canon = isset( $tags['c'] ) ? $tags['c'] : 'simple/simple';
        if ( $canon !== 'relaxed/relaxed' )
        {
            return $this->fail( 'canonicalization is not relaxed/relaxed' );
        }

        $signed = array_map( 'strtolower', array_map( 'trim', explode( ':', $tags['h'] ) ) );
        if ( !in_array( 'from', $signed, true ) )
        {
            return $this->fail( 'From not signed' );
        }

        // Body hash, honouring l= if present.
        $canonBody = self::relaxedBody( $body );
        if ( isset( $tags['l'] ) )
        {
            $canonBody = substr( $canonBody, 0, (int) $tags['l'] );
        }
        $bh = base64_encode( hash( 'sha256', $canonBody, true ) );
        if ( $bh !== preg_replace( '/\s+/', '', $tags['bh'] ) )
        {
            return $this->fail( 'body hash mismatch' );
        }

        // Header hash input: listed fields bottom-up (5.4.2), then the
        // signature field with empty b= and no trailing CRLF (3.7).
        $remaining = array();
        foreach ( $fields as $i => $f )
        {
            if ( $i !== $sigIndex )
            {
                $remaining[strtolower( rtrim( $f[0], " \t" ) )][] = $f;
            }
        }
        $input = '';
        foreach ( explode( ':', $tags['h'] ) as $name )
        {
            $name = strtolower( trim( $name ) );
            if ( $name !== '' && !empty( $remaining[$name] ) )
            {
                $f = array_pop( $remaining[$name] );
                $input .= self::relaxedHeader( $f[0], $f[1] ) . "\r\n";
            }
        }
        $emptied = preg_replace( '/(;\s*|^\s*)b(\s*)=[^;]*/', '$1b$2=', $sigValue, 1 );
        // bh= must not be touched: the pattern needs b followed directly by "=".
        $input .= self::relaxedHeader( $fields[$sigIndex][0], $emptied );

        $sig = base64_decode( preg_replace( '/\s+/', '', $tags['b'] ), true );
        if ( $sig === false )
        {
            return $this->fail( 'b= is not base64' );
        }
        $ok = openssl_verify( $input, $sig, $publicKeyPem, OPENSSL_ALGO_SHA256 );
        if ( $ok !== 1 )
        {
            return $this->fail( 'signature mismatch' );
        }
        return true;
    }

    private function fail( $reason )
    {
        $this->error = $reason;
        return false;
    }
}
