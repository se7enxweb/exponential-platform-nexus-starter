<?php
/**
 * File containing the ezcMailDkimSigner class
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
 * Signs mail with a DKIM signature (RFC 6376): rsa-sha256, relaxed/relaxed.
 *
 * Example:
 * <code>
 * $signer = new ezcMailDkimSigner( new ezcMailDkimOptions( array(
 *     'domain' => 'example.com',
 *     'selector' => 'mail2026',
 *     'privateKeyFile' => '/etc/dkim/example.com.key',
 * ) ) );
 * $mail->dkimSigner = $signer;
 * </code>
 *
 * The private key is read once, in the constructor. Neither the key text nor
 * the passphrase appear in any exception message.
 *
 * @package Mail
 * @version //autogen//
 */
class ezcMailDkimSigner
{
    /**
     * @var ezcMailDkimOptions
     */
    private $options;

    /**
     * The private key resource (an OpenSSLAsymmetricKey object since PHP 8).
     *
     * @var mixed
     */
    private $key;

    /**
     * Constructs a signer and loads the private key.
     *
     * @throws ezcBaseExtensionNotFoundException
     *         if the openssl extension is not available
     * @throws ezcMailException
     *         if domain, selector or key file are not set, or the file is
     *         not a usable RSA private key of at least 1024 bits
     * @throws ezcBaseFileNotFoundException
     *         if the key file does not exist
     * @throws ezcBaseFilePermissionException
     *         if the key file cannot be read
     * @param ezcMailDkimOptions $options
     */
    public function __construct( ezcMailDkimOptions $options )
    {
        if ( !ezcBaseFeatures::hasExtensionSupport( 'openssl' ) )
        {
            throw new ezcBaseExtensionNotFoundException( 'openssl', null, 'DKIM signing needs the openssl extension.' );
        }

        foreach ( array( 'domain', 'selector', 'privateKeyFile' ) as $required )
        {
            if ( $options->$required === '' )
            {
                throw new ezcMailException( "The DKIM option '{$required}' is not set." );
            }
        }

        $this->options = clone $options;
        $this->key = $this->loadKey( $options->privateKeyFile, $options->passphrase );
        // The key is loaded: the passphrase is not needed again.
        $this->options->passphrase = '';
    }

    /**
     * Returns the complete DKIM-Signature header field for a message.
     *
     * $headers is the generated header block (fields separated by line
     * breaks, continuation lines allowed), $body the generated body text.
     * The result is folded with ezcMailTools::lineBreak() and has no
     * trailing line break.
     *
     * @throws ezcMailException
     *         if the header block has no From field or signing fails
     * @param string $headers
     * @param string $body
     * @return string
     */
    public function signatureHeader( $headers, $body )
    {
        $fields = self::parseFields( $headers );
        $listed = $this->listedNames();

        // Pick the occurrences, bottom-up (RFC 6376 5.4.2).
        $remaining = array();
        foreach ( $fields as $field )
        {
            $remaining[strtolower( $field[0] )][] = $field;
        }

        $names = array();
        $input = '';
        foreach ( $listed as $name )
        {
            $lower = strtolower( $name );
            while ( !empty( $remaining[$lower] ) )
            {
                $field = array_pop( $remaining[$lower] );
                $names[] = $name;
                $input .= self::relaxedHeader( $field[0], $field[1] ) . "\r\n";
            }
        }

        if ( !in_array( 'from', array_map( 'strtolower', $names ), true ) )
        {
            throw new ezcMailException( 'The mail has no From header field, DKIM signing needs it.' );
        }

        $tags = array(
            'v' => '1',
            'a' => 'rsa-sha256',
            'c' => 'relaxed/relaxed',
            'd' => $this->options->domain,
            's' => $this->options->selector,
        );
        if ( $this->options->identity !== '' )
        {
            $tags['i'] = $this->options->identity;
        }
        $now = time();
        if ( $this->options->timestamp )
        {
            $tags['t'] = (string) $now;
        }
        if ( $this->options->expiration > 0 )
        {
            $tags['x'] = (string) ( $now + $this->options->expiration );
        }
        $tags['h'] = implode( ':', $names );
        $tags['bh'] = base64_encode( hash( 'sha256', self::relaxedBody( $body ), true ) );

        // The folded field is what receivers canonicalize, so the signature is
        // computed over it with an empty b= (RFC 6376 3.7, no trailing CRLF).
        $input .= self::relaxedHeader( 'DKIM-Signature', self::fold( $tags, '' ) );

        $signature = '';
        if ( !openssl_sign( $input, $signature, $this->key, OPENSSL_ALGO_SHA256 ) )
        {
            throw new ezcMailException( 'DKIM signing failed.' );
        }

        return 'DKIM-Signature: ' . self::fold( $tags, base64_encode( $signature ) );
    }

    /**
     * Returns the configured field names: From first when missing, Bcc
     * removed, duplicates (case-insensitive) removed.
     *
     * @return array(string)
     */
    private function listedNames()
    {
        $names = array();
        $seen = array();
        $configured = $this->options->headers;
        array_unshift( $configured, 'From' );
        foreach ( $configured as $name )
        {
            $lower = strtolower( $name );
            if ( $lower === 'bcc' || isset( $seen[$lower] ) )
            {
                continue;
            }
            $seen[$lower] = true;
            $names[] = $name;
        }

        // Keep the configured spelling of From when it is listed.
        foreach ( $this->options->headers as $name )
        {
            if ( strtolower( $name ) === 'from' )
            {
                $names[0] = $name;
                break;
            }
        }

        return $names;
    }

