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

require_once __DIR__ . '/server/live_server.php';
include_once( 'wrappers/smtp_wrapper.php' );

/**
 * @package Mail
 * @subpackage Tests
 */
class ezcMailTransportSmtpAuthTest extends ezcMailLiveServerTestCase
{
    // SMTP submission with authentication (Dovecot in CI)
    private static $HOST_PLAIN;
    private static $PORT_PLAIN;
    private static $USER_PLAIN;
    private static $PASS_PLAIN;

    // The same server, with the account used for CRAM-MD5 and DIGEST-MD5
    private static $HOST_CRYPT;
    private static $PORT_CRYPT;
    private static $USER_CRYPT;
    private static $PASS_CRYPT;

    // SMTP over implicit TLS without authentication (Mailpit in CI)
    private static $HOST_SSL;
    private static $PORT_SSL;
    private static $USER_SSL = '';
    private static $PASS_SSL = '';

    // SMTP with optional STARTTLS without authentication (Mailpit in CI)
    private static $HOST_STARTTLS;
    private static $PORT_STARTTLS;

    // A port where no SMTP server listens (the IMAP port)
    private static $PORT_NO_SMTP;

    protected static function setUpServers()
    {
        self::$HOST_PLAIN = ezcMailLiveServer::host();
        self::$PORT_PLAIN = ezcMailLiveServer::port( 'SMTP_PORT', 587 );
        self::$USER_PLAIN = ezcMailLiveServer::get( 'USER', 'ezcomponents@mail.ez.no' );
        self::$PASS_PLAIN = ezcMailLiveServer::get( 'PASSWORD', 'ezcomponents' );
        self::$HOST_CRYPT = ezcMailLiveServer::host();
        self::$PORT_CRYPT = ezcMailLiveServer::port( 'SMTP_PORT', 587 );
        self::$USER_CRYPT = ezcMailLiveServer::get( 'SMTP_CRYPT_USER', 'ezcomponents' );
        self::$PASS_CRYPT = ezcMailLiveServer::get( 'SMTP_CRYPT_PASSWORD', 'ezcomponents' );
        self::$HOST_SSL = ezcMailLiveServer::host();
        self::$PORT_SSL = ezcMailLiveServer::port( 'SMTPS_PORT', 465 );
        self::$HOST_STARTTLS = ezcMailLiveServer::host();
        self::$PORT_STARTTLS = ezcMailLiveServer::port( 'SMTP_STARTTLS_PORT', 25 );
        self::$PORT_NO_SMTP = ezcMailLiveServer::port( 'IMAP_PORT', 143 );
    }

