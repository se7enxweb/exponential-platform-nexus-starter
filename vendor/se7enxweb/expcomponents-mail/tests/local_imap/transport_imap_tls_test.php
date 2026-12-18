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

require_once __DIR__ . '/fake_imap_test_case.php';

/**
 * Tests STARTTLS, implicit TLS and LOGINDISABLED of ezcMailImapTransport
 * against the scripted IMAP server.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailTransportImapTlsTest extends ezcMailTransportImapLocalTestCase
{
    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( __CLASS__ );
    }

    private function loginCommands( ezcMailFakeImapServer $server )
    {
        return array_values( array_filter( $server->received(), function ( $line ) {
            return stripos( $line, ' LOGIN ' ) !== false;
        } ) );
    }

    public function testStartTlsBeforeLogin()
    {
        $cert = $this->selfSignedCertificate();
        $server = $this->startServer( $this->mailboxConfig( array( 'tls' => 'starttls', 'cert' => $cert ) ) );
        $imap = $this->createTransport( $server, array( 'startTls' => true, 'connectionOptions' => $this->tlsClientOptions( $cert ) ) );
        $imap->authenticate( self::USER, self::PASSWORD );
        $imap->selectMailbox( 'INBOX' );
        $set = $imap->fetchAll();
        $this->assertCount( 2, $set->getMessageNumbers() );
        $parser = new ezcMailParser();
        $mails = $parser->parseMail( $set );
        $this->assertSame( 'First', $mails[0]->subject );
        $imap->disconnect();
        $commands = $server->received();
        $starttls = null;
        $login = null;
        foreach ( $commands as $i => $line )
        {
            if ( strpos( $line, ' STARTTLS' ) !== false ) { $starttls = $i; }
            if ( strpos( $line, ' LOGIN ' ) !== false ) { $login = $i; }
        }
        $this->assertNotNull( $starttls );
        $this->assertNotNull( $login );
        $this->assertLessThan( $login, $starttls );
        $this->assertTrue( $server->state()['tls'] );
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
            $this->assertStringContainsString( 'refused STARTTLS', $e->getMessage() );
        }
        $this->assertSame( array(), $this->loginCommands( $server ) );
    }

    public function testLoginRefusedInTheClear()
    {
        $server = $this->startServer( $this->mailboxConfig( array( 'capabilities' => 'IMAP4rev1 LOGINDISABLED' ) ) );
        $imap = $this->createTransport( $server );
        try
        {
            $imap->authenticate( self::USER, self::PASSWORD );
            $this->fail( 'Expected ezcMailTransportException' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( 'LOGINDISABLED', $e->getMessage() );
        }
        $this->assertSame( array(), $this->loginCommands( $server ) );
    }

    public function testLoginAfterTheUpgrade()
    {
        $cert = $this->selfSignedCertificate();
        $server = $this->startServer( $this->mailboxConfig( array(
            'tls' => 'starttls',
            'cert' => $cert,
            'greeting' => '* OK [CAPABILITY IMAP4rev1 STARTTLS LOGINDISABLED] ready',
            'capabilities_plain' => 'IMAP4rev1 STARTTLS LOGINDISABLED',
            'capabilities' => 'IMAP4rev1 UIDPLUS MOVE'
        ) ) );
        $imap = $this->createTransport( $server, array( 'startTls' => true, 'connectionOptions' => $this->tlsClientOptions( $cert ) ) );
        $this->assertTrue( $imap->authenticate( self::USER, self::PASSWORD ) );
        $imap->disconnect();
        $this->assertCount( 1, $this->loginCommands( $server ) );
    }

    public function testImplicitTlsWithContext()
    {
        $cert = $this->selfSignedCertificate();
        $server = $this->startServer( $this->mailboxConfig( array( 'tls' => 'implicit', 'cert' => $cert ) ) );
        $imap = $this->createTransport( $server, array( 'ssl' => true, 'connectionOptions' => $this->tlsClientOptions( $cert ) ) );
        $this->assertTrue( $imap->authenticate( self::USER, self::PASSWORD ) );
        $imap->disconnect();
        $this->assertTrue( $server->state()['tls'] );
    }

    public function testGreetingCapabilitiesAreTrustedWithoutUpgrade()
    {
        $server = $this->startServer( $this->mailboxConfig( array(
            'greeting' => '* OK [CAPABILITY IMAP4rev1 LOGINDISABLED] ready'
        ) ) );
        $imap = $this->createTransport( $server );
        try
        {
            $imap->authenticate( self::USER, self::PASSWORD );
            $this->fail( 'Expected ezcMailTransportException' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( 'LOGINDISABLED', $e->getMessage() );
        }
        $this->assertSame( array(), $server->received() );
    }

    public function testInjectedDataBeforeTheHandshakeIsRejected()
    {
        $cert = $this->selfSignedCertificate();
        $server = $this->startServer( $this->mailboxConfig( array(
            'tls' => 'starttls',
            'cert' => $cert,
            'inject_after_starttls' => '* CAPABILITY IMAP4rev1'
        ) ) );
        try
        {
            $this->createTransport( $server, array( 'startTls' => true, 'connectionOptions' => $this->tlsClientOptions( $cert ) ) );
            $this->fail( 'Expected ezcMailTransportException' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( 'before the TLS handshake', $e->getMessage() );
        }
        $this->assertSame( array(), $this->loginCommands( $server ) );
    }

    public function testCapabilityIgnoresOtherUntaggedLines()
    {
        $server = $this->startServer( $this->mailboxConfig( array(
            'capability_reply' => array( '* OK [ALERT] hello', '* CAPABILITY IMAP4rev1', '* CAPABILITY LOGINDISABLED', '{tag} OK CAPABILITY completed' ),
            'capabilities' => 'IMAP4rev1 LOGINDISABLED'
        ) ) );
        $imap = $this->createTransport( $server );
        $this->assertTrue( $imap->serverSupports( 'LOGINDISABLED' ) );
        $this->assertTrue( $imap->serverSupports( 'IMAP4rev1' ) );
    }

    public function testXoauth2IsNotAffectedByLoginDisabled()
    {
        $server = $this->startServer( $this->mailboxConfig( array( 'capabilities' => 'IMAP4rev1 LOGINDISABLED AUTH=XOAUTH2' ) ) );
        $imap = $this->createTransport( $server );
        $this->assertTrue( $imap->authenticate( self::USER, 'token', ezcMailImapTransport::AUTH_XOAUTH2 ) );
        $imap->disconnect();
        $this->assertSame( array(), $this->loginCommands( $server ) );
        $this->assertNotEmpty( array_filter( $server->received(), function ( $l ) { return strpos( $l, 'AUTHENTICATE XOAUTH2' ) !== false; } ) );
    }
}
?>
