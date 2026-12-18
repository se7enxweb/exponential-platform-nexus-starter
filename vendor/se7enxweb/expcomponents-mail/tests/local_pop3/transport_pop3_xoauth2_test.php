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

require_once __DIR__ . '/fake_pop3_test_case.php';

/**
 * Tests XOAUTH2 authentication of ezcMailPop3Transport against the scripted
 * POP3 server.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailTransportPop3Xoauth2Test extends ezcMailTransportPop3LocalTestCase
{
    const TOKEN = 'tok-test-123';

    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( __CLASS__ );
    }

    private function credentialCommands( ezcMailFakePop3Server $server )
    {
        return array_values( array_filter( $server->received(), function ( $line ) {
            return preg_match( '/^(USER|PASS|APOP) /i', $line ) === 1;
        } ) );
    }

    // Scenario: Accepted token
    public function testAcceptedToken()
    {
        $server = $this->startServer( $this->mailboxConfig( array( 'tokens' => array( self::USER => self::TOKEN ) ) ) );
        $pop3 = $this->createTransport( $server );
        $pop3->authenticate( self::USER, self::TOKEN, ezcMailPop3Transport::AUTH_XOAUTH2 );
        $set = $pop3->fetchAll();
        $parser = new ezcMailParser();
        $mails = $parser->parseMail( $set );
        $this->assertCount( 2, $mails );
        $this->assertSame( 'First', $mails[0]->subject );
        $pop3->disconnect();
        $this->assertSame( array(), $this->credentialCommands( $server ) );
        $this->assertSame( self::USER, $server->state()['auth_user'] );
        $this->assertStringNotContainsString( self::TOKEN, implode( "\n", $server->received() ) );
    }

    // Scenario: Rejected token with challenge (POP3)
    public function testRejectedTokenAnswersTheChallengeWithAnEmptyLine()
    {
        $server = $this->startServer( $this->mailboxConfig( array( 'tokens' => array( self::USER => 'another-token' ) ) ) );
        $pop3 = $this->createTransport( $server );
        try
        {
            $pop3->authenticate( self::USER, self::TOKEN, ezcMailPop3Transport::AUTH_XOAUTH2 );
            $this->fail( 'Expected ezcMailTransportException' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( 'did not accept the XOAUTH2 token', $e->getMessage() );
            $this->assertStringNotContainsString( self::TOKEN, $e->getMessage() );
        }
        $received = $server->received();
        $index = null;
        foreach ( $received as $i => $line )
        {
            if ( strpos( $line, 'AUTH XOAUTH2 ' ) === 0 )
            {
                $index = $i;
            }
        }
        $this->assertNotNull( $index );
        $this->assertArrayHasKey( $index + 1, $received );
        $this->assertSame( '', $received[$index + 1] );
        $this->assertSame( self::USER, $server->state()['auth_user'] );
        $this->assertStringNotContainsString( self::TOKEN, implode( "\n", $received ) );
    }

    public function testMethodFromOptions()
    {
        $server = $this->startServer( $this->mailboxConfig( array( 'tokens' => array( self::USER => self::TOKEN ) ) ) );
        $pop3 = $this->createTransport( $server, array( 'authenticationMethod' => 3 ) );
        $pop3->authenticate( self::USER, self::TOKEN );
        $pop3->disconnect();
        $this->assertSame( array(), $this->credentialCommands( $server ) );
        $this->assertSame( self::USER, $server->state()['auth_user'] );
    }

    public function testXoauth2AfterStls()
    {
        $cert = $this->selfSignedCertificate();
        $server = $this->startServer( $this->mailboxConfig( array( 'tls' => 'starttls', 'cert' => $cert, 'tokens' => array( self::USER => self::TOKEN ) ) ) );
        $pop3 = $this->createTransport( $server, array( 'startTls' => true, 'connectionOptions' => $this->tlsClientOptions( $cert ) ) );
        $pop3->authenticate( self::USER, self::TOKEN, ezcMailPop3Transport::AUTH_XOAUTH2 );
        $pop3->disconnect();
        $commands = $server->received();
        $stls = array_search( 'STLS', $commands, true );
        $auth = null;
        foreach ( $commands as $i => $line )
        {
            if ( strpos( $line, 'AUTH XOAUTH2 ' ) === 0 ) { $auth = $i; }
        }
        $this->assertNotFalse( $stls );
        $this->assertNotNull( $auth );
        $this->assertLessThan( $auth, $stls );
        $state = $server->state();
        $this->assertTrue( $state['tls'] );
        $this->assertNotEmpty( array_filter( $state['afterTls'], function ( $l ) { return strpos( $l, 'AUTH XOAUTH2 ' ) === 0; } ) );
    }
}
?>
