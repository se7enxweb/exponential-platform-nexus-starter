<?php
/**
 * File containing the ezcMailTransportOption class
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
 * Class containing the basic options for mail transports.
 *
 * @property int $timeout
 *           Specifies the time in seconds until the connection is closed if
 *           there is no activity through the connection.
 * @property bool $ssl
 *           Specifies whether to use an SSL connection or not.
 * @property array(mixed) $connectionOptions
 *           Specifies additional options for the connection, in the format
 *           of stream_context_create(): array( 'wrapper_name' =>
 *           array( 'option_name' => 'value' ) ), for example
 *           array( 'ssl' => array( 'cafile' => '/path/ca.pem', 'peer_name' => 'mail.example.com' ) ).
 *           Default is an empty array (no context).
 * @property bool $startTls
 *           Specifies whether to upgrade a plain connection to TLS with the
 *           STARTTLS (IMAP) or STLS (POP3) command before authenticating.
 *           Default is false. Cannot be combined with $ssl (implicit TLS):
 *           setting both to true throws an ezcBaseValueException.
 *
 * @package Mail
 * @version //autogen//
 */
class ezcMailTransportOptions extends ezcBaseOptions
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
        $this->timeout = 5; // default value for timeout is 5 seconds
        $this->ssl = false; // default value for ssl is false
        $this->connectionOptions = array(); // default is no stream context options
        $this->startTls = false; // default is no STARTTLS/STLS upgrade

        parent::__construct( $options );
    }

    /**
     * Sets the option $name to $value.
     *
     * @throws ezcBasePropertyNotFoundException
     *         if the property $name is not defined
     * @throws ezcBaseValueException
     *         if $value is not correct for the property $name
     * @param string $name
     * @param mixed $value
     * @ignore
     */
    public function __set( $name, $value )
    {
        switch ( $name )
        {
            case 'timeout':
                if ( !is_numeric( $value ) || ( $value < 1 ) ) 
                {
                    throw new ezcBaseValueException( $name, $value, 'int >= 1' );
                }
                $this->properties[$name] = (int) $value;
                break;

            case 'ssl':
                if ( !is_bool( $value ) )
                {
                    throw new ezcBaseValueException( $name, $value, 'bool' );
                }
                if ( $value === true && isset( $this->properties['startTls'] ) && $this->properties['startTls'] === true )
                {
                    throw new ezcBaseValueException( $name, $value, 'false while startTls is true (implicit TLS and the STARTTLS upgrade exclude each other)' );
                }
                $this->properties[$name] = $value;
                break;

            case 'connectionOptions':
                if ( !is_array( $value ) )
                {
                    throw new ezcBaseValueException( $name, $value, 'array' );
                }
                $this->properties[$name] = $value;
                break;

            case 'startTls':
                if ( !is_bool( $value ) )
                {
                    throw new ezcBaseValueException( $name, $value, 'bool' );
                }
                if ( $value === true && isset( $this->properties['ssl'] ) && $this->properties['ssl'] === true )
                {
                    throw new ezcBaseValueException( $name, $value, 'false while ssl is true (implicit TLS and the STARTTLS upgrade exclude each other)' );
                }
                $this->properties[$name] = $value;
                break;

            default:
                throw new ezcBasePropertyNotFoundException( $name );
        }
    }
}
?>
