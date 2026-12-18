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
 * SMTP transport double that replays a server script instead of opening a
 * socket, and records every command the client sends.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailSmtpScriptedTransport extends ezcMailSmtpTransport
{
    public $sent = array();
    private $replies;

    public function __construct( $user, $password, array $replies )
    {
        parent::__construct( 'scripted.invalid', $user, $password, 25,
            array( 'preferredAuthMethod' => ezcMailSmtpTransport::AUTH_XOAUTH2 ) );
        $this->replies = $replies;
    }

    public function __destruct()
    {
        // no socket to close
    }

    protected function connect()
    {
        $this->status = self::STATUS_CONNECTED;
        $this->getData(); // 220 greeting
        $this->login();
    }

    public function disconnect()
    {
        $this->status = self::STATUS_NOT_CONNECTED;
    }

    protected function sendData( $data )
    {
        $this->sent[] = $data;
    }

    protected function getData()
    {
        return array_shift( $this->replies ) . self::CRLF;
    }
}

/**
 * Tests SMTP XOAUTH2 against a scripted server (no socket).
 *
 * May be switched to the tests/local_smtp fake server once this branch
 * carries it.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailTransportSmtpXoauth2ScriptedTest extends ezcTestCase
{
    const USER = 'user@example.org';
    const TOKEN = 'tok-test-123';

    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( __CLASS__ );
    }

    private function mail()
    {
        $mail = new ezcMail();
        $mail->from = new ezcMailAddress( 'from@example.org', 'From' );
        $mail->addTo( new ezcMailAddress( 'to@example.org', 'To' ) );
        $mail->subject = 'XOAUTH2 test';
        $mail->body = new ezcMailText( 'Hello' );
        return $mail;
    }

    // Scenario: SMTP accepted
    public function testAccepted()
    {
        $smtp = new ezcMailSmtpScriptedTransport( self::USER, self::TOKEN, array(
            '220 scripted ESMTP',
            "250-scripted\r\n250 AUTH XOAUTH2",
            '235 2.7.0 Authentication successful',
            '250 OK',
            '250 OK',
            '354 Go ahead',
            '250 Queued',
        ) );
        $smtp->send( $this->mail() );

        $expected = 'AUTH XOAUTH2 ' . base64_encode( "user=" . self::USER . "\x01auth=Bearer " . self::TOKEN . "\x01\x01" );
        $this->assertContains( $expected, $smtp->sent );
        $this->assertContains( 'DATA', $smtp->sent );
        $this->assertContains( '.', $smtp->sent );
        $this->assertStringContainsString( 'Subject: XOAUTH2 test', implode( "\n", $smtp->sent ) );
    }

    public function testRejectedDoesNotLeakToken()
    {
        $smtp = new ezcMailSmtpScriptedTransport( self::USER, self::TOKEN, array(
            '220 scripted ESMTP',
            "250-scripted\r\n250 AUTH XOAUTH2",
            '535 5.7.8 Authentication failed',
        ) );
        try
        {
            $smtp->send( $this->mail() );
            $this->fail( 'Expected an exception for the 535 reply.' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringNotContainsString( self::TOKEN, $e->getMessage() );
            $this->assertStringNotContainsString( base64_encode( self::TOKEN ), $e->getMessage() );
            $digest = base64_encode( "user=" . self::USER . "\x01auth=Bearer " . self::TOKEN . "\x01\x01" );
            $this->assertStringNotContainsString( $digest, $e->getMessage() );
            $this->assertStringNotContainsString( 'auth=Bearer', $e->getMessage() );
            // send() wraps the SMTP exception; only its message text survives.
            $this->assertStringContainsString( 'did not accept', $e->getMessage() );
        }
        $this->assertNotContains( 'DATA', $smtp->sent );
    }
}
