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
 * Parser set delivering several messages given as strings.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailLimitsMessagesSet implements ezcMailParserSet
{
    private $messages;
    private $current = 0;
    private $lines;

    public function __construct( array $messages )
    {
        $this->messages = array_values( $messages );
        $this->lines = preg_split( '/(?<=\n)/', $this->messages[0], -1, PREG_SPLIT_NO_EMPTY );
    }

    public function hasData()
    {
        return count( $this->messages ) > 0;
    }

    public function getNextLine()
    {
        return count( $this->lines ) > 0 ? array_shift( $this->lines ) : null;
    }

    public function nextMail()
    {
        if ( $this->current + 1 >= count( $this->messages ) )
        {
            return false;
        }
        $this->current++;
        $this->lines = preg_split( '/(?<=\n)/', $this->messages[$this->current], -1, PREG_SPLIT_NO_EMPTY );
        return true;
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
class ezcMailParserLimitsTest extends ezcTestCase
{
    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( "ezcMailParserLimitsTest" );
    }

    protected function tearDown(): void
    {
        ezcMailPartParser::$maxPartDepth = 50;
        ezcMailPartParser::$maxPartCount = 2000;
        ezcMailPartParser::$maxHeaderLength = 65536;
    }

    private function parse( array $messages, $options = array() )
    {
        $parser = new ezcMailParser();
        foreach ( $options as $name => $value )
        {
            $parser->options->$name = $value;
        }
        return $parser->parseMail( new ezcMailLimitsMessagesSet( $messages ) );
    }

    private function nested( $levels )
    {
        $mail = "From: a@example.com\r\nSubject: nested\r\nMIME-Version: 1.0\r\n"
            . "Content-Type: multipart/mixed; boundary=\"b0\"\r\n\r\n";
        for ( $i = 0; $i < $levels; $i++ )
        {
            $mail .= "--b{$i}\r\n";
            if ( $i < $levels - 1 )
            {
                $next = $i + 1;
                $mail .= "Content-Type: multipart/mixed; boundary=\"b{$next}\"\r\n\r\n";
            }
            else
            {
                $mail .= "Content-Type: text/plain\r\n\r\ninnermost\r\n";
            }
        }
        for ( $i = $levels - 1; $i >= 0; $i-- )
        {
            $mail .= "--b{$i}--\r\n";
        }
        return $mail;
    }

    private function flat( $count )
    {
        $mail = "From: a@example.com\r\nSubject: flat\r\nMIME-Version: 1.0\r\n"
            . "Content-Type: multipart/mixed; boundary=\"bx\"\r\n\r\n";
        for ( $i = 0; $i < $count; $i++ )
        {
            $mail .= "--bx\r\nContent-Type: text/plain\r\n\r\npart {$i}\r\n";
        }
        return $mail . "--bx--\r\n";
    }

    private function tree( ezcMailPart $part )
    {
        $result = get_class( $part );
        if ( $part instanceof ezcMailMultipart )
        {
            $children = array();
            foreach ( $part->getParts() as $child )
            {
                $children[] = $this->tree( $child );
            }
            $result .= '(' . implode( ',', $children ) . ')';
        }
        else if ( $part instanceof ezcMailRfc822Digest )
        {
            $result .= '(' . $this->tree( $part->mail ) . ')';
        }
        else if ( $part instanceof ezcMail )
        {
            $result .= '[' . ( $part->body === null ? '' : $this->tree( $part->body ) ) . ']';
        }
        return $result;
    }

    private function maxDepthOfFiles( ezcMailPart $part, $depth = 0 )
    {
        if ( $part instanceof ezcMailFile )
        {
            return $depth;
        }
        $found = -1;
        if ( $part instanceof ezcMailMultipart )
        {
            foreach ( $part->getParts() as $child )
            {
                $found = max( $found, $this->maxDepthOfFiles( $child, $depth + 1 ) );
            }
        }
        return $found;
    }

    public function testDeeplyNestedMultipartFinishes()
    {
        $mail = $this->parse( array( $this->nested( 60 ) ), array( 'maxPartDepth' => 50 ) );
        $this->assertCount( 1, $mail );
        $this->assertSame( 'nested', $mail[0]->subject );
        $depth = $this->maxDepthOfFiles( $mail[0]->body );
        $this->assertGreaterThan( 0, $depth );
        $this->assertLessThanOrEqual( 51, $depth );
    }

    public function testOrdinaryMailIsUnaffected()
    {
        $file = dirname( __FILE__ ) . '/data/various/test-digest-in-digest';
        $withDefaults = $this->parse( array( file_get_contents( $file ) ) );
        $generous = $this->parse( array( file_get_contents( $file ) ),
            array( 'maxPartDepth' => 1000, 'maxPartCount' => 100000, 'maxHeaderLength' => 1000000 ) );
        $this->assertSame( $this->tree( $generous[0] ), $this->tree( $withDefaults[0] ) );
    }

    public function testTooManyParts()
    {
        $mail = $this->parse( array( $this->flat( 30 ) ), array( 'maxPartCount' => 10 ) );
        $this->assertCount( 1, $mail );
        $this->assertCount( 10, $mail[0]->body->getParts() );
    }

    public function testCounterIsPerMessage()
    {
        $mail = $this->parse( array( $this->flat( 8 ), $this->flat( 8 ) ), array( 'maxPartCount' => 10 ) );
        $this->assertCount( 2, $mail );
        $this->assertCount( 8, $mail[0]->body->getParts() );
        $this->assertCount( 8, $mail[1]->body->getParts() );
    }

    public function testEndlessFoldedHeader()
    {
        $raw = "From: a@example.com\r\nSubject: start\r\n";
        $line = " " . str_repeat( 'x', 998 ) . "\r\n";
        $raw .= str_repeat( $line, 1100 ); // about 1 MB
        $raw .= "Content-Type: text/plain\r\n\r\nthe body\r\n";
        $mail = $this->parse( array( $raw ), array( 'maxHeaderLength' => 65536 ) );
        $this->assertCount( 1, $mail );
        $this->assertLessThanOrEqual( 65536, strlen( $mail[0]->subject ) );
        $this->assertInstanceOf( 'ezcMailText', $mail[0]->body );
        $this->assertStringContainsString( 'the body', $mail[0]->body->text );
    }
}
?>
