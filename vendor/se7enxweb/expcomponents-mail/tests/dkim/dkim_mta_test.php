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
 * @package Mail
 * @subpackage Tests
 */
class ezcMailDkimTestNoConstructorMail extends ezcMail
{
    public function __construct()
    {
    }
}

/**
 * Exposes the signing step of the MTA transport.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailDkimTestMtaTransport extends ezcMailMtaTransport
{
    public function additional( ezcMail $mail, $headers, $body )
    {
        return $this->signedAdditionalHeaders( $mail, $headers, $body );
    }
}

/**
 * @package Mail
 * @subpackage Tests
 */
class ezcMailDkimMtaTest extends ezcTestCase
{
    private static $keyFile;
    private static $public;

    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( 'ezcMailDkimMtaTest' );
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

    private function compose()
    {
        $mail = new ezcMail();
        $mail->from = new ezcMailAddress( 'sender@example.com', 'Sender' );
        $mail->addTo( new ezcMailAddress( 'rcpt@example.net', 'Rcpt' ) );
        $mail->subject = 'Hello world';
        $mail->body = new ezcMailText( "Line one  \r\nLine two\r\n" );
        $mail->messageId = '<1@example.com>';
        $mail->setHeader( 'Date', 'Mon, 24 Nov 2026 10:00:00 +0100' );
        return $mail;
    }

    private function signer()
    {
        return new ezcMailDkimSigner( new ezcMailDkimOptions( array(
            'domain' => 'example.com',
            'selector' => 'mail2026',
            'privateKeyFile' => self::$keyFile,
        ) ) );
    }

    private function parts( ezcMail $mail )
    {
        $mail->appendExcludeHeaders( array( 'to', 'subject' ) );
        return array( rtrim( $mail->generateHeaders() ), $mail->generateBody() );
    }

    public function testSignatureIsFirstAndVerifierAcceptsMailWrittenByMail()
    {
        $mail = $this->compose();
        $mail->dkimSigner = $this->signer();
        list( $headers, $body ) = $this->parts( $mail );

        $transport = new ezcMailDkimTestMtaTransport();
        $additional = $transport->additional( $mail, $headers, $body );
        $this->assertStringStartsWith( 'DKIM-Signature:', $additional );

        $lb = ezcMailTools::lineBreak();
        $raw = 'To: ' . ezcMailTools::composeEmailAddresses( $mail->to ) . $lb
            . 'Subject: ' . $mail->getHeader( 'Subject' ) . $lb
            . $additional . $lb . $lb . $body;
        $verifier = new ezcMailDkimTestVerifier();
        $this->assertTrue( $verifier->verify( $raw, self::$public ), $verifier->error );
        $this->assertFalse( $verifier->verify( $raw . 'tampered', self::$public ) );
    }

    public function testHeadersFollowTheSignatureUnchanged()
    {
        $mail = $this->compose();
        $mail->dkimSigner = $this->signer();
        list( $headers, $body ) = $this->parts( $mail );

        $transport = new ezcMailDkimTestMtaTransport();
        $additional = $transport->additional( $mail, $headers, $body );
        $this->assertStringEndsWith( ezcMailTools::lineBreak() . $headers, $additional );
    }

    public function testSubclassWithoutConstructorCountsAsUnsigned()
    {
        $mail = new ezcMailDkimTestNoConstructorMail();
        $this->assertFalse( isset( $mail->dkimSigner ) );
    }
}

