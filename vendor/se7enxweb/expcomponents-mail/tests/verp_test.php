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
 * Tests the VERP address helper.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailVerpTest extends ezcTestCase
{
    public function testPlainRecipient()
    {
        $this->assertSame( 'bounces+joe=example.net@example.org',
            ezcMailVerp::encodeAddress( 'bounces@example.org', 'joe@example.net' ) );
    }

    public function testRecipientWithAPlus()
    {
        $this->assertSame( 'bounces+joe+2Bnews=example.net@example.org',
            ezcMailVerp::encodeAddress( 'bounces@example.org', 'joe+news@example.net' ) );
    }

    public function testLocalPartTooLong()
    {
        try
        {
            ezcMailVerp::encodeAddress( 'bounces@example.org', str_repeat( 'a', 60 ) . '@example.net' );
            $this->fail( 'Expected ezcMailException' );
        }
        catch ( ezcMailException $e )
        {
            $this->assertStringContainsString( '64', $e->getMessage() );
        }
    }

    public function testSendItemCodeAsTag()
    {
        $code = '0123456789abcdef0123456789ABCDEF';
        $this->assertSame( "bounces+{$code}@example.org", ezcMailVerp::encodeTag( 'bounces@example.org', $code ) );
        $this->assertSame( $code, ezcMailVerp::decodeTag( "bounces+{$code}@example.org", 'bounces@example.org' ) );
    }

    public function testTagWithASpaceOrAtSignOrEmptyRaises()
    {
        foreach ( array( 'a b', 'a@b', '' ) as $tag )
        {
            try
            {
                ezcMailVerp::encodeTag( 'bounces@example.org', $tag );
                $this->fail( "Expected ezcMailException for '$tag'" );
            }
            catch ( ezcMailException $e )
            {
                $this->assertTrue( true );
            }
        }
    }

    public function testRoundTrip()
    {
        $recipients = array( 'joe@example.net', 'a=b@example.net', 'a+b@example.net',
            'a_b@example.net', 'Joe.Doe@Example.NET', 'x=y+z_@example.invalid' );
        foreach ( $recipients as $r )
        {
            $verp = ezcMailVerp::encodeAddress( 'bounces@example.org', $r );
            $this->assertSame( $r, ezcMailVerp::decodeAddress( $verp, 'bounces@example.org' ), $verp );
            $verp = ezcMailVerp::encodeAddress( 'bounces@example.org', $r, '-' );
            $this->assertSame( $r, ezcMailVerp::decodeAddress( $verp, 'bounces@example.org', '-' ), $verp );
        }
        foreach ( array( 'abc', 'a=b', 'A.b-c=1' ) as $tag )
        {
            $verp = ezcMailVerp::encodeTag( 'bounces@example.org', $tag );
            $this->assertSame( $tag, ezcMailVerp::decodeTag( $verp, 'bounces@example.org' ) );
        }
    }

    public function testForeignAddress()
    {
        $this->assertNull( ezcMailVerp::decodeAddress( 'postmaster@example.org', 'bounces@example.org' ) );
        $this->assertNull( ezcMailVerp::decodeTag( 'postmaster@example.org', 'bounces@example.org' ) );
        $this->assertNull( ezcMailVerp::decodeAddress( 'bounces+joe=example.net@example.net', 'bounces@example.org' ) );
        $this->assertNull( ezcMailVerp::decodeAddress( 'other+joe=example.net@example.org', 'bounces@example.org' ) );
    }

    public function testMalformedEncodingYieldsNull()
    {
        $this->assertNull( ezcMailVerp::decodeAddress( 'bounces+jo+e=example.net@example.org', 'bounces@example.org' ) );
        $this->assertNull( ezcMailVerp::decodeAddress( 'bounces+joe@example.org', 'bounces@example.org' ) );
        $this->assertNull( ezcMailVerp::decodeTag( 'bounces+a_b@example.org', 'bounces@example.org' ) );
    }

    public function testDecodingWithoutBase()
    {
        $this->assertSame( 'joe@example.net', ezcMailVerp::decodeAddress( 'anything+joe=example.net@example.invalid' ) );
        $this->assertSame( 'abc', ezcMailVerp::decodeTag( 'anything+abc@example.invalid' ) );
        $this->assertNull( ezcMailVerp::decodeTag( 'nodelimiter@example.invalid' ) );
    }

    public function testBaseGivenAsMailAddress()
    {
        $base = new ezcMailAddress( 'bounces@example.org', 'Bounces' );
        $verp = ezcMailVerp::encodeAddress( $base, 'joe@example.net' );
        $this->assertSame( 'bounces+joe=example.net@example.org', $verp );
        $this->assertSame( 'joe@example.net', ezcMailVerp::decodeAddress( $verp, $base ) );
    }

    public function testDelimiterMinus()
    {
        $this->assertSame( 'bounces-joe=example.net@example.org',
            ezcMailVerp::encodeAddress( 'bounces@example.org', 'joe@example.net', '-' ) );
        $this->assertNull( ezcMailVerp::decodeAddress( 'bounces-joe=example.net@example.org', 'bounces@example.org' ) );
    }

    public function testInvalidDelimiterRaises()
    {
        $this->expectException( 'ezcMailException' );
        ezcMailVerp::encodeTag( 'bounces@example.org', 'abc', '_' );
    }

    public function testRecipientWithoutOrWithSeveralAtSignsRaises()
    {
        foreach ( array( 'joe', 'a@b@example.net', 'joe@exa_mple.net' ) as $r )
        {
            try
            {
                ezcMailVerp::encodeAddress( 'bounces@example.org', $r );
                $this->fail( "Expected ezcMailException for '$r'" );
            }
            catch ( ezcMailException $e )
            {
                $this->assertTrue( true );
            }
        }
    }

    public function testBaseWithControlCharactersRaises()
    {
        foreach ( array( "a\r\nb@example.org", 'a b@example.org', 'a>@example.org' ) as $base )
        {
            try
            {
                ezcMailVerp::encodeTag( $base, 'abc' );
                $this->fail( 'Expected ezcMailException' );
            }
            catch ( ezcMailException $e )
            {
                $this->assertTrue( true );
            }
        }
    }

    public function testBaseMatchingIsCaseInsensitiveAndHexEscapesMayBeLowerCase()
    {
        $this->assertSame( 'a+b@example.net', ezcMailVerp::decodeAddress( 'BOUNCES+a+2b' . 'b=example.net@EXAMPLE.ORG', 'bounces@example.org' ) );
    }

    public function testAddressLengthLimit()
    {
        $this->expectException( 'ezcMailException' );
        ezcMailVerp::encodeTag( 'b@' . str_repeat( 'd.', 125 ) . 'org', 'abc' );
    }

    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( __CLASS__ );
    }
}
?>
