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

require_once( dirname( __FILE__ ) . '/fake_smtp_test_case.php' );

/**
 * Tests the greeting (EHLO or HELO) sent by the SMTP transport.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailTransportSmtpEhloTest extends ezcMailTransportSmtpLocalTestCase
{
    public function testEhloIsSentWithoutAuthentication()
    {
        $server = $this->startServer();
        self::createTransport( $server )->send( self::createMail() );

        $this->assertSame( 'EHLO localhost', $server->commands()[0] );
    }

    public function testHeloIsSentIfEhloIsNotSupported()
    {
        $server = $this->startServer( array( 'ehlo' => '502 Command not implemented' ) );
        self::createTransport( $server )->send( self::createMail() );

        $commands = $server->commands();
        $this->assertSame( array( 'EHLO localhost', 'HELO localhost', 'MAIL FROM:<from@example.com>' ),
                           array_slice( $commands, 0, 3 ) );
    }

    public function testStartTlsIsRequiredWithoutAuthentication()
    {
        // The server does not offer STARTTLS, so a 'tls' connection without
        // user name must not continue unencrypted.
        $server = $this->startServer();
        $transport = self::createTransport( $server, '', '', array( 'connectionType' => ezcMailSmtpTransport::CONNECTION_TLS ) );
        try
        {
            $transport->send( self::createMail() );
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( 'STARTTLS', $e->getMessage() );
        }
        // the destructor closes the connection
        unset( $transport );
        $this->assertNotContains( 'MAIL FROM:<from@example.com>', $server->commands() );
    }

    public function testHeloIsNotSentIfEhloFailsTemporarily()
    {
        // RFC 5321, 4.1.4: only a server that does not know EHLO (5xx) gets
        // HELO; a temporary failure ends the session
        $server = $this->startServer( array( 'ehlo' => '421 Service not available' ) );
        $transport = self::createTransport( $server );
        try
        {
            $transport->send( self::createMail() );
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( '421', $e->getMessage() );
        }
        unset( $transport );
        $this->assertNotContains( 'HELO localhost', $server->commands() );
    }

    public function testStartTlsIsNotSentAfterHeloFallback()
    {
        // A HELO reply announces no extensions, so 'tls' cannot be honoured
        $server = $this->startServer( array(
            'ehlo' => '500 Command not recognized',
            'helo' => "250 localhost STARTTLS",
            'tls' => true,
        ) );
        $transport = self::createTransport( $server, '', '', self::tlsOptions() );
        try
        {
            $transport->send( self::createMail() );
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( 'STARTTLS', $e->getMessage() );
        }
        unset( $transport );
        $commands = $server->commands();
        $this->assertSame( array( 'EHLO localhost', 'HELO localhost' ), array_slice( $commands, 0, 2 ) );
        $this->assertNotContains( 'STARTTLS', $commands );
    }

    public function testStartTlsWithoutAuthentication()
    {
        // An IP-allowlisted relay (no user name) on port 587 with 'tls'
        self::requireOpenSsl();
        $server = $this->startServer( array(
            'ehlo' => "250-localhost\n250-SIZE 35882577\n250-8BITMIME\n250 STARTTLS",
            'ehlo_tls' => "250-localhost\n250-SIZE 35882577\n250 8BITMIME",
            'tls' => true,
        ) );
        self::createTransport( $server, '', '', self::tlsOptions() )->send( self::createMail() );

        $received = $server->received();
        $this->assertSame(
            array( 'EHLO localhost', 'STARTTLS', 'tls', 'EHLO localhost', 'MAIL FROM:<from@example.com>', 'RCPT TO:<to@example.com>', 'DATA' ),
            array_slice( self::sequence( $received ), 0, 7 )
        );
        $this->assertNotContains( 'AUTH', array_map( function ( $line ) { return strtok( $line, ' ' ); }, self::sequence( $received ) ) );
        $this->assertContains( 'end-of-data', array_column( $received, 0 ) );
    }

    public function testStartTlsKeywordIsNotCaseSensitive()
    {
        self::requireOpenSsl();
        $server = $this->startServer( array(
            'ehlo' => "250-localhost\n250 starttls",
            'tls' => true,
        ) );
        self::createTransport( $server, '', '', self::tlsOptions() )->send( self::createMail() );

        $this->assertSame( array( 'EHLO localhost', 'STARTTLS', 'tls', 'EHLO localhost' ),
                           array_slice( self::sequence( $server->received() ), 0, 4 ) );
    }

    public function testStartTlsWithAuthentication()
    {
        // The AUTH methods are taken from the EHLO reply sent after TLS
        self::requireOpenSsl();
        $server = $this->startServer( array(
            'ehlo' => "250-localhost\n250-AUTH CRAM-MD5\n250 STARTTLS",
            'ehlo_tls' => "250-localhost\n250 AUTH PLAIN",
            'tls' => true,
            'sequence' => array( '235 Authentication succeeded' ),
        ) );
        self::createTransport( $server, 'user', 'secret', self::tlsOptions() )->send( self::createMail() );

        $sequence = self::sequence( $server->received() );
        $this->assertSame( array( 'EHLO localhost', 'STARTTLS', 'tls', 'EHLO localhost' ), array_slice( $sequence, 0, 4 ) );
        $this->assertSame( 'AUTH PLAIN', substr( $sequence[4], 0, 10 ) );
        $this->assertContains( 'MAIL FROM:<from@example.com>', $sequence );
    }

    public function testAuthWithoutTlsIsUnchanged()
    {
        $server = $this->startServer( array(
            'ehlo' => "250-localhost\n250-STARTTLS\n250 AUTH=LOGIN",
            'sequence' => array( '334 VXNlcm5hbWU6', '334 UGFzc3dvcmQ6', '235 Authentication succeeded' ),
        ) );
        self::createTransport( $server, 'user', 'secret' )->send( self::createMail() );

        $commands = $server->commands();
        $this->assertSame( array( 'EHLO localhost', 'AUTH LOGIN', base64_encode( 'user' ), base64_encode( 'secret' ), 'MAIL FROM:<from@example.com>' ),
                           array_slice( $commands, 0, 5 ) );
    }

    private static function requireOpenSsl()
    {
        if ( !extension_loaded( 'openssl' ) )
        {
            self::markTestSkipped( 'The openssl extension is needed for STARTTLS.' );
        }
    }

    private static function tlsOptions()
    {
        return array(
            'connectionType' => ezcMailSmtpTransport::CONNECTION_TLS,
            'connectionOptions' => array( 'ssl' => array( 'verify_peer' => false, 'verify_peer_name' => false, 'allow_self_signed' => true ) ),
        );
    }

    /**
     * Returns the commands and the 'tls' marker of $received, in order.
     */
    private static function sequence( array $received )
    {
        $sequence = array();
        foreach ( $received as $entry )
        {
            if ( $entry[0] === 'command' )
            {
                $sequence[] = rtrim( $entry[1], "\r\n" );
            }
            elseif ( $entry[0] === 'tls' || $entry[0] === 'tls-failed' )
            {
                $sequence[] = $entry[0];
            }
        }
        return $sequence;
    }

    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( __CLASS__ );
    }
}
?>
