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
class ezcMailFeedbackReportSet implements ezcMailParserSet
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
class ezcMailFeedbackReportTest extends ezcTestCase
{
    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( "ezcMailFeedbackReportTest" );
    }

    private function parseReport( $fixture )
    {
        $parser = new ezcMailParser();
        $mail = $parser->parseMail( new ezcMailFeedbackReportSet( $fixture ) );
        $parts = $mail[0]->fetchParts( null, true );
        $this->assertEquals( 3, count( $parts ) );
        $this->assertEquals( 'ezcMailFeedbackReport', get_class( $parts[1] ) );
        return $parts[1];
    }

    public function testAbuseReport()
    {
        $report = $this->parseReport( 'various/arf-abuse-two-recipients' );
        $this->assertSame( 'abuse', $report->getFeedbackType() );
        $this->assertSame( array( 'first@example.com', 'second@example.com' ), $report->getOriginalRecipients() );
        $this->assertSame(
            array( 'http://example.com/a', 'http://example.com/b' ),
            $report->fields['Reported-URI']
        );
        $this->assertSame( 'ExampleFBL/1.0', $report->fields['User-Agent'] );
        $this->assertSame( 'message/feedback-report', $report->getHeader( 'Content-Type' ) );
    }

    public function testReportWithoutRecipients()
    {
        $report = $this->parseReport( 'various/arf-without-recipients' );
        $this->assertSame( array(), $report->getOriginalRecipients() );
        $this->assertSame( 'abuse', $report->getFeedbackType() );
    }

    public function testGeneratedPartRoundTrips()
    {
        $report = $this->parseReport( 'various/arf-abuse-two-recipients' );
        $text = $report->generate();

        $headers = new ezcMailHeadersHolder();
        $headers['Content-Type'] = 'message/feedback-report';
        $parser = new ezcMailFeedbackReportParser( $headers );
        $body = substr( $text, strpos( $text, ezcMailTools::lineBreak() . ezcMailTools::lineBreak() ) + 4 );
        foreach ( preg_split( '/(?<=\n)/', $body, -1, PREG_SPLIT_NO_EMPTY ) as $line )
        {
            $parser->parseBody( $line );
        }
        $again = $parser->finish();

        $this->assertSame( $report->fields->getCaseSensitiveArray(), $again->fields->getCaseSensitiveArray() );
        $this->assertSame( 'abuse', $again->getFeedbackType() );
        $this->assertSame( array( 'first@example.com', 'second@example.com' ), $again->getOriginalRecipients() );
    }
}
?>
