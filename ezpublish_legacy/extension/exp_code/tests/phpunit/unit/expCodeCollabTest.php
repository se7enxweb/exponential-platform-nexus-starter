<?php
/**
 * Soft locks, the 3-way merge, the WebSocket tickets, frames and handshake, the terminal command and the redaction
 * of the transcript.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

use PHPUnit\Framework\TestCase;

class expCodeCollabTest extends TestCase
{
    public function testSoftLocks()
    {
        $path = 'design/x/templates/lock-' . bin2hex( random_bytes( 3 ) ) . '.tpl';
        $this->assertSame( array(), expCodeLocks::acquire( $path, 1001, 'Anna' ) );
        $others = expCodeLocks::acquire( $path, 1002, 'Ben' );
        $this->assertSame( array( 'Anna' ), array_column( $others, 'name' ) );
        expCodeLocks::release( $path, 1001 );
        $this->assertSame( array(), expCodeLocks::holders( $path, 1002 ) );
        // an old lock has expired
        expCodeLocks::acquire( $path, 1003, 'Cleo', time() - expCodeLocks::TTL - 5 );
        $this->assertSame( array(), expCodeLocks::holders( $path, 1002 ) );
        expCodeLocks::release( $path, 1002 );
    }

    public function testMergeCleanAndWithConflict()
    {
        $base = "a\nb\nc\nd\n";
        $clean = expCodeMerge::merge( $base, "a\nB\nc\nd\n", "a\nb\nc\nD\n" );
        $this->assertSame( "a\nB\nc\nD\n", $clean['content'] );
        $this->assertSame( 0, $clean['conflicts'] );
        $conflict = expCodeMerge::merge( $base, "a\nmine\nc\nd\n", "a\ntheirs\nc\nd\n" );
        $this->assertSame( 1, $conflict['conflicts'] );
        $this->assertStringContainsString( "<<<<<<< draft\nmine\n||||||| base\nb\n=======\ntheirs\n>>>>>>> published", $conflict['content'] );
        $this->assertCount( 3, expCodeMerge::markers( $conflict['content'] ) );
        $this->assertSame( array(), expCodeMerge::markers( $clean['content'] ) );
    }

    public function testPublishRefusesConflictMarkers()
    {
        $p = new expCodePublisher( new expCodeWorkspace( sys_get_temp_dir(), array() ), new expCodeSecrets( array(), '' ) );
        try
        {
            $p->lint( 'design/x/templates/a.tpl', "<<<<<<< draft\nx\n||||||| base\ny\n=======\nz\n>>>>>>> published\n" );
            $this->fail( 'markers published' );
        }
        catch ( expCodeException $e )
        {
            $this->assertSame( 422, $e->status() );
            $this->assertSame( 'merge', $e->payload()['problems'][0]['source'] );
        }
    }

    public function testTickets()
    {
        $cookie = 'eZSESSID=abc123';
        $t = expCodeTicket::issue( 'shell', array( 'user' => 14, 'login' => 'admin' ), 'https://admin.example.test', hash( 'sha256', $cookie ) );
        $this->assertNull( expCodeTicket::consume( $t, 'https://evil.example.test', $cookie ), 'another origin' );
        $t = expCodeTicket::issue( 'shell', array( 'user' => 14, 'login' => 'admin' ), 'https://admin.example.test', hash( 'sha256', $cookie ) );
        $this->assertNull( expCodeTicket::consume( $t, 'https://admin.example.test', 'eZSESSID=other' ), 'another session' );
        $t = expCodeTicket::issue( 'shell', array( 'user' => 14, 'login' => 'admin' ), 'https://admin.example.test', hash( 'sha256', $cookie ) );
        $ok = expCodeTicket::consume( $t, 'https://admin.example.test', 'a=b; ' . $cookie . '; c=d' );
        $this->assertSame( 'shell', $ok['kind'] );
        $this->assertSame( 14, $ok['data']['user'] );
        $this->assertNull( expCodeTicket::consume( $t, 'https://admin.example.test', $cookie ), 'used once' );
        $t = expCodeTicket::issue( 'coedit', array( 'user' => 14 ), 'https://admin.example.test', hash( 'sha256', $cookie ) );
        $this->assertNull( expCodeTicket::consume( $t, 'https://admin.example.test', $cookie, time() + expCodeTicket::TTL + 1 ), 'expired' );
        $this->assertNull( expCodeTicket::consume( '../../etc/passwd', 'https://admin.example.test', $cookie ) );
    }

    public function testFramesAndHandshake()
    {
        $payload = str_repeat( 'x', 300 );
        $mask = "\x01\x02\x03\x04";
        $masked = '';
        for ( $i = 0; $i < strlen( $payload ); $i++ )
            $masked .= $payload[$i] ^ $mask[$i % 4];
        $buf = chr( 0x82 ) . chr( 0x80 | 126 ) . pack( 'n', 300 ) . $mask . $masked . 'rest';
        $this->assertSame( array( 2, $payload ), expCodeWsServer::decodeFrame( $buf ) );
        $this->assertSame( 'rest', $buf );
        $unmasked = chr( 0x81 ) . chr( 3 ) . 'abc';
        $this->assertFalse( expCodeWsServer::decodeFrame( $unmasked ), 'client frames must be masked' );
        $partial = chr( 0x81 ) . chr( 0x85 ) . 'ab';
        $this->assertNull( expCodeWsServer::decodeFrame( $partial ) );
        $this->assertSame( chr( 0x81 ) . chr( 2 ) . 'hi', expCodeWsServer::encodeFrame( 'hi', 1 ) );
        $req = expCodeWsServer::parseRequest( "GET /shell?ticket=ab HTTP/1.1\r\nHost: x\r\nOrigin: https://a\r\nSec-WebSocket-Key: k\r\n\r\n" );
        $this->assertSame( '/shell?ticket=ab', $req['target'] );
        $this->assertSame( 'https://a', $req['headers']['origin'] );
        $this->assertNull( expCodeWsServer::parseRequest( "POST / HTTP/1.1\r\n\r\n" ) );
    }

    public function testShellCommandTakesNothingFromTheRequest()
    {
        $this->assertSame( array( 'script', '-qfec', 'stty cols 120 rows 32; exec /bin/bash -i', '/dev/null' ), expCodeWsServer::shellCommand( '/bin/bash', 120, 32, 'Linux' ) );
        $this->assertSame( array( 'script', '-qfec', 'stty cols 400 rows 5; exec /bin/sh -i', '/dev/null' ), expCodeWsServer::shellCommand( '/bin/sh', '9999; rm -rf /', -3, 'Linux' ) );
        $this->assertNull( expCodeWsServer::shellCommand( '/bin/bash; id', 80, 24, 'Linux' ) );
        $this->assertNull( expCodeWsServer::shellCommand( 'bash', 80, 24, 'Linux' ) );
        $this->assertNull( expCodeWsServer::shellCommand( '/bin/../bin/bash', 80, 24, 'Linux' ) );
        $this->assertSame( array( 'script', '-q', '/dev/null', '/bin/sh', '-i' ), expCodeWsServer::shellCommand( '/bin/sh', 80, 24, 'BSD' ) );
        $this->assertNull( expCodeWsServer::shellCommand( '/bin/sh', 80, 24, 'Windows' ) );
    }

    public function testTranscriptRedaction()
    {
        $this->assertSame( 'mysql -u root -p••••••••', expCodeWsServer::redact( 'mysql -u root -pS3cret' ) );
        $this->assertSame( 'export DB_PASSWORD=••••••••', expCodeWsServer::redact( 'export DB_PASSWORD=hunter2' ) );
        $this->assertSame( 'tool --api-key ••••••••', expCodeWsServer::redact( 'tool --api-key abc' ) );
        $this->assertSame( 'curl https://u:••••••••@host/x', expCodeWsServer::redact( 'curl https://u:pw@host/x' ) );
        $this->assertSame( 'ls -la ^C', expCodeWsServer::redact( "ls -la \x03" ) );
    }
}
