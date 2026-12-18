<?php
/**
 * File containing the ezcMailFeedbackReport class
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
 * Mail part holding an ARF feedback report (RFC 5965, message/feedback-report).
 *
 * The part consists of one section of header-like fields. A field that occurs
 * more than once (for example Original-Rcpt-To or Reported-URI) holds an array
 * of strings, a single field holds a string.
 *
 * @property ezcMailHeadersHolder $fields
 *           Holds the fields of the feedback report.
 *
 * @package Mail
 * @version //autogen//
 */
class ezcMailFeedbackReport extends ezcMailPart
{
    /**
     * Constructs a new FeedbackReport part.
     */
    public function __construct()
    {
        $this->fields = new ezcMailHeadersHolder();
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
            case 'fields':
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
            case 'fields':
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
            case 'fields':
                return isset( $this->properties[$name] );

            default:
                return parent::__isset( $name );
        }
    }

    /**
     * Returns the headers set for this part as a RFC822 compliant string.
     *
     * The Content-Type is set to message/feedback-report only if none is set yet.
     *
     * @return string
     */
    public function generateHeaders()
    {
        if ( $this->getHeader( "Content-Type" ) === '' )
        {
            $this->setHeader( "Content-Type", "message/feedback-report" );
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
        $result = "";
        foreach ( $this->fields->getCaseSensitiveArray() as $name => $value )
        {
            foreach ( (array) $value as $single )
            {
                $result .= $name . ": " . $single . ezcMailTools::lineBreak();
            }
        }
        return $result . ezcMailTools::lineBreak();
    }

    /**
     * Returns the lower-case Feedback-Type, or an empty string if absent.
     *
     * @return string
     */
    public function getFeedbackType()
    {
        if ( !isset( $this->fields['Feedback-Type'] ) )
        {
            return '';
        }
        $value = $this->fields['Feedback-Type'];
        if ( is_array( $value ) )
        {
            $value = reset( $value );
        }
        return strtolower( trim( (string) $value ) );
    }

    /**
     * Returns the Original-Rcpt-To addresses in order of appearance.
     *
     * @return array(string)
     */
    public function getOriginalRecipients()
    {
        $result = array();
        if ( !isset( $this->fields['Original-Rcpt-To'] ) )
        {
            return $result;
        }
        foreach ( (array) $this->fields['Original-Rcpt-To'] as $value )
        {
            $decoded = ezcMailDeliveryStatus::decodeRecipient( $value );
            $result[] = $decoded['address'];
        }
        return $result;
    }
}
?>
