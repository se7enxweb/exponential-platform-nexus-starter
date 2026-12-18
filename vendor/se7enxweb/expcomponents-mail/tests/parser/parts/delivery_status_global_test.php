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
 * @version //autogentag//
 * @filesource
 * @package Mail
 * @subpackage Tests
 */

/**
 * Parser set reading one of the fixture files under tests/parser/data.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailDeliveryStatusGlobalSet implements ezcMailParserSet
{
    private $lines;

    public function __construct( $file )
    {
        $lines = file( dirname( __FILE__ ) . '/../data/' . $file );
        if ( $lines === false )
        {
            throw new Exception( "Could not open file '{$file}' for testing." );
        }
        $this->lines = $lines;
    }

    public function hasData()
    {
        return count( $this->lines ) > 0;
    }

    public function getNextLine()
    {
        return array_shift( $this->lines );
    }

    public function nextMail()
    {
        return false;
    }

    public function isFinished()
    {
        return count( $this->lines ) === 0;
    }
}

/**
 * @package Mail
 * @subpackage Tests
 */
class ezcMailDeliveryStatusGlobalTest extends ezcTestCase
{
    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( "ezcMailDeliveryStatusGlobalTest" );
    }

    private function parts( $fixture )
    {
        $parser = new ezcMailParser();
        $mail = $parser->parseMail( new ezcMailDeliveryStatusGlobalSet( $fixture ) );
        return $mail[0]->fetchParts( null, true );
    }

    public function testGlobalDeliveryStatus()
    {
        $parts = $this->parts( 'various/dsn-global-delivery-status' );
        $this->assertSame( 'ezcMailDeliveryStatus', get_class( $parts[1] ) );
        $status = $parts[1];
        $this->assertSame( 'dns; mx.example.org', $status->message['Reporting-MTA'] );
        $this->assertSame( 1, count( $status->recipients ) );
        $this->assertSame( 'utf-8; jürgen@example.com', $status->recipients[0]['Final-Recipient'] );
        $this->assertSame( 'failed', $status->recipients[0]['Action'] );
        $this->assertSame(
            'smtp; 550 5.1.1 Postfach für jürgen nicht gefunden',
            $status->recipients[0]['Diagnostic-Code']
        );
    }

    public function testGlobalOriginalMessage()
    {
        $parser = new ezcMailParser();
        $mail = $parser->parseMail( new ezcMailDeliveryStatusGlobalSet( 'various/dsn-global-delivery-status' ) );
        $original = $mail[0]->body->getOriginalPart();
        $this->assertSame( 'ezcMailRfc822Digest', get_class( $original ) );
        $this->assertSame( 'Grüße aus Köln', $original->mail->subject );
    }

    public function testGlobalHeadersIsText()
    {
        $parts = $this->parts( 'various/dsn-global-headers' );
        $this->assertSame( 'ezcMailText', get_class( $parts[2] ) );
        $this->assertSame( 'global-headers', $parts[2]->subType );
    }

    public function testContentTypeKept()
    {
        $parts = $this->parts( 'various/dsn-global-delivery-status' );
        $this->assertStringContainsString( 'message/global-delivery-status', $parts[1]->generateHeaders() );

        $built = new ezcMailDeliveryStatus();
        $this->assertStringContainsString( 'message/delivery-status', $built->generateHeaders() );
        $this->assertStringNotContainsString( 'global', $built->generateHeaders() );
    }
}
?>
