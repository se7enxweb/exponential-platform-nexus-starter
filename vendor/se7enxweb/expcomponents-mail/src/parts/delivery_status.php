<?php
/**
 * File containing the ezcMailDeliveryStatus class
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
 * Mail part used for sending delivery status message.
 *
 * Multipart/Report: RFC 3462 {@link http://tools.ietf.org/html/rfc3462}
 * Delivery Status Notifications: RFC 3464 {@link http://tools.ietf.org/html/rfc3464}
 *
 * This mail part consists of only headers. The headers are organized into section.
 * There is a per-message section ($message), and several per-recipient sections ($recipients).
 *
 * To access the headers of this part, look at the following example:
 * <code>
 * // $delivery is an object of type ezcMailDeliveryStatus
 * $reportingMta = $delivery->message["Reporting-MTA"];
 * $date = $delivery->message["Arrival-Date"];
 * // get the status received from the first recipient
 * $status1 = $delivery->recipients[0]["Status"];
 * // get the status received from the second recipient
 * $status2 = $delivery->recipients[1]["Status"];
 * </code>
 *
 * @property ezcMailHeadersHolder $message
 *           Holds the per-message headers of the delivery-status message.
 * @property ArrayObject(ezcMailHeadersHolder) $recipients
 *           Holds the recipients of the delivery-status message.
 *
 * @package Mail
 * @version //autogen//
 */
class ezcMailDeliveryStatus extends ezcMailPart
{
    /**
     * Constructs a new DeliveryStatus part.
     */
    public function __construct()
    {
        $this->message = new ezcMailHeadersHolder();
        $this->recipients = new ArrayObject();
        parent::__construct();
    }

    /**
     * Sets the property $name to $value.
     *
     * @throws ezcBasePropertyNotFoundException
     *         if the property does not exist
     * @param string $name
     * @param mixed $value
     * @ignore
     */
    public function __set( $name, $value )
    {
        switch ( $name )
        {
            case 'message':
            case 'recipients':
                $this->properties[$name] = $value;
                break;

            default:
                return parent::__set( $name, $value );
                break;
        }
    }

    /**
     * Returns the property $name.
     *
     * @throws ezcBasePropertyNotFoundException
     *         if the property does not exist
     * @param string $name
     * @return mixed
     * @ignore
     */
    public function __get( $name )
    {
        switch ( $name )
        {
            case 'message':
            case 'recipients':
                return $this->properties[$name];
                break;

            default:
                return parent::__get( $name );
                break;
        }
    }

    /**
     * Returns true if the property $name is set, otherwise false.
     *
     * @param string $name
     * @return bool
     * @ignore
     */
    public function __isset( $name )
    {
        switch ( $name )
        {
            case 'message':
            case 'recipients':
                return isset( $this->properties[$name] );

            default:
                return parent::__isset( $name );
        }
    }

    /**
     * Returns the headers set for this part as a RFC822 compliant string.
     *
     * This method does not add the required two lines of space
     * to separate the headers from the body of the part.
     *
     * @see setHeader()
     * @return string
     */
    public function generateHeaders()
    {
        if ( $this->getHeader( "Content-Type" ) === '' )
        {
            $this->setHeader( "Content-Type", "message/delivery-status" );
        }
        return parent::generateHeaders();
    }

    /**
     * Returns the generated text body of this part as a string.
     *
     * @return string
     */
    public function generateBody()
    {
        $result = $this->addHeadersSection( $this->message ) . ezcMailTools::lineBreak();
        for ( $i = 0; $i < count( $this->recipients ); $i++ )
        {
            $result .= $this->addHeadersSection( $this->recipients[$i] ) . ezcMailTools::lineBreak();
        }
        return $result;
    }

    /**
     * Returns the generated text for a section of the delivery-status part.
     *
     * @param ezcMailHeadersHolder $headers
     * @return string
     */
    private function addHeadersSection( ezcMailHeadersHolder $headers )
    {
        $result = "";
        foreach ( $headers->getCaseSensitiveArray() as $header => $value )
        {
            $result .= $header . ": " . $value . ezcMailTools::lineBreak();
        }
        return $result;
    }

    /**
     * Adds a new recipient to this delivery-status message and returns the index
     * of the last added recipient.
     *
     * @return int
     */
    public function createRecipient()
    {
        $result = count( $this->recipients );
        $this->recipients[$result] = new ezcMailHeadersHolder();
        return $result;
    }

