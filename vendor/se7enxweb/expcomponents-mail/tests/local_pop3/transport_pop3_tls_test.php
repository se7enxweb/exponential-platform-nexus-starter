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
 * Tests STLS and implicit TLS of ezcMailPop3Transport against the scripted
 * POP3 server.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailTransportPop3TlsTest extends ezcMailTransportPop3LocalTestCase
{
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

    public function testStlsBeforeLogin()
    {
        $cert = $this->selfSignedCertificate();
        $server = $this->startServer( $this->mailboxConfig( array( 'tls' => 'starttls', 'cert' => $cert ) ) );
        $pop3 = $this->createTransport( $server, array( 'startTls' => true, 'connectionOptions' => $this->tlsClientOptions( $cert ) ) );
        $pop3->authenticate( self::USER, self::PASSWORD );
        $set = $pop3->fetchAll();
        $parser = new ezcMailParser();
        $mails = $parser->parseMail( $set );
        $this->assertCount( 2, $mails );
        $this->assertSame( 'First', $mails[0]->subject );
        $pop3->disconnect();
        $commands = $server->received();
        $stls = array_search( 'STLS', $commands, true );
        $user = null;
        foreach ( $commands as $i => $line )
        {
            if ( strpos( $line, 'USER ' ) === 0 ) { $user = $i; }
        }
        $this->assertNotFalse( $stls );
        $this->assertNotNull( $user );
        $this->assertLessThan( $user, $stls );
        $state = $server->state();
        $this->assertTrue( $state['tls'] );
        $this->assertNotContains( 'STLS', $state['afterTls'] );
        $this->assertNotEmpty( array_filter( $state['afterTls'], function ( $l ) { return strpos( $l, 'USER ' ) === 0; } ) );
        $this->assertNotEmpty( array_filter( $state['afterTls'], function ( $l ) { return strpos( $l, 'PASS ' ) === 0; } ) );
    }

    public function testFailedHandshakeSendsNoCredentials()
    {
        $cert = $this->selfSignedCertificate();
        $server = $this->startServer( $this->mailboxConfig( array( 'tls' => 'starttls', 'cert' => $cert ) ) );
        try
        {
            $this->createTransport( $server, array( 'startTls' => true, 'connectionOptions' => array( 'ssl' => array( 'cafile' => $cert, 'peer_name' => 'other.invalid' ) ) ) );
            $this->fail( 'Expected ezcMailTransportException' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertInstanceOf( 'ezcMailTransportException', $e );
        }
        $this->assertSame( array(), $this->credentialCommands( $server ) );
    }

    public function testApopAfterStlsUsesTheGreetingTimestamp()
    {
        $cert = $this->selfSignedCertificate();
        $server = $this->startServer( $this->mailboxConfig( array( 'tls' => 'starttls', 'cert' => $cert, 'apop' => true ) ) );
        $pop3 = $this->createTransport( $server, array( 'startTls' => true, 'connectionOptions' => $this->tlsClientOptions( $cert ) ) );
        $pop3->authenticate( self::USER, self::PASSWORD, ezcMailPop3Transport::AUTH_APOP );
        $pop3->disconnect();
        $state = $server->state();
        $this->assertTrue( $state['tls'] );
        $this->assertNotEmpty( array_filter( $state['afterTls'], function ( $l ) { return strpos( $l, 'APOP ' ) === 0; } ) );
    }

    public function testServerRefusesTheUpgrade()
    {
        $cert = $this->selfSignedCertificate();
        $server = $this->startServer( $this->mailboxConfig( array( 'tls' => 'refuse', 'cert' => $cert ) ) );
        try
        {
            $this->createTransport( $server, array( 'startTls' => true, 'connectionOptions' => $this->tlsClientOptions( $cert ) ) );
            $this->fail( 'Expected ezcMailTransportException' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( 'refused STLS', $e->getMessage() );
        }
        $this->assertSame( array(), $this->credentialCommands( $server ) );
    }

    public function testImplicitTlsWithContext()
    {
        $cert = $this->selfSignedCertificate();
        $server = $this->startServer( $this->mailboxConfig( array( 'tls' => 'implicit', 'cert' => $cert ) ) );
        $pop3 = $this->createTransport( $server, array( 'ssl' => true, 'connectionOptions' => $this->tlsClientOptions( $cert ) ) );
        $pop3->authenticate( self::USER, self::PASSWORD );
        $pop3->disconnect();
        $this->assertTrue( $server->state()['tls'] );
    }
}
?>
