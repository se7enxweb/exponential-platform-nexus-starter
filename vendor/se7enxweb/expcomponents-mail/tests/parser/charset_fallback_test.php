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
class ezcMailCharsetFallbackSet implements ezcMailParserSet
{
    private $lines;

    public function __construct( $file )
    {
        $lines = file( dirname( __FILE__ ) . '/data/' . $file );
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
class ezcMailCharsetFallbackTest extends ezcTestCase
{
    private $collected = array();

    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( "ezcMailCharsetFallbackTest" );
    }

    protected function tearDown(): void
    {
        restore_error_handler();
        ezcMailCharsetConverter::setConvertMethod( array( 'ezcMailCharsetConverter', 'convertToUTF8Iconv' ) );
    }

    private function parseBody( $fixture )
    {
        $this->collected = array();
        $collected = &$this->collected;
        set_error_handler( function ( $no, $str ) use ( &$collected ) {
            if ( !( error_reporting() & $no ) )
            {
                // Suppressed with the @ operator.
                return true;
            }
            $collected[] = $str;
            return true;
        }, E_DEPRECATED | E_USER_DEPRECATED | E_NOTICE | E_WARNING );
        $parser = new ezcMailParser();
        $mail = $parser->parseMail( new ezcMailCharsetFallbackSet( $fixture ) );
        restore_error_handler();

        $this->assertEquals( 1, count( $mail ) );
        $this->assertInstanceOf( 'ezcMailText', $mail[0]->body );
        return $mail[0]->body;
    }

    public function testUnknownCharsetWithUtf8Bytes()
    {
        $body = $this->parseBody( 'various/unknown-charset-utf8' );
        $this->assertEquals( array(), $this->collected );
        $this->assertEquals( "Grüße", $body->text );
    }

    public function testUnknownCharsetWith8BitBytes()
    {
        $body = $this->parseBody( 'various/unknown-charset-8bit' );
        $this->assertEquals( array(), $this->collected );
        $this->assertStringContainsString( 'ä', $body->text );
    }

    public function testKnownCharsetIsUnchanged()
    {
        $body = $this->parseBody( 'kmail/mail_with_iso-8859-1_encoding.mail' );
        $this->assertEquals( array(), $this->collected );
        $this->assertEquals( "This is the body: æøå\n", $body->text );
    }

    public function testConverterReturningFalseYieldsEmptyString()
    {
        ezcMailCharsetConverter::setConvertMethod( function ( $text, $charset ) {
            return false;
        } );
        $body = $this->parseBody( 'kmail/mail_with_iso-8859-1_encoding.mail' );
        $this->assertTrue( is_string( $body->text ) );
        $this->assertSame( '', $body->text );
    }
}
