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
 * Tests for ezcMailImapTransport against a scripted local IMAP server.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailTransportImapLocalTest extends ezcMailTransportImapLocalTestCase
{
    private function login( ezcMailImapTransport $imap, $mailbox = 'INBOX' )
    {
        $imap->authenticate( self::USER, self::PASSWORD );
        if ( $mailbox !== null )
        {
            $imap->selectMailbox( $mailbox );
        }
    }

    private function parse( $set )
    {
        $parser = new ezcMailParser();
        return $parser->parseMail( $set );
    }

    public function testSmokeFetchDeleteExpunge()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $imap = $this->createTransport( $server );
        $this->login( $imap );

        $mails = $this->parse( $imap->fetchAll() );
        $this->assertCount( 2, $mails );
        $this->assertSame( 'First', $mails[0]->subject );
        $this->assertSame( 'Second', $mails[1]->subject );

        $imap->delete( 1 );
        $imap->expunge();
        $imap->disconnect();

        $this->assertSame( array(
            'CAPABILITY', // LOGINDISABLED check before LOGIN
            'LOGIN "user@example.com" "secret-test"',
            'SELECT "INBOX"',
            'SEARCH UNDELETED',
            'FETCH 1,2 RFC822.SIZE',
            'FETCH 1 RFC822',
            'FETCH 2 RFC822',
            'STORE 1 +FLAGS (\Deleted)',
            'EXPUNGE',
            'LOGOUT'
        ), $server->commands() );

        $state = $server->state();
        $this->assertCount( 1, $state['mailboxes']['INBOX']['messages'] );
        $this->assertSame( 7, $state['mailboxes']['INBOX']['messages'][0]['uid'] );
    }

    public function testListMailboxes()
    {
        $config = $this->mailboxConfig();
        $config['mailboxes']['Archive'] = array( 'messages' => array() );
        $server = $this->startServer( $config );
        $imap = $this->createTransport( $server );
        $this->login( $imap, null );

        $this->assertSame( array( 'INBOX', 'Archive' ), $imap->listMailboxes() );
        $this->assertSame( array( 'Archive' ), $imap->listMailboxes( '', 'Arch*' ) );
    }

    public function testListMessagesReturnsSizes()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $imap = $this->createTransport( $server );
        $this->login( $imap );

        $config = $this->mailboxConfig();
        $messages = $config['mailboxes']['INBOX']['messages'];
        $this->assertSame(
            array( 1 => strlen( $messages[0]['raw'] ), 2 => strlen( $messages[1]['raw'] ) ),
            $imap->listMessages()
        );
    }

    public function testFetchByMessageNr()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $imap = $this->createTransport( $server );
        $this->login( $imap );

        $mails = $this->parse( $imap->fetchByMessageNr( 2 ) );
        $this->assertCount( 1, $mails );
        $this->assertSame( 'Second', $mails[0]->subject );
    }

    public function testSearchMailboxUnseen()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $imap = $this->createTransport( $server );
        $this->login( $imap );

        $mails = $this->parse( $imap->searchMailbox( 'UNSEEN' ) );
        $this->assertCount( 1, $mails );
        $this->assertSame( 'Second', $mails[0]->subject );
    }

    public function testListUniqueIdentifiers()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $imap = $this->createTransport( $server );
        $this->login( $imap );

        $this->assertSame( array( 1 => '4', 2 => '7' ), $imap->listUniqueIdentifiers() );
        $this->assertSame( array( 2 => '7' ), $imap->listUniqueIdentifiers( 2 ) );
    }

    public function testSetFlagAndFetchFlags()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $imap = $this->createTransport( $server );
        $this->login( $imap );

        $imap->setFlag( '2', 'FLAGGED' );
        $this->assertSame( array( 1 => array( '\Seen' ), 2 => array( '\FLAGGED' ) ), $imap->fetchFlags( array( 1, 2 ) ) );
        $imap->disconnect();

        $state = $server->state();
        $this->assertSame( array( '\FLAGGED' ), $state['mailboxes']['INBOX']['messages'][1]['flags'] );
    }

    public function testStatus()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $imap = $this->createTransport( $server );
        $this->login( $imap );

        $imap->status( $numMessages, $sizeMessages, $recent, $unseen );
        $this->assertSame( 2, $numMessages );
        $this->assertSame( 0, $recent );
        $this->assertSame( 1, $unseen );
        $this->assertSame( array_sum( $imap->listMessages() ), $sizeMessages );
    }

    public function testWrongPasswordIsRejected()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $imap = $this->createTransport( $server );

        try
        {
            $imap->authenticate( self::USER, 'wrong' );
            $this->fail( 'Expected ezcMailTransportException' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( 'did not accept the username and/or password', $e->getMessage() );
        }
    }

    public function testFetchByUid()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $imap = $this->createTransport( $server, array( 'uidReferencing' => true ) );
        $this->login( $imap );

        $mails = $this->parse( $imap->fetchByMessageNr( 7 ) );
        $this->assertCount( 1, $mails );
        $this->assertSame( 'Second', $mails[0]->subject );
        $imap->disconnect();

        $this->assertContains( 'UID FETCH 7 RFC822', $server->commands() );
    }

    public function testDeleteByUid()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $imap = $this->createTransport( $server, array( 'uidReferencing' => true ) );
        $this->login( $imap );

        $imap->delete( 4 );
        $imap->expunge();
        $imap->disconnect();

        $this->assertContains( 'UID STORE 4 +FLAGS (\Deleted)', $server->commands() );
        $state = $server->state();
        $this->assertCount( 1, $state['mailboxes']['INBOX']['messages'] );
        $this->assertSame( 7, $state['mailboxes']['INBOX']['messages'][0]['uid'] );
    }

    public function testSizesAndFlagsByUid()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $imap = $this->createTransport( $server, array( 'uidReferencing' => true ) );
        $this->login( $imap );

        $this->assertSame( array( 4, 7 ), array_keys( $imap->fetchSizes( array( 4, 7 ) ) ) );
        $this->assertSame( array( 7 => array( '' ) ), $imap->fetchFlags( array( 7 ) ) );
    }
}
