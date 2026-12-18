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
 * Tests for mailbox names on the wire of ezcMailImapTransport.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailTransportImapMailboxNameTest extends ezcMailTransportImapLocalTestCase
{
    private function login( array $config )
    {
        $server = $this->startServer( $config );
        $imap = $this->createTransport( $server );
        $imap->authenticate( self::USER, self::PASSWORD );
        return array( $server, $imap );
    }

    private function box()
    {
        return array( 'uidvalidity' => 5, 'uidnext' => 1, 'messages' => array() );
    }

    public function testNameWithQuote()
    {
        $config = $this->mailboxConfig();
        $config['mailboxes']['Reports "2026"'] = $this->box();
        list( $server, $imap ) = $this->login( $config );

        $imap->selectMailbox( 'Reports "2026"' );

        $this->assertContains( 'SELECT "Reports \"2026\""', $server->commands() );
    }

    public function testNonAsciiName()
    {
        list( $server, $imap ) = $this->login( $this->mailboxConfig() );

        $imap->createMailbox( 'Entwürfe' );
        $imap->selectMailbox( 'Entwürfe' );
        $imap->selectMailbox( 'INBOX' );
        $imap->renameMailbox( 'Entwürfe', 'Entwürfe & Notizen' );
        $imap->deleteMailbox( 'Entwürfe & Notizen' );

        $commands = $server->commands();
        $this->assertContains( 'CREATE "Entw&APw-rfe"', $commands );
        $this->assertContains( 'SELECT "Entw&APw-rfe"', $commands );
        $this->assertContains( 'RENAME "Entw&APw-rfe" "Entw&APw-rfe &- Notizen"', $commands );
        $this->assertContains( 'DELETE "Entw&APw-rfe &- Notizen"', $commands );
        $this->assertArrayNotHasKey( 'Entwürfe', $server->state()['mailboxes'] );
    }

    public function testListingDecodes()
    {
        $config = $this->mailboxConfig();
        $config['mailboxes']['Entwürfe'] = $this->box();
        $config['mailboxes']['A & "B"'] = $this->box();
        list( $server, $imap ) = $this->login( $config );

        $list = $imap->listMailboxes( '', '*' );

        $this->assertContains( 'Entwürfe', $list );
        $this->assertContains( 'A & "B"', $list );
        $this->assertContains( 'LIST "" "*"', $server->commands() );
    }

    public function testListingWithNilDelimiterAndEscapes()
    {
        $config = $this->mailboxConfig( array( 'delimiter' => 'NIL' ) );
        $config['mailboxes']['a\\b "c" d'] = $this->box();
        list( $server, $imap ) = $this->login( $config );

        $list = $imap->listMailboxes( '', '*' );

        $this->assertContains( 'INBOX', $list );
        $this->assertContains( 'a\\b "c" d', $list );
    }

    public function testCopyMoveAndAppendToNonAsciiMailbox()
    {
        $config = $this->mailboxConfig();
        $config['mailboxes']['Entwürfe'] = $this->box();
        list( $server, $imap ) = $this->login( $config );
        $imap->selectMailbox( 'INBOX' );

        $imap->copyMessages( '1', 'Entwürfe' );
        $imap->moveMessages( '2', 'Entwürfe' );
        $imap->append( 'Entwürfe', $this->rawMessage( 'Third', 'Body three' ), array( 'Seen' ) );

        $commands = $server->commands();
        $this->assertContains( 'COPY 1 "Entw&APw-rfe"', $commands );
        $this->assertContains( 'MOVE 2 "Entw&APw-rfe"', $commands );
        $this->assertCount( 1, preg_grep( '/^APPEND "Entw&APw-rfe" \(\\\\Seen\) \{\d+\}$/i', $commands ), implode( ' | ', $commands ) );
        $state = $server->state();
        $this->assertCount( 3, $state['mailboxes']['Entwürfe']['messages'] );
    }

    public function testAsciiNamesAreSentAsBefore()
    {
        $config = $this->mailboxConfig();
        $config['mailboxes']['Archive'] = $this->box();
        list( $server, $imap ) = $this->login( $config );

        $imap->selectMailbox( 'INBOX' );
        $imap->copyMessages( '1', 'Archive' );
        $imap->createMailbox( 'Work' );

        $commands = $server->commands();
        $this->assertContains( 'SELECT "INBOX"', $commands );
        $this->assertContains( 'COPY 1 "Archive"', $commands );
        $this->assertContains( 'CREATE "Work"', $commands );
    }
}
