<?php
/**
 * File containing the ezcMailDkimOptions class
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
 * Class containing the options for DKIM signing (RFC 6376).
 *
 * Example:
 * <code>
 * $options = new ezcMailDkimOptions( array(
 *     'domain' => 'example.com',
 *     'selector' => 'mail2026',
 *     'privateKeyFile' => '/etc/dkim/example.com.key',
 * ) );
 * </code>
 *
 * @property string $domain
 *           Signing domain (d= tag). Required by the signer, empty by default.
 * @property string $selector
 *           Selector (s= tag). Required by the signer, empty by default.
 * @property string $privateKeyFile
 *           Path of the PEM file with the RSA private key. Required by the signer.
 * @property string $passphrase
 *           Passphrase of an encrypted key. Default is '' (unencrypted key).
 * @property array(string) $headers
 *           Names of the header fields to sign. Fields the mail does not
 *           carry are not listed. The signer always signs From and never
 *           signs Bcc, whatever this list says.
 * @property string $identity
 *           Signing identity (i= tag). Default is '' (no i= tag). Must end in
 *           "@domain" or "@sub.domain".
 * @property bool $timestamp
 *           Whether to add the signature time (t= tag). Default is true.
 * @property int $expiration
 *           Seconds the signature stays valid (x= tag). Default is 0 (no x= tag).
 *
 * @package Mail
 * @version //autogen//
 */
class ezcMailDkimOptions extends ezcBaseOptions
{
    /**
     * Constructs an object with the specified values.
     *
     * @throws ezcBasePropertyNotFoundException
     *         if $options contains a property not defined
     * @throws ezcBaseValueException
     *         if $options contains a property with a value not allowed
     * @param array(string=>mixed) $options
     */
    public function __construct( array $options = array() )
    {
        $this->properties['domain'] = '';
        $this->properties['selector'] = '';
        $this->properties['privateKeyFile'] = '';
        $this->properties['passphrase'] = '';
        $this->properties['headers'] = array(
            'From', 'To', 'Cc', 'Subject', 'Date', 'Message-Id', 'Reply-To',
            'MIME-Version', 'Content-Type', 'Content-Transfer-Encoding',
            'List-Id', 'List-Unsubscribe', 'List-Unsubscribe-Post',
        );
        $this->properties['identity'] = '';
        $this->properties['timestamp'] = true;
        $this->properties['expiration'] = 0;

        parent::__construct( $options );
    }

    /**
     * Sets the option $propertyName to $propertyValue.
     *
     * @throws ezcBasePropertyNotFoundException
     *         if the property $propertyName is not defined
     * @throws ezcBaseValueException
     *         if $propertyValue is not correct for the property $propertyName
     * @param string $propertyName
     * @param mixed $propertyValue
     * @ignore
     */
    public function __set( $propertyName, $propertyValue )
    {
        switch ( $propertyName )
        {
            case 'domain':
                if ( !is_string( $propertyValue ) || $propertyValue === '' || preg_match( '/[\s;@]/', $propertyValue ) )
                {
                    throw new ezcBaseValueException( $propertyName, $propertyValue, 'string without whitespace, ";" or "@"' );
                }

                if ( $this->properties['identity'] !== '' && !self::identityMatches( $this->properties['identity'], $propertyValue ) )
                {
                    throw new ezcBaseValueException( $propertyName, $propertyValue, 'domain matching the identity' );
                }

                $this->properties[$propertyName] = $propertyValue;
                break;

            case 'selector':
                if ( !is_string( $propertyValue ) || $propertyValue === '' || preg_match( '/[\s;]/', $propertyValue ) )
                {
                    throw new ezcBaseValueException( $propertyName, $propertyValue, 'string without whitespace or ";"' );
                }

                $this->properties[$propertyName] = $propertyValue;
                break;

            case 'privateKeyFile':
                if ( !is_string( $propertyValue ) || $propertyValue === '' )
                {
                    throw new ezcBaseValueException( $propertyName, $propertyValue, 'non-empty string' );
                }

                $this->properties[$propertyName] = $propertyValue;
                break;

            case 'passphrase':
                if ( !is_string( $propertyValue ) )
                {
                    // The value is not part of the message: it may be a secret.
                    throw new ezcBaseValueException( $propertyName, gettype( $propertyValue ), 'string' );
                }

                $this->properties[$propertyName] = $propertyValue;
                break;

            case 'headers':
                if ( !is_array( $propertyValue ) )
                {
                    throw new ezcBaseValueException( $propertyName, $propertyValue, 'array(string)' );
                }

                foreach ( $propertyValue as $name )
                {
                    if ( !is_string( $name ) || !preg_match( '/^[\x21-\x39\x3C-\x7E]+$/', $name ) )
                    {
                        throw new ezcBaseValueException( $propertyName, $name, 'header field name' );
                    }
                }

                $this->properties[$propertyName] = array_values( $propertyValue );
                break;

            case 'identity':
                if ( !is_string( $propertyValue ) )
                {
                    throw new ezcBaseValueException( $propertyName, $propertyValue, 'string' );
                }

                if ( $propertyValue !== '' && ( preg_match( '/[\\s;\\x00-\\x1F\\x7F]/', $propertyValue ) || !self::identityMatches( $propertyValue, $this->properties['domain'] ) ) )
                {
                    throw new ezcBaseValueException( $propertyName, $propertyValue, 'identity ending in @domain or @subdomain.domain' );
                }

                $this->properties[$propertyName] = $propertyValue;
                break;

            case 'timestamp':
                if ( !is_bool( $propertyValue ) )
                {
                    throw new ezcBaseValueException( $propertyName, $propertyValue, 'bool' );
                }

                $this->properties[$propertyName] = $propertyValue;
                break;

            case 'expiration':
                if ( !is_int( $propertyValue ) || $propertyValue < 0 )
                {
                    throw new ezcBaseValueException( $propertyName, $propertyValue, 'int >= 0' );
                }

                $this->properties[$propertyName] = $propertyValue;
                break;

            default:
                throw new ezcBasePropertyNotFoundException( $propertyName );
        }
    }

    /**
     * Returns true if $identity ends in "@$domain" or "@<sub>.$domain".
     *
     * With an empty $domain every identity with a local part and a domain
     * is accepted; the check is repeated when the domain is set.
     *
     * @param string $identity
     * @param string $domain
     * @return bool
     */
    private static function identityMatches( $identity, $domain )
    {
        $at = strrpos( $identity, '@' );
        if ( $at === false )
        {
            return false;
        }

        $identityDomain = strtolower( substr( $identity, $at + 1 ) );
        if ( $identityDomain === '' || $identityDomain[0] === '.' || substr( $identityDomain, -1 ) === '.' )
        {
            return false;
        }

        if ( $domain === '' )
        {
            return true;
        }

        $domain = strtolower( $domain );
        return $identityDomain === $domain
            || substr( $identityDomain, -strlen( $domain ) - 1 ) === '.' . $domain;
    }
}
?>
