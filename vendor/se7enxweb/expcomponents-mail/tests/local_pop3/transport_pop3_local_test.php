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
 * Tests for ezcMailPop3Transport against a scripted local POP3 server.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailTransportPop3LocalTest extends ezcMailTransportPop3LocalTestCase
{
    private function parse( $set )
    {
        $parser = new ezcMailParser();
        return $parser->parseMail( $set );
    }

    public function testSmokeFetchAll()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $pop3 = $this->createTransport( $server );
        $pop3->authenticate( self::USER, self::PASSWORD );

        $mails = $this->parse( $pop3->fetchAll() );
        $this->assertCount( 2, $mails );
        $this->assertSame( 'First', $mails[0]->subject );
        $this->assertSame( 'Second', $mails[1]->subject );
        $pop3->disconnect();

        $commands = $server->commands();
        $this->assertSame( "QUIT", end( $commands ) );
    }

    public function testApopLogin()
    {
        $server = $this->startServer( $this->mailboxConfig( array( 'apop' => true ) ) );
        $pop3 = $this->createTransport( $server );
        $pop3->authenticate( self::USER, self::PASSWORD, ezcMailPop3Transport::AUTH_APOP );
        $this->assertSame( 2, count( $pop3->listMessages() ) );
        $pop3->disconnect();

        $apop = array_filter( $server->commands(), function ( $line )
        {
            return strpos( $line, 'APOP user@example.com ' ) === 0;
        } );
        $this->assertCount( 1, $apop );
    }

    public function testListMessagesReturnsSizes()
    {
        $config = $this->mailboxConfig();
        $server = $this->startServer( $config );
        $pop3 = $this->createTransport( $server );
        $pop3->authenticate( self::USER, self::PASSWORD );

        $this->assertSame(
            array( 1 => (string) strlen( $config['messages'][0]['raw'] ), 2 => (string) strlen( $config['messages'][1]['raw'] ) ),
            $pop3->listMessages()
        );
    }

    public function testListUniqueIdentifiers()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $pop3 = $this->createTransport( $server );
        $pop3->authenticate( self::USER, self::PASSWORD );

        $this->assertSame( array( 1 => 'uid-a', 2 => 'uid-b' ), $pop3->listUniqueIdentifiers() );
        $this->assertSame( array( 2 => 'uid-b' ), $pop3->listUniqueIdentifiers( 2 ) );
    }

    public function testTopReturnsHeadersAndRequestedBodyLines()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $pop3 = $this->createTransport( $server );
        $pop3->authenticate( self::USER, self::PASSWORD );

        $headersOnly = $pop3->top( 1, 0 );
        $this->assertStringContainsString( 'Subject: First', $headersOnly );
        $this->assertStringNotContainsString( 'Body one', $headersOnly );
        $this->assertStringContainsString( 'Body one', $pop3->top( 1, 1 ) );
    }

    public function testDeleteTakesEffectOnQuit()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $pop3 = $this->createTransport( $server );
        $pop3->authenticate( self::USER, self::PASSWORD );

        $pop3->delete( 1 );
        $pop3->disconnect();

        $state = $server->state();
        $this->assertCount( 1, $state['messages'] );
        $this->assertSame( 'uid-b', $state['messages'][0]['uid'] );
    }

    public function testWrongPasswordIsRejected()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $pop3 = $this->createTransport( $server );

        try
        {
            $pop3->authenticate( self::USER, 'wrong' );
            $this->fail( 'Expected ezcMailTransportException' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( 'did not accept', $e->getMessage() );
        }
    }
}
