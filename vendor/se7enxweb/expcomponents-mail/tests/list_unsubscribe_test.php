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
 * Tests the List-Unsubscribe helper of ezcMail.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailListUnsubscribeTest extends ezcTestCase
{
    public function testOneClickWithHttps()
    {
        $mail = new ezcMail();
        $mail->setListUnsubscribe( array( 'https://example.org/u/abc', 'mailto:leave@example.org' ), true );
        $this->assertSame( '<https://example.org/u/abc>, <mailto:leave@example.org>', $mail->getHeader( 'List-Unsubscribe' ) );
        $this->assertSame( 'List-Unsubscribe=One-Click', $mail->getHeader( 'List-Unsubscribe-Post' ) );
    }

    public function testOneClickWithoutHttps()
    {
        $mail = new ezcMail();
        try
        {
            $mail->setListUnsubscribe( array( 'mailto:leave@example.org' ), true );
            $this->fail( 'Expected ezcMailException' );
        }
        catch ( ezcMailException $e )
        {
            $this->assertStringContainsString( 'https', $e->getMessage() );
        }
        $this->assertSame( '', $mail->getHeader( 'List-Unsubscribe' ) );
        $this->assertSame( '', $mail->getHeader( 'List-Unsubscribe-Post' ) );
    }

    public function testInjectedLineBreakSetsNothing()
    {
        foreach ( array( "https://example.org/u\n", "https://example.org/u\r\n", "https://example.org/u\r\nBcc: x@example.invalid","https://example.org/u\nBcc: x@example.invalid" ) as $bad )
        {
            foreach ( array( array( $bad ), array( 'https://example.net/ok', $bad ) ) as $uris )
            {
                $mail = new ezcMail();
                try
                {
                    $mail->setListUnsubscribe( $uris, true );
                    $this->fail( 'Expected ezcMailException' );
                }
                catch ( ezcMailException $e )
                {
                    $this->assertStringContainsString( 'example.org/u', $e->getMessage() );
                }
                $this->assertSame( '', $mail->getHeader( 'List-Unsubscribe' ) );
                $this->assertSame( '', $mail->getHeader( 'List-Unsubscribe-Post' ) );
            }
        }
    }

    public function testInvalidUris()
    {
        foreach ( array( 'ftp://example.org/x', 'https://example.org/a b', 'https://example.org/<x>', 'https://example.org/a,b', 'example.org', "https://example.org/\x01" ) as $bad )
        {
            $mail = new ezcMail();
            try
            {
                $mail->setListUnsubscribe( array( $bad ) );
                $this->fail( 'Expected ezcMailException for ' . $bad );
            }
            catch ( ezcMailException $e )
            {
                $this->assertSame( '', $mail->getHeader( 'List-Unsubscribe' ) );
            }
        }
    }

    public function testEmptyList()
    {
        $mail = new ezcMail();
        $this->expectException( ezcMailException::class );
        $mail->setListUnsubscribe( array() );
    }

    public function testSecondCallWithoutOneClickRemovesPost()
    {
        $mail = new ezcMail();
        $mail->setListUnsubscribe( array( 'https://example.org/u/abc' ), true );
        $mail->setListUnsubscribe( array( 'https://example.org/u/abc' ) );
        $this->assertSame( '', $mail->getHeader( 'List-Unsubscribe-Post' ) );
        $this->assertSame( '<https://example.org/u/abc>', $mail->getHeader( 'List-Unsubscribe' ) );
    }

    public function testGeneratedHeadersCarryBothFields()
    {
        $mail = new ezcMail();
        $mail->from = new ezcMailAddress( 'sender@example.org' );
        $mail->addTo( new ezcMailAddress( 'joe@example.net' ) );
        $mail->subject = 'News';
        $mail->body = new ezcMailText( 'Hello' );
        $mail->setListUnsubscribe( array( 'https://example.org/u/abc', 'mailto:leave@example.org' ), true );
        $headers = $mail->generateHeaders();
        $this->assertStringContainsString( 'List-Unsubscribe: <https://example.org/u/abc>, <mailto:leave@example.org>', $headers );
        $this->assertStringContainsString( 'List-Unsubscribe-Post: List-Unsubscribe=One-Click', $headers );
    }
}