    private $mail;

    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( __CLASS__ );
    }

    protected function setUp(): void
    {
        parent::setUp();
        self::setUpServers();
        $this->mail = new ezcMail();
        $this->mail->from = new ezcMailAddress( 'nospam@ez.no', 'Unit testing' );
        $this->mail->addTo( new ezcMailAddress( 'nospam@ez.no', 'Foster' ) );
        $this->mail->subject = "[Components test] SMTP test";
        $this->mail->body = new ezcMailText( "It doesn't look as if it's ever used." );
    }

    public function testAuthAuto()
    {
        $smtp = new ezcMailSmtpTransport( self::$HOST_PLAIN, self::$USER_PLAIN, self::$PASS_PLAIN, self::$PORT_PLAIN );
        $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
        $smtp->send( $this->mail );
    }

    public function testAuthNtlm()
    {
        if ( !ezcBaseFeatures::hasExtensionSupport( 'mcrypt' ) )
        {
            $this->markTestSkipped( "PHP not compiled with --with-mcrypt." );
        }
        if ( ezcMailLiveServer::get( 'SMTP_NTLM' ) !== '1' )
        {
            $this->markTestSkipped( 'Set MAIL_TEST_SMTP_NTLM=1 when the live SMTP server offers AUTH NTLM (Dovecot 2.4 has no NTLM mechanism).' );
        }

        $smtp = new ezcMailSmtpTransport( self::$HOST_CRYPT, self::$USER_CRYPT, self::$PASS_CRYPT, self::$PORT_CRYPT );
        $smtp->options->preferredAuthMethod = ezcMailSmtpTransport::AUTH_NTLM;
        $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
        $smtp->send( $this->mail );
    }

    public function testAuthNtlmWrongUsername()
    {
        if ( !ezcBaseFeatures::hasExtensionSupport( 'mcrypt' ) )
        {
            $this->markTestSkipped( "PHP not compiled with --with-mcrypt." );
        }
        if ( ezcMailLiveServer::get( 'SMTP_NTLM' ) !== '1' )
        {
            $this->markTestSkipped( 'Set MAIL_TEST_SMTP_NTLM=1 when the live SMTP server offers AUTH NTLM (Dovecot 2.4 has no NTLM mechanism).' );
        }

        try
        {
            $smtp = new ezcMailSmtpTransport( self::$HOST_CRYPT, 'this user could not possible exist', self::$PASS_CRYPT, self::$PORT_CRYPT );
            $smtp->options->preferredAuthMethod = ezcMailSmtpTransport::AUTH_NTLM;
            $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
            $smtp->send( $this->mail );
            $this->fail( 'Expected message was not thrown.' );
        }
        catch ( ezcMailTransportException $e )
        {
        }
    }

    public function testAuthNtlmWrongPassword()
    {
        if ( !ezcBaseFeatures::hasExtensionSupport( 'mcrypt' ) )
        {
            $this->markTestSkipped( "PHP not compiled with --with-mcrypt." );
        }
        if ( ezcMailLiveServer::get( 'SMTP_NTLM' ) !== '1' )
        {
            $this->markTestSkipped( 'Set MAIL_TEST_SMTP_NTLM=1 when the live SMTP server offers AUTH NTLM (Dovecot 2.4 has no NTLM mechanism).' );
        }

        try
        {
            $smtp = new ezcMailSmtpTransport( self::$HOST_CRYPT, self::$USER_CRYPT, 'wrong password', self::$PORT_CRYPT );
            $smtp->options->preferredAuthMethod = ezcMailSmtpTransport::AUTH_NTLM;
            $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
            $smtp->send( $this->mail );
            $this->fail( 'Expected message was not thrown.' );
        }
        catch ( ezcMailTransportException $e )
        {
        }
    }

    public function testAuthNtlmWrapperMockFail334()
    {
        if ( !ezcBaseFeatures::hasExtensionSupport( 'mcrypt' ) )
        {
            $this->markTestSkipped( "PHP not compiled with --with-mcrypt." );
        }

        $smtp = $this->getMock( 'ezcMailSmtpTransportWrapper', array( 'getReplyCode', 'sendData' ), array( self::$HOST_CRYPT, self::$USER_CRYPT, self::$PASS_CRYPT, self::$PORT_CRYPT ) );
        $smtp->options->preferredAuthMethod = ezcMailSmtpTransport::AUTH_NTLM;
        $smtp->expects( $this->any() )
             ->method( 'getReplyCode' )
             ->will( $this->onConsecutiveCalls(
                        $this->returnValue( '250' ),
                        $this->returnValue( 'custom response' )
                   ) );

        $smtp->expects( $this->any() )
             ->method( 'sendData' )
             ->will( $this->returnValue( false ) );

        try
        {
            $smtp->login();
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcMailTransportSmtpException $e )
        {
            $this->assertEquals( "SMTP server does not accept AUTH NTLM.", $e->getMessage() );
        }
        $smtp->setStatus( ezcMailSmtpTransport::STATUS_NOT_CONNECTED );
    }

    public function testAuthDigestMd5()
    {
        $smtp = new ezcMailSmtpTransport( self::$HOST_CRYPT, self::$USER_CRYPT, self::$PASS_CRYPT, self::$PORT_CRYPT, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_DIGEST_MD5 ) );
        $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
        $smtp->send( $this->mail );
    }

    public function testAuthDigestMd5WrongUsername()
    {
        try
        {
            $smtp = new ezcMailSmtpTransport( self::$HOST_CRYPT, 'this user could not possible exist', self::$PASS_CRYPT, self::$PORT_CRYPT, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_DIGEST_MD5 ) );
            $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
            $smtp->send( $this->mail );
            $this->fail( 'Expected message was not thrown.' );
        }
        catch ( ezcMailTransportException $e )
        {
        }
    }

    public function testAuthDigestMd5WrongPassword()
    {
        try
        {
            $smtp = new ezcMailSmtpTransport( self::$HOST_CRYPT, self::$USER_CRYPT, 'wrong password', self::$PORT_CRYPT, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_DIGEST_MD5 ) );
            $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
            $smtp->send( $this->mail );
            $this->fail( 'Expected message was not thrown.' );
        }
        catch ( ezcMailTransportException $e )
        {
        }
    }

    public function testAuthDigestMd5WrapperMockFail334()
    {
        $smtp = $this->getMock( 'ezcMailSmtpTransportWrapper', array( 'getReplyCode', 'sendData' ), array( self::$HOST_CRYPT, self::$USER_CRYPT, self::$PASS_CRYPT, self::$PORT_CRYPT, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_DIGEST_MD5 ) ) );
        $smtp->expects( $this->any() )
             ->method( 'getReplyCode' )
             ->will( $this->onConsecutiveCalls(
                        $this->returnValue( '250' ),
                        $this->returnValue( 'custom response' )
                   ) );

        $smtp->expects( $this->any() )
             ->method( 'sendData' )
             ->will( $this->returnValue( false ) );

        try
        {
            $smtp->login();
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcMailTransportSmtpException $e )
        {
            $this->assertEquals( "SMTP server does not accept AUTH DIGEST-MD5.", $e->getMessage() );
        }
        $smtp->setStatus( ezcMailSmtpTransport::STATUS_NOT_CONNECTED );
    }

    public function testAuthDigestMd5WrapperMockFailRequiredParameters()
    {
        $smtp = $this->getMock( 'ezcMailSmtpTransportWrapper', array( 'getData', 'sendData' ), array( self::$HOST_CRYPT, self::$USER_CRYPT, self::$PASS_CRYPT, self::$PORT_CRYPT, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_DIGEST_MD5 ) ) );

        $smtp->expects( $this->any() )
             ->method( 'getData' )
             ->will( $this->onConsecutiveCalls(
                        $this->returnValue( '220 smtp.ez.no ESMTP Postfix (Debian/GNU)' ),
                        $this->returnValue( '250-AUTH DIGEST-MD5' ),
                        $this->returnValue( '334 cmVhbG09InNtdHAuZXoubm8iLHFvcD0iYXV0aCIsY2hhcnNldD11dGYtOCxhbGdvcml0aG09bWQ1LXNlc3M=' ),
                        // the reply to the "*" that cancels the exchange
                        $this->returnValue( '501 5.5.4 Authentication cancelled' )
                   ) );

        $smtp->expects( $this->any() )
             ->method( 'sendData' )
             ->will( $this->returnValue( false ) );

        try
        {
            $smtp->connect();
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcMailTransportSmtpException $e )
        {
            $this->assertEquals( "SMTP server did not send a correct DIGEST-MD5 challenge.", $e->getMessage() );
        }
        $smtp->setStatus( ezcMailSmtpTransport::STATUS_NOT_CONNECTED );
    }

    public function testAuthDigestMd5WrapperMockFailRspauth()
    {
        $smtp = $this->getMock( 'ezcMailSmtpTransportWrapper', array( 'getData', 'sendData' ), array( self::$HOST_CRYPT, self::$USER_CRYPT, self::$PASS_CRYPT, self::$PORT_CRYPT, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_DIGEST_MD5 ) ) );

        $smtp->expects( $this->any() )
             ->method( 'getData' )
             ->will( $this->onConsecutiveCalls(
                        $this->returnValue( '220 smtp.ez.no ESMTP Postfix (Debian/GNU)' ),
                        $this->returnValue( '250-AUTH DIGEST-MD5' ),
                        $this->returnValue( '334 bm9uY2U9Ik8zOWd0NzM3Q0lmWEdHcFlMSVVnaTVTYTRtZWduUVYvNC92alZLb1JFbTA9IixyZWFsbT0ic210cC5lei5ubyIscW9wPSJhdXRoIixjaGFyc2V0PXV0Zi04LGFsZ29yaXRobT1tZDUtc2Vzcw==' ),
                        $this->returnValue( '334 cnNwYXV0aD0yYmVhODcxNjgxZDYzNTlkM2I5NDE2OTkwZTc1MjQwMQ==' ),
                        // the reply to the "*" that cancels the exchange
                        $this->returnValue( '501 5.5.4 Authentication cancelled' )
                   ) );

        $smtp->expects( $this->any() )
             ->method( 'sendData' )
             ->will( $this->returnValue( false ) );

        try
        {
            $smtp->connect();
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcMailTransportSmtpException $e )
        {
            $this->assertEquals( "SMTP server did not responded correctly to the DIGEST-MD5 authentication.", $e->getMessage() );
        }
        $smtp->setStatus( ezcMailSmtpTransport::STATUS_NOT_CONNECTED );
    }

    public function testAuthDigestMd5WrapperMockFail235()
    {
        $smtp = $this->getMock( 'ezcMailSmtpTransportWrapper', array( 'getData', 'sendData', 'generateNonce' ), array( self::$HOST_CRYPT, self::$USER_CRYPT, self::$PASS_CRYPT, self::$PORT_CRYPT, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_DIGEST_MD5 ) ) );

        // the server's rspauth depends on the digest-uri, "smtp/<host>"
        $nonce = 'khn3BYZqi3lyPDNUFdewkTyv2ZxMbYL38UtBP4W0bZE=';
        $cnonce = 'r5MQKF00HSPIPTjRIb1zQMdd0oYaZNC5';
        $A1 = pack( 'H32', md5( self::$USER_CRYPT . ':smtp.ez.no:' . self::$PASS_CRYPT ) ) . ":{$nonce}:{$cnonce}";
        $rspauth = md5( md5( $A1 ) . ":{$nonce}:00000001:{$cnonce}:auth:" . md5( ':smtp/' . self::$HOST_CRYPT ) );

        $smtp->expects( $this->any() )
             ->method( 'getData' )
             ->will( $this->onConsecutiveCalls(
                        $this->returnValue( '220 smtp.ez.no ESMTP Postfix (Debian/GNU)' ),
                        $this->returnValue( '250-AUTH DIGEST-MD5' ),
                        $this->returnValue( '334 bm9uY2U9ImtobjNCWVpxaTNseVBETlVGZGV3a1R5djJaeE1iWUwzOFV0QlA0VzBiWkU9IixyZWFsbT0ic210cC5lei5ubyIscW9wPSJhdXRoIixjaGFyc2V0PXV0Zi04LGFsZ29yaXRobT1tZDUtc2Vzcw==' ),
                        $this->returnValue( '334 ' . base64_encode( 'rspauth=' . $rspauth ) ),
                        $this->returnValue( 'custom response' )
                   ) );

        $smtp->expects( $this->any() )
             ->method( 'sendData' )
             ->will( $this->returnValue( false ) );

        $smtp->expects( $this->any() )
             ->method( 'generateNonce' )
             ->will( $this->returnValue( 'r5MQKF00HSPIPTjRIb1zQMdd0oYaZNC5' ) );

        try
        {
            $smtp->connect();
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcMailTransportSmtpException $e )
        {
            $this->assertEquals( "SMTP server did not allow DIGEST-MD5 authentication.", $e->getMessage() );
        }
        $smtp->setStatus( ezcMailSmtpTransport::STATUS_NOT_CONNECTED );
    }

    public function testAuthCramMd5()
    {
        $smtp = new ezcMailSmtpTransport( self::$HOST_CRYPT, self::$USER_CRYPT, self::$PASS_CRYPT, self::$PORT_CRYPT, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_CRAM_MD5 ) );
        $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
        $smtp->send( $this->mail );
    }

    public function testAuthCramMd5WrongUsername()
    {
        try
        {
            $smtp = new ezcMailSmtpTransport( self::$HOST_CRYPT, 'this user could not possible exist', self::$PASS_CRYPT, self::$PORT_CRYPT, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_CRAM_MD5 ) );
            $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
            $smtp->send( $this->mail );
            $this->fail( 'Expected message was not thrown.' );
        }
        catch ( ezcMailTransportException $e )
        {
        }
    }

    public function testAuthCramMd5WrongPassword()
    {
        try
        {
            $smtp = new ezcMailSmtpTransport( self::$HOST_CRYPT, self::$USER_CRYPT, 'wrong password', self::$PORT_CRYPT, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_CRAM_MD5 ) );
            $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
            $smtp->send( $this->mail );
            $this->fail( 'Expected message was not thrown.' );
        }
        catch ( ezcMailTransportException $e )
        {
        }
    }

    public function testAuthCramMd5WrapperMockFail334()
    {
        $smtp = $this->getMock( 'ezcMailSmtpTransportWrapper', array( 'getReplyCode', 'sendData' ), array( self::$HOST_CRYPT, self::$USER_CRYPT, self::$PASS_CRYPT, self::$PORT_CRYPT, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_CRAM_MD5 ) ) );
        $smtp->expects( $this->any() )
             ->method( 'getReplyCode' )
             ->will( $this->onConsecutiveCalls(
                        $this->returnValue( '250' ),
                        $this->returnValue( 'custom response' )
                   ) );

        $smtp->expects( $this->any() )
             ->method( 'sendData' )
             ->will( $this->returnValue( false ) );

        try
        {
            $smtp->login();
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcMailTransportSmtpException $e )
        {
            $this->assertEquals( "SMTP server does not accept AUTH CRAM-MD5.", $e->getMessage() );
        }
        $smtp->setStatus( ezcMailSmtpTransport::STATUS_NOT_CONNECTED );
    }

    public function testAuthLogin()
    {
        $smtp = new ezcMailSmtpTransport( self::$HOST_PLAIN, self::$USER_PLAIN, self::$PASS_PLAIN, self::$PORT_PLAIN, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_LOGIN ) );
        $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
        $smtp->send( $this->mail );
    }

    public function testAuthLoginWrongUsername()
    {
        try
        {
            $smtp = new ezcMailSmtpTransport( self::$HOST_PLAIN, 'this user could not possible exist', self::$PASS_PLAIN, self::$PORT_PLAIN, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_LOGIN ) );
            $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
            $smtp->send( $this->mail );
            $this->fail( 'Expected message was not thrown.' );
        }
        catch ( ezcMailTransportException $e )
        {
        }
    }

    public function testAuthLoginWrongPassword()
    {
        try
        {
            $smtp = new ezcMailSmtpTransport( self::$HOST_PLAIN, self::$USER_PLAIN, 'wrong password', self::$PORT_PLAIN, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_LOGIN ) );
            $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
            $smtp->send( $this->mail );
            $this->fail( 'Expected message was not thrown.' );
        }
        catch ( ezcMailTransportException $e )
        {
        }
    }

    public function testAuthLoginWrapperMockFail334()
    {
        $smtp = $this->getMock( 'ezcMailSmtpTransportWrapper', array( 'getReplyCode', 'sendData' ), array( self::$HOST_PLAIN, self::$USER_PLAIN, self::$PASS_PLAIN, self::$PORT_PLAIN, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_LOGIN ) ) );
        $smtp->expects( $this->any() )
             ->method( 'getReplyCode' )
             ->will( $this->onConsecutiveCalls(
                        $this->returnValue( '250' ),
                        $this->returnValue( 'custom response' )
                   ) );

        $smtp->expects( $this->any() )
             ->method( 'sendData' )
             ->will( $this->returnValue( false ) );

        try
        {
            $smtp->login();
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcMailTransportSmtpException $e )
        {
            $this->assertEquals( "SMTP server does not accept AUTH LOGIN.", $e->getMessage() );
        }
        $smtp->setStatus( ezcMailSmtpTransport::STATUS_NOT_CONNECTED );
    }

    public function testAuthLoginWrapperMockFailUser334()
    {
        $smtp = $this->getMock( 'ezcMailSmtpTransportWrapper', array( 'getReplyCode', 'sendData' ), array( self::$HOST_PLAIN, self::$USER_PLAIN, self::$PASS_PLAIN, self::$PORT_PLAIN, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_LOGIN ) ) );
        $smtp->expects( $this->any() )
             ->method( 'getReplyCode' )
             ->will( $this->onConsecutiveCalls(
                        $this->returnValue( '250' ),
                        $this->returnValue( '334' ),
                        $this->returnValue( 'custom response' )
                   ) );

        $smtp->expects( $this->any() )
             ->method( 'sendData' )
             ->will( $this->returnValue( false ) );

        try
        {
            $smtp->login();
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcMailTransportSmtpException $e )
        {
            $this->assertEquals( "SMTP server did not accept login: " . self::$USER_PLAIN . ".", $e->getMessage() );
        }
        $smtp->setStatus( ezcMailSmtpTransport::STATUS_NOT_CONNECTED );
    }

    public function testAuthPlain()
    {
        $smtp = new ezcMailSmtpTransport( self::$HOST_PLAIN, self::$USER_PLAIN, self::$PASS_PLAIN, self::$PORT_PLAIN, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_PLAIN ) );
        $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
        $smtp->send( $this->mail );
    }

    public function testAuthPlainWrongUsername()
    {
        try
        {
            $smtp = new ezcMailSmtpTransport( self::$HOST_PLAIN, 'this user could not possible exist', self::$PASS_PLAIN, self::$PORT_PLAIN, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_PLAIN ) );
            $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
            $smtp->send( $this->mail );
            $this->fail( 'Expected message was not thrown.' );
        }
        catch ( ezcMailTransportException $e )
        {
        }
    }

    public function testAuthPlainWrongPassword()
    {
        try
        {
            $smtp = new ezcMailSmtpTransport( self::$HOST_PLAIN, self::$USER_PLAIN, 'wrong password', self::$PORT_PLAIN, array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_PLAIN ) );
            $this->mail->subject = __CLASS__ . ' - ' . __FUNCTION__;
            $smtp->send( $this->mail );
            $this->fail( 'Expected message was not thrown.' );
        }
        catch ( ezcMailTransportException $e )
        {
        }
    }
}
?>
