<?php
/**
 * File containing the ezcMailDeliveryStatusParser class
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
 * Parses mail parts of type "delivery-status".
 *
 * @package Mail
 * @version //autogen//
 * @access private
 */
class ezcMailDeliveryStatusParser extends ezcMailPartParser
{
    /**
     * Holds the headers
     *
     * @var ezcMailHeadersHolder
     */
    private $headers;

    /**
     * Holds the name of the field that is currently open for folding, or null.
     *
     * @var string
     */
    private $lastParsedHeader = null;

    /**
     * Holds the value of the open field.
     *
     * @var string
     */
    private $headerValue = '';

    /**
     * Holds the headers holder of the current section, or null if the section
     * has no field yet.
     *
     * @var ezcMailHeadersHolder
     */
    private $holder = null;

    /**
     * This mail part will be returned by the method finish().
     *
     * @var ezcMailDeliveryStatus
     */
    private $part = null;

    /**
     * The current section of the parsing of delivery-status headers.
     *
     * 0      = the per-message section
     * 1, ... = the per-recipient section
     *
     * @var int
     */
    private $section;

    /**
     * Holds the size of the mail part.
     *
     * @var int
     */
    private $size;

    /**
     * Constructs a new ezcMailDeliveryStatusParser with additional headers $headers.
     *
     * @param ezcMailHeadersHolder $headers
     */
    public function __construct( ezcMailHeadersHolder $headers )
    {
        $this->headers = $headers;
        $this->section = 0;
        $this->part = new ezcMailDeliveryStatus();
        $this->size = 0;
    }

    /**
     * Parses each line of the mail part.
     *
     * @param string $line
     */
    public function parseBody( $line )
    {
        $this->parseHeader( $line, $this->headers );
        $this->size += strlen( $line );
    }

    /**
     * Parses the header given by $line.
     *
     * A blank line closes the current section, but only if the section has at
     * least one field. A line that does not start a field is a continuation of
     * the open field, or is ignored if no field is open.
     *
     * @param string $line
     * @param ezcMailHeadersHolder $headers
     */
    protected function parseHeader( $line, ezcMailHeadersHolder $headers )
    {
        $line = rtrim( $line, "\r\n" );

        if ( trim( $line ) === '' )
        {
            if ( $this->holder !== null )
            {
                $this->section++;
                $this->holder = null;
                $this->lastParsedHeader = null;
                $this->headerValue = '';
            }
            return;
        }

        if ( preg_match( '/^([!-9;-~]+):[ \t]*(.*)$/', $line, $matches ) === 1 )
        {
            if ( $this->holder === null )
            {
                if ( $this->section === 0 )
                {
                    $this->holder = $this->part->message;
                }
                else
                {
                    // Recipient holders are created when their first field arrives.
                    $this->holder = $this->part->recipients[$this->part->createRecipient()];
                }
            }
            $this->lastParsedHeader = $matches[1];
            $this->headerValue = trim( $matches[2] );
            $this->holder[$this->lastParsedHeader] = $this->headerValue;
            return;
        }

        if ( $this->lastParsedHeader === null )
        {
            return;
        }

        // Unfold a continuation line, unless the field would grow beyond the maximum header length.
        $continuation = trim( $line );
        if ( strlen( $this->headerValue ) + 1 + strlen( $continuation ) > ezcMailPartParser::$maxHeaderLength )
        {
            return;
        }
        $this->headerValue .= ' ' . $continuation;
        $this->holder[$this->lastParsedHeader] = $this->headerValue;
    }

    /**
     * Returns the ezcMailDeliveryStatus part corresponding to the parsed message.
     *
     * @return ezcMailDeliveryStatus
     */
    public function finish()
    {
        $this->part->size = $this->size;
        $this->part->setHeaders( $this->headers->getCaseSensitiveArray() );
        ezcMailPartParser::parsePartHeaders( $this->headers, $this->part );
        return $this->part;
    }
}
?>