    /**
     * Reads and checks the private key.
     *
     * @param string $file
     * @param string $passphrase
     * @return mixed
     */
    private function loadKey( $file, $passphrase )
    {
        if ( !file_exists( $file ) )
        {
            throw new ezcBaseFileNotFoundException( $file, 'DKIM private key' );
        }

        $pem = is_file( $file ) && is_readable( $file ) ? @file_get_contents( $file ) : false;
        if ( $pem === false )
        {
            throw new ezcBaseFilePermissionException( $file, ezcBaseFileException::READ, 'The DKIM private key file cannot be read.' );
        }

        $key = @openssl_pkey_get_private( $pem, $passphrase );
        unset( $pem );
        while ( openssl_error_string() !== false )
        {
            // Empty the error queue: its text is not wanted anywhere.
        }
        if ( $key === false )
        {
            throw new ezcMailException( "The DKIM key file '{$file}' is not a usable private key (wrong format or passphrase)." );
        }

        $details = openssl_pkey_get_details( $key );
        if ( $details === false || $details['type'] !== OPENSSL_KEYTYPE_RSA )
        {
            throw new ezcMailException( "The DKIM key file '{$file}' does not hold an RSA key." );
        }
        if ( $details['bits'] < 1024 )
        {
            throw new ezcMailException( "The DKIM key in '{$file}' has {$details['bits']} bits, at least 1024 are required." );
        }

        return $key;
    }

    /**
     * Splits a header block into fields: array( name, value ) with the
     * folding kept inside the value (CRLF).
     *
     * @param string $headers
     * @return array(array(string))
     */
    private static function parseFields( $headers )
    {
        $fields = array();
        foreach ( explode( "\r\n", self::normalizeLineEnds( $headers ) ) as $line )
        {
            if ( $line === '' )
            {
                continue;
            }
            if ( ( $line[0] === ' ' || $line[0] === "\t" ) && count( $fields ) > 0 )
            {
                $fields[count( $fields ) - 1][1] .= "\r\n" . $line;
                continue;
            }
            $pos = strpos( $line, ':' );
            if ( $pos === false )
            {
                continue;
            }
            $fields[] = array( rtrim( substr( $line, 0, $pos ), " \t" ), substr( $line, $pos + 1 ) );
        }

        return $fields;
    }

    /**
     * Turns bare CR and bare LF into CRLF.
     *
     * @param string $text
     * @return string
     */
    private static function normalizeLineEnds( $text )
    {
        return preg_replace( '/\r\n|\r|\n/', "\r\n", $text );
    }

    /**
     * Relaxed header canonicalization (RFC 6376 3.4.2), without trailing CRLF.
     *
     * @param string $name
     * @param string $value
     * @return string
     */
    private static function relaxedHeader( $name, $value )
    {
        $value = preg_replace( '/\r\n(?=[ \t])/', '', self::normalizeLineEnds( $value ) );
        $value = trim( preg_replace( '/[ \t]+/', ' ', $value ), ' ' );
        return strtolower( $name ) . ':' . $value;
    }

    /**
     * Relaxed body canonicalization (RFC 6376 3.4.4).
     *
     * @param string $body
     * @return string
     */
    private static function relaxedBody( $body )
    {
        $lines = explode( "\r\n", self::normalizeLineEnds( $body ) );
        foreach ( $lines as $i => $line )
        {
            $lines[$i] = rtrim( preg_replace( '/[ \t]+/', ' ', $line ), ' ' );
        }
        $text = rtrim( implode( "\r\n", $lines ), "\r\n" );

        return $text === '' ? '' : $text . "\r\n";
    }

    /**
     * Returns the value of the DKIM-Signature field, folded at tag
     * boundaries (the h= list at its colons, the b= value in pieces), each
     * continuation line starting with a space. Lines stay under 76 characters.
     *
     * @param array(string=>string) $tags
     * @param string $signature Value of the b= tag.
     * @return string
     */
    private static function fold( array $tags, $signature )
    {
        // Atoms: array( text, attached ). Attached atoms follow the previous
        // one without a space unless the line is broken in front of them.
        $atoms = array();
        foreach ( $tags as $tag => $value )
        {
            if ( $tag === 'h' )
            {
                $names = explode( ':', $value );
                $last = count( $names ) - 1;
                foreach ( $names as $i => $name )
                {
                    $atoms[] = array( ( $i === 0 ? 'h=' : '' ) . $name . ( $i < $last ? ':' : ';' ), $i > 0 );
                }
                continue;
            }
            $atoms[] = array( $tag . '=' . $value . ';', false );
        }
        $pieces = str_split( $signature, 60 );
        $atoms[] = array( 'b=' . array_shift( $pieces ), false );
        foreach ( $pieces as $piece )
        {
            $atoms[] = array( $piece, false );
        }

        $break = ezcMailTools::lineBreak();
        $out = '';
        $length = 16; // "DKIM-Signature: "
        foreach ( $atoms as $i => $atom )
        {
            list( $text, $attached ) = $atom;
            $join = ( $i === 0 || $attached ) ? '' : ' ';
            if ( $i > 0 && $length + strlen( $join . $text ) > 76 )
            {
                $out .= $break . ' ' . $text;
                $length = 1 + strlen( $text );
            }
            else
            {
                $out .= $join . $text;
                $length += strlen( $join . $text );
            }
        }

        return $out;
    }
}