    /**
     * Splits a recipient field value of the form "type; address" and decodes the address.
     *
     * The value is split at the first semicolon. Without a semicolon the type
     * is an empty string and the whole trimmed value is the address.
     * For the type "rfc822" the address is decoded as xtext (RFC 3461): a plus
     * sign followed by two upper-case hexadecimal digits stands for that byte.
     * Escapes that would produce control characters are left undecoded.
     * For the type "utf-8" the escape \x{H..H} (RFC 6533) is replaced by the
     * UTF-8 character with that code point. For all other types the trimmed
     * value after the prefix is returned unchanged.
     *
     * @param string $value
     * @return array(string=>string) with the keys 'type' (lower case) and 'address'
     */
    public static function decodeRecipient( $value )
    {
        $value = trim( (string) $value );
        $pos = strpos( $value, ';' );
        if ( $pos === false )
        {
            return array( 'type' => '', 'address' => $value );
        }
        $type = strtolower( trim( substr( $value, 0, $pos ) ) );
        $address = trim( substr( $value, $pos + 1 ) );
        if ( $type === 'rfc822' )
        {
            $address = preg_replace_callback(
                '/\+([0-9A-F]{2})/',
                function ( $m )
                {
                    $byte = hexdec( $m[1] );
                    return ( $byte < 0x20 || $byte === 0x7F ) ? $m[0] : chr( $byte );
                },
                $address
            );
        }
        elseif ( $type === 'utf-8' )
        {
            $address = preg_replace_callback(
                '/\\\\x\{([0-9A-Fa-f]{1,6})\}/',
                function ( $m )
                {
                    $code = hexdec( $m[1] );
                    if ( $code < 0x20 || $code === 0x7F || $code > 0x10FFFF || ( $code >= 0xD800 && $code <= 0xDFFF ) )
                    {
                        return $m[0];
                    }
                    if ( $code < 0x80 )
                    {
                        return chr( $code );
                    }
                    if ( $code < 0x800 )
                    {
                        return chr( 0xC0 | ( $code >> 6 ) ) . chr( 0x80 | ( $code & 0x3F ) );
                    }
                    if ( $code < 0x10000 )
                    {
                        return chr( 0xE0 | ( $code >> 12 ) ) . chr( 0x80 | ( ( $code >> 6 ) & 0x3F ) ) . chr( 0x80 | ( $code & 0x3F ) );
                    }
                    return chr( 0xF0 | ( $code >> 18 ) ) . chr( 0x80 | ( ( $code >> 12 ) & 0x3F ) )
                         . chr( 0x80 | ( ( $code >> 6 ) & 0x3F ) ) . chr( 0x80 | ( $code & 0x3F ) );
                },
                $address
            );
        }
        return array( 'type' => $type, 'address' => $address );
    }

    /**
     * Returns the value of the header $name of recipient $index, or an empty string.
     *
     * @param int $index
     * @param string $name
     * @return string
     */
    private function recipientField( $index, $name )
    {
        if ( !isset( $this->recipients[$index] ) )
        {
            return '';
        }
        $value = $this->recipients[$index][$name];
        if ( is_array( $value ) )
        {
            $value = reset( $value );
        }
        return trim( (string) $value );
    }

    /**
     * Returns the lower-case Action of recipient $index, or an empty string.
     *
     * @param int $index
     * @return string
     */
    public function getRecipientAction( $index )
    {
        return strtolower( $this->recipientField( $index, 'Action' ) );
    }

    /**
     * Returns the status code (for example "5.1.1") of recipient $index, or an empty string.
     *
     * @param int $index
     * @return string
     */
    public function getRecipientStatus( $index )
    {
        if ( preg_match( '/\d\.\d{1,3}\.\d{1,3}/', $this->recipientField( $index, 'Status' ), $m ) )
        {
            return $m[0];
        }
        return '';
    }

    /**
     * Returns the decoded address of recipient $index.
     *
     * Final-Recipient is preferred, Original-Recipient is the fallback.
     * An empty string is returned if neither is present.
     *
     * @param int $index
     * @return string
     */
    public function getRecipientAddress( $index )
    {
        foreach ( array( 'Final-Recipient', 'Original-Recipient' ) as $name )
        {
            $value = $this->recipientField( $index, $name );
            if ( $value !== '' )
            {
                $decoded = self::decodeRecipient( $value );
                return $decoded['address'];
            }
        }
        return '';
    }
}
?>
