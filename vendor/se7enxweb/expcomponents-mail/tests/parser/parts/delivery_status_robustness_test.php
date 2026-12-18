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
class ezcMailDeliveryStatusRobustnessSet implements ezcMailParserSet
{
    private $lines;

    public function __construct( $file )
    {
        $path = dirname( __FILE__ ) . '/../data/' . $file;
        $lines = file( $path );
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
class ezcMailDeliveryStatusRobustnessTest extends ezcTestCase
{
    private $collected = array();

    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( "ezcMailDeliveryStatusRobustnessTest" );
    }

    protected function tearDown(): void
    {
        restore_error_handler();
    }

    private function parseStatus( $fixture )
    {
        $this->collected = array();
        $collected = &$this->collected;
        set_error_handler( function ( $no, $str ) use ( &$collected ) {
            $collected[] = $str;
            return true;
        }, E_DEPRECATED | E_USER_DEPRECATED | E_NOTICE | E_WARNING );
        $parser = new ezcMailParser();
        $mail = $parser->parseMail( new ezcMailDeliveryStatusRobustnessSet( $fixture ) );
        restore_error_handler();

        $parts = $mail[0]->fetchParts( null, true );
        $this->assertEquals( 3, count( $parts ) );
        $this->assertEquals( 'ezcMailDeliveryStatus', get_class( $parts[1] ) );
        return $parts[1];
    }

    public function testTwoBlankLinesBetweenRecipients()
    {
        $status = $this->parseStatus( 'various/dsn-blank-lines-and-folding' );
        $this->assertEquals( 2, count( $status->recipients ) );
        $this->assertEquals( "rfc822;first@example.com", $status->recipients[0]["Final-Recipient"] );
        $this->assertEquals( "failed", $status->recipients[0]["Action"] );
        $this->assertEquals( "5.1.1", $status->recipients[0]["Status"] );
        $this->assertEquals( "rfc822;second@example.com", $status->recipients[1]["Final-Recipient"] );
        $this->assertEquals( "delayed", $status->recipients[1]["Action"] );
        $this->assertEquals( "4.4.1", $status->recipients[1]["Status"] );
        $this->assertEquals( array(), $this->collected );
    }

    public function testFoldedDiagnosticCode()
    {
        $status = $this->parseStatus( 'various/dsn-blank-lines-and-folding' );
        $this->assertEquals(
            "smtp; 550 5.1.1 user unknown, the mailbox first@example.com does not exist",
            $status->recipients[0]["Diagnostic-Code"]
        );
    }

    public function testContinuationWithoutWhiteSpace()
    {
        $status = $this->parseStatus( 'various/dsn-blank-lines-and-folding' );
        $this->assertEquals(
            "dns; mx.example.com continued without white space and without colon",
            $status->recipients[1]["Remote-MTA"]
        );
    }

    public function testFirstLineWithoutColon()
    {
        $status = $this->parseStatus( 'various/dsn-first-line-without-colon' );
        $this->assertEquals( array(), $this->collected );
        $this->assertEquals( "dns; mx.example.org", $status->message["Reporting-MTA"] );
        $this->assertEquals( 1, count( $status->recipients ) );
        $this->assertEquals( "failed", $status->recipients[0]["Action"] );
    }

    public function testExistingReportsParseAsBefore()
    {
        $parser = new ezcMailParser();
        $mail = $parser->parseMail( new ezcMailDeliveryStatusRobustnessSet( 'various/multipart-report' ) );
        $parts = $mail[0]->fetchParts( null, true );
        $this->assertEquals( 3, count( $parts ) );
        $this->assertEquals( 'ezcMailDeliveryStatus', get_class( $parts[1] ) );
        $this->assertEquals( "dns; www.brssolutions.com", $parts[1]->message["Reporting-MTA"] );
        $this->assertEquals( "failed", $parts[1]->recipients[0]["Action"] );

        $parser = new ezcMailParser();
        $mail = $parser->parseMail( new ezcMailDeliveryStatusRobustnessSet( 'various/multipart-report-multiple-deliveries' ) );
        $parts = $mail[0]->fetchParts( null, true );
        $this->assertEquals( 3, count( $parts[1]->recipients ) );
        $this->assertEquals( "dns; cs.utk.edu", $parts[1]->message["Reporting-MTA"] );
        $this->assertEquals( "5.0.0 (permanent failure)", $parts[1]->recipients[0]["Status"] );
        $this->assertEquals( "delayed", $parts[1]->recipients[1]["Action"] );
        $this->assertEquals( "smtp; 550 user unknown", $parts[1]->recipients[2]["Diagnostic-Code"] );
        $this->assertEquals( "rfc822;arathib@vnet.ibm.com", $parts[1]->recipients[0]["Final-Recipient"] );
    }
}
