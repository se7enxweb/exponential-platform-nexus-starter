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
 * Tests the XOAUTH2 authentication of ezcMailImapTransport against the
 * scripted IMAP server.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailTransportImapXoauth2Test extends ezcMailTransportImapLocalTestCase
{
    const TOKEN = 'tok-test-123';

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

    // Scenario: IMAP accepted and rejected (accepted)
    public function testAcceptedToken()
    {
        $server = $this->startServer( $this->mailboxConfig( array( 'tokens' => array( self::USER => self::TOKEN ) ) ) );
        $imap = $this->createTransport( $server );
        $this->assertTrue( $imap->authenticate( self::USER, self::TOKEN, ezcMailImapTransport::AUTH_XOAUTH2 ) );
        $imap->selectMailbox( 'INBOX' );
        $set = $imap->fetchAll();
        $this->assertCount( 2, $set->getMessageNumbers() );
        $parser = new ezcMailParser();
        $mails = $parser->parseMail( $set );
        $this->assertSame( 'First', $mails[0]->subject );
        $imap->disconnect();
        $this->assertSame( array(), $this->loginCommands( $server ) );
        $this->assertSame( self::USER, $server->state()['auth_user'] );
        $this->assertStringNotContainsString( self::TOKEN, implode( "\n", $server->received() ) );
    }

    // Scenario: Rejected token with challenge
    public function testRejectedTokenAnswersTheChallengeWithAnEmptyLine()
    {
        $server = $this->startServer( $this->mailboxConfig( array( 'tokens' => array( self::USER => 'another-token' ) ) ) );
        $imap = $this->createTransport( $server );
        try
        {
            $imap->authenticate( self::USER, self::TOKEN, ezcMailImapTransport::AUTH_XOAUTH2 );
            $this->fail( 'Expected ezcMailTransportException' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( 'AUTHENTICATE failed', $e->getMessage() );
            $this->assertStringNotContainsString( self::TOKEN, $e->getMessage() );
        }
        $received = $server->received();
        $index = null;
        foreach ( $received as $i => $line )
        {
            if ( strpos( $line, ' AUTHENTICATE XOAUTH2 ' ) !== false )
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

    public function testMechanismNotAnnounced()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $imap = $this->createTransport( $server );
        try
        {
            $imap->authenticate( self::USER, self::TOKEN, ezcMailImapTransport::AUTH_XOAUTH2 );
            $this->fail( 'Expected ezcMailTransportException' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( 'Unsupported mechanism', $e->getMessage() );
            $this->assertStringNotContainsString( self::TOKEN, $e->getMessage() );
        }
        $this->assertSame( array(), $this->loginCommands( $server ) );
    }
}
