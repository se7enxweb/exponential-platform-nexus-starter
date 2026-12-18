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
 * Tests the stream context and the TLS upgrade of ezcMailTransportConnection
 * against the scripted IMAP server.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailTransportConnectionTlsTest extends ezcMailTransportImapLocalTestCase
{
    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( __CLASS__ );
    }

    public function testVerifiedImplicitTls()
    {
        $cert = $this->selfSignedCertificate();
        $server = $this->startServer( $this->mailboxConfig( array( 'tls' => 'implicit', 'cert' => $cert ) ) );
        $options = new ezcMailTransportOptions();
        $options->ssl = true;
        $options->timeout = 5;
        $options->connectionOptions = $this->tlsClientOptions( $cert );
        $connection = new ezcMailTransportConnection( '127.0.0.1', $server->port, $options );
        $this->assertSame( '* OK fake IMAP ready', $connection->getLine( true ) );
        $connection->sendData( 'a1 NOOP' );
        $this->assertSame( 'a1 OK NOOP completed', $connection->getLine( true ) );
        $connection->close();
        $this->assertTrue( $server->state()['tls'] );
        $this->assertSame( array( 'a1 NOOP' ), $server->received() );
    }

    public function testWrongPeerName()
    {
        $cert = $this->selfSignedCertificate();
        $server = $this->startServer( $this->mailboxConfig( array( 'tls' => 'implicit', 'cert' => $cert ) ) );
        $options = new ezcMailTransportOptions();
        $options->ssl = true;
        $options->timeout = 5;
        $options->connectionOptions = array( 'ssl' => array( 'cafile' => $cert, 'peer_name' => 'other.invalid' ) );
        try
        {
            new ezcMailTransportConnection( '127.0.0.1', $server->port, $options );
            $this->fail( 'Expected ezcMailTransportException' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( "127.0.0.1:{$server->port}", $e->getMessage() );
        }
        $this->assertSame( array(), $server->received() );
    }

    public function testNoContext()
    {
        $server = $this->startServer( $this->mailboxConfig() );
        $options = new ezcMailTransportOptions();
        $options->timeout = 5;
        $connection = new ezcMailTransportConnection( '127.0.0.1', $server->port, $options );
        $this->assertSame( '* OK fake IMAP ready', $connection->getLine( true ) );
        $connection->sendData( 'a1 NOOP' );
        $this->assertSame( 'a1 OK NOOP completed', $connection->getLine( true ) );
        $connection->close();
        $this->assertSame( array( 'a1 NOOP' ), $server->received() );
        $this->assertFalse( $server->state()['tls'] );
    }

    public function testEnableCryptoUpgradesPlainConnection()
    {
        $cert = $this->selfSignedCertificate();
        $server = $this->startServer( $this->mailboxConfig( array( 'tls' => 'starttls', 'cert' => $cert ) ) );
        $options = new ezcMailTransportOptions();
        $options->timeout = 5;
        $options->connectionOptions = $this->tlsClientOptions( $cert );
        $connection = new ezcMailTransportConnection( '127.0.0.1', $server->port, $options );
        $connection->getLine( true );
        $connection->sendData( 'a1 STARTTLS' );
        $this->assertSame( 'a1 OK Begin TLS negotiation now', $connection->getLine( true ) );
        $connection->enableCrypto();
        $connection->sendData( 'a2 NOOP' );
        $this->assertSame( 'a2 OK NOOP completed', $connection->getLine( true ) );
        $connection->close();
        $this->assertTrue( $server->state()['tls'] );
        $this->assertSame( array( 'a2 NOOP' ), $server->state()['afterTls'] );
    }

    public function testEnableCryptoFailureNamesServerAndPort()
    {
        $cert = $this->selfSignedCertificate();
        $server = $this->startServer( $this->mailboxConfig( array( 'tls' => 'starttls', 'cert' => $cert ) ) );
        $options = new ezcMailTransportOptions();
        $options->timeout = 5;
        $options->connectionOptions = array( 'ssl' => array( 'cafile' => $cert, 'peer_name' => 'other.invalid' ) );
        $connection = new ezcMailTransportConnection( '127.0.0.1', $server->port, $options );
        $connection->getLine( true );
        $connection->sendData( 'a1 STARTTLS' );
        $connection->getLine( true );
        try
        {
            $connection->enableCrypto();
            $this->fail( 'Expected ezcMailTransportException' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( "Could not start TLS on the connection to 127.0.0.1:{$server->port}.", $e->getMessage() );
        }
        $connection->close();
    }
}
?>
