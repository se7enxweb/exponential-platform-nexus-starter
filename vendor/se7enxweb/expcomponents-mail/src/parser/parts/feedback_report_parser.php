<?php
/**
 * File containing the ezcMailFeedbackReportParser class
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
 * Parses mail parts of type "feedback-report".
 *
 * @package Mail
 * @version //autogen//
 * @access private
 */
class ezcMailFeedbackReportParser extends ezcMailPartParser
{
    /**
     * Holds the headers of the part.
     *
     * @var ezcMailHeadersHolder
     */
    private $headers;

    /**
     * Holds the name of the field that is open for folding, or null.
     *
     * @var string
     */
    private $lastParsedHeader = null;

    /**
     * Holds the values of all fields seen so far, by field name.
     *
     * @var array(string=>array(string))
     */
    private $collected = array();

    /**
     * This mail part will be returned by the method finish().
     *
     * @var ezcMailFeedbackReport
     */
    private $part = null;

    /**
     * Holds the size of the mail part.
     *
     * @var int
     */
    private $size = 0;

    /**
     * Constructs a new ezcMailFeedbackReportParser with additional headers $headers.
     *
     * @param ezcMailHeadersHolder $headers
     */
    public function __construct( ezcMailHeadersHolder $headers )
    {
        $this->headers = $headers;
        $this->part = new ezcMailFeedbackReport();
    }

    /**
     * Parses each line of the mail part.
     *
     * @param string $line
     */
    public function parseBody( $line )
    {
        $this->size += strlen( $line );
        $line = rtrim( $line, "\r\n" );

        if ( trim( $line ) === '' )
        {
            return;
        }

        if ( preg_match( '/^([!-9;-~]+):[ \t]*(.*)$/', $line, $matches ) === 1 )
        {
            $this->lastParsedHeader = $matches[1];
            $this->collected[$matches[1]][] = trim( $matches[2] );
            return;
        }

        if ( $this->lastParsedHeader === null )
        {
            return;
        }

        // Unfold a continuation line, unless the field would grow beyond the maximum header length.
        $name = $this->lastParsedHeader;
        $last = count( $this->collected[$name] ) - 1;
        $continuation = trim( $line );
        if ( strlen( $this->collected[$name][$last] ) + 1 + strlen( $continuation ) > ezcMailPartParser::$maxHeaderLength )
        {
            return;
        }
        $this->collected[$name][$last] .= ' ' . $continuation;
    }

    /**
     * Returns the ezcMailFeedbackReport part corresponding to the parsed message.
     *
     * @return ezcMailFeedbackReport
     */
    public function finish()
    {
        foreach ( $this->collected as $name => $values )
        {
            $this->part->fields[$name] = count( $values ) === 1 ? $values[0] : $values;
        }
        $this->collected = array();
        $this->part->size = $this->size;
        $this->part->setHeaders( $this->headers->getCaseSensitiveArray() );
        ezcMailPartParser::parsePartHeaders( $this->headers, $this->part );
        return $this->part;
    }
}
?>
