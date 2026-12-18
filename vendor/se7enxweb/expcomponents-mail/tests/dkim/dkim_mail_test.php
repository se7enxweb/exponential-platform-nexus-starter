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
 * @version //autogen//
 * @filesource
 * @package Mail
 * @subpackage Tests
 */

require_once __DIR__ . '/dkim_test_verifier.php';

/**
 * A mail that adds a header of its own, like the kernel's mail class.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailDkimTestMail extends ezcMail
{
    public $headerCalls = 0;

    public function generateHeaders()
    {
        $this->headerCalls++;
        $this->setHeader( 'X-Custom', 'one' );
        return parent::generateHeaders();
    }
}

/**
 * @package Mail
 * @subpackage Tests
 */
class ezcMailDkimMailTest extends ezcTestCase
{
    private static $keyFile;
    private static $public;

    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( 'ezcMailDkimMailTest' );
    }

    public static function setUpBeforeClass(): void
    {
        $pair = ezcMailDkimTestVerifier::createKeyPair();
        self::$keyFile = $pair['file'];
        self::$public = $pair['public'];
    }

    public static function tearDownAfterClass(): void
    {
        ezcMailDkimTestVerifier::removeKeyFile( self::$keyFile );
    }

    private function signer()
    {
        return new ezcMailDkimSigner( new ezcMailDkimOptions( array(
            'domain' => 'example.com',
            'selector' => 'mail2026',
            'privateKeyFile' => self::$keyFile,
        ) ) );
    }

    private function compose( ezcMail $mail )
    {
        $mail->from = new ezcMailAddress( 'sender@example.com', 'Sender' );
        $mail->addTo( new ezcMailAddress( 'rcpt@example.net' ) );
        $mail->subject = 'Hello world';
        $mail->body = new ezcMailText( "Line one  \r\nLine two\r\n" );
        $mail->messageId = '<1@example.com>';
        $mail->setHeader( 'Date', 'Mon, 24 Nov 2026 10:00:00 +0100' );
        return $mail;
    }

    public function testPropertyDefaultsToNull()
    {
        $mail = new ezcMail();
        $this->assertNull( $mail->dkimSigner );
        $this->assertFalse( isset( $mail->dkimSigner ) );
    }

    public function testPropertyAcceptsSignerAndNull()
    {
        $mail = new ezcMail();
        $signer = $this->signer();
        $mail->dkimSigner = $signer;
        $this->assertSame( $signer, $mail->dkimSigner );
        $this->assertTrue( isset( $mail->dkimSigner ) );
        $mail->dkimSigner = null;
        $this->assertNull( $mail->dkimSigner );
    }

    public function testPropertyRejectsOtherValues()
    {
        $mail = new ezcMail();
        try
        {
            $mail->dkimSigner = 'not a signer';
            $this->fail( 'Expected ezcBaseValueException.' );
        }
        catch ( ezcBaseValueException $e )
        {
            $this->assertNull( $mail->dkimSigner );
        }
    }

    public function testSignedMailIsAcceptedByVerifier()
    {
        $mail = $this->compose( new ezcMail() );
        $mail->dkimSigner = $this->signer();
        $raw = $mail->generate();

        $this->assertStringStartsWith( 'DKIM-Signature:', $raw );
        $verifier = new ezcMailDkimTestVerifier();
        $this->assertTrue( $verifier->verify( $raw, self::$public ), $verifier->error );
    }

    public function testChangedBodyIsRejectedByVerifier()
    {
        $mail = $this->compose( new ezcMail() );
        $mail->dkimSigner = $this->signer();
        $raw = $mail->generate() . 'tampered';

        $verifier = new ezcMailDkimTestVerifier();
        $this->assertFalse( $verifier->verify( $raw, self::$public ) );
    }

    public function testWithoutSignerGenerateIsHeadersAndBody()
    {
        $mail = $this->compose( new ezcMail() );
        $expected = $mail->generateHeaders() . ezcMailTools::lineBreak() . $mail->generateBody();
        $this->assertSame( $expected, $mail->generate() );
        $this->assertStringNotContainsString( 'DKIM-Signature', $mail->generate() );
    }

    public function testSubclassHeadersAreGeneratedOnceAndSigned()
    {
        $mail = $this->compose( new ezcMailDkimTestMail() );
        $mail->dkimSigner = $this->signer();
        $raw = $mail->generate();

        $this->assertSame( 1, $mail->headerCalls );
        $this->assertSame( 1, substr_count( $raw, 'X-Custom: one' ) );
        $verifier = new ezcMailDkimTestVerifier();
        $this->assertTrue( $verifier->verify( $raw, self::$public ), $verifier->error );
    }
}
