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

/**
 * Scripted POP3 server for the local transport tests.
 *
 * Usage: php fake_pop3_server.php '<json config>'
 *
 * Listens on 127.0.0.1 on a free port and serves exactly one client. The
 * first line written to stdout is "PORT <n>". When the client sends QUIT,
 * disconnects, or the parent closes this process' stdin, one more line is
 * written: a JSON object with the keys "log" (every command line received,
 * without the line ending) and "state" (the messages left on the server).
 *
 * Messages marked with DELE are only removed when the client ends the
 * session with QUIT; a dropped connection leaves them in place.
 *
 * Config keys:
 *  - greeting:     the greeting line (default "+OK fake POP3 ready"); when
 *                  "apop" is set, the timestamp <12345.678@example.com> is
 *                  appended
 *  - capabilities: array of CAPA lines (default TOP, UIDL, USER)
 *  - users:        array( user => password )
 *  - apop:         bool, accept APOP (digest = md5( timestamp . password ))
 *  - messages:     array( array( 'uid' => string, 'raw' => string ) ). Raw
 *                  messages should end with CRLF.
 *  - tls:          'none' (default), 'starttls' (accept STLS once, then
 *                  switch to TLS), 'implicit' (TLS right after accept) or
 *                  'refuse' (answer -ERR to STLS)
 *  - cert:         path of a PEM file with certificate and key, used by the
 *                  TLS modes
 *  - tokens:       array( user => token ) accepted by AUTH XOAUTH2. Setting it
 *                  adds "SASL XOAUTH2" to the CAPA lines. A mismatch is
 *                  answered with a "+" line carrying the base64 of
 *                  {"status":"401"}; the server then reads one more line (the
 *                  client's empty line) and answers with -ERR. Without
 *                  "tokens", AUTH XOAUTH2 is refused.
 *
 * The final state also holds "tls" (true when the connection was upgraded),
 * "afterTls" (the command lines received after the upgrade) and "auth_user"
 * (the user named in the last XOAUTH2 initial response, or null). The token of
 * an XOAUTH2 response is never recorded: the log shows "<redacted>" in its
 * place.
 */
class ezcMailFakePop3Session
{
    const TIMESTAMP = '<12345.678@example.com>';

    private $config;
    private $messages = array();
    private $deleted = array();
    private $log = array();
    private $client;
    private $user = null;
    private $authenticated = false;
    private $tlsActive = false;
    private $afterTls = array();
    private $authUser = null;
    private $pendingAuth = false;

    public function __construct( array $config )
    {
        $this->config = $config;
        $messages = isset( $config['messages'] ) ? array_values( $config['messages'] ) : array();
        foreach ( $messages as $message )
        {
            $this->messages[] = array( 'uid' => (string) $message['uid'], 'raw' => (string) $message['raw'] );
        }
    }

    private function tlsMode()
    {
        return isset( $this->config['tls'] ) ? $this->config['tls'] : 'none';
    }

    /**
     * Switches the client connection to TLS (server side). Returns false when
     * the handshake fails.
     */
    private function enableTls()
    {
        $result = @stream_socket_enable_crypto( $this->client, true, STREAM_CRYPTO_METHOD_TLS_SERVER );
        $this->tlsActive = ( $result === true );
        return $this->tlsActive;
    }

    public function serve()
    {
        $options = array();
        if ( $this->tlsMode() !== 'none' && isset( $this->config['cert'] ) )
        {
            $options['ssl'] = array( 'local_cert' => $this->config['cert'], 'verify_peer' => false );
        }
        $server = stream_socket_server( 'tcp://127.0.0.1:0', $errno, $errstr, STREAM_SERVER_BIND | STREAM_SERVER_LISTEN, stream_context_create( $options ) );
        if ( $server === false )
        {
            fwrite( STDOUT, "ERROR {$errstr}\n" );
            return;
        }
        $name = stream_socket_get_name( $server, false );
        fwrite( STDOUT, 'PORT ' . substr( $name, strrpos( $name, ':' ) + 1 ) . "\n" );
        fflush( STDOUT );

        $this->client = $this->waitForClient( $server );
        if ( $this->client !== null )
        {
            $this->talk();
            fclose( $this->client );
        }
        fclose( $server );
        $flags = defined( 'JSON_INVALID_UTF8_SUBSTITUTE' ) ? JSON_INVALID_UTF8_SUBSTITUTE : 0;
        fwrite( STDOUT, json_encode( array( 'log' => $this->log, 'state' => array( 'messages' => $this->messages, 'tls' => $this->tlsActive, 'afterTls' => $this->afterTls, 'auth_user' => $this->authUser ) ), $flags ) . "\n" );
        fflush( STDOUT );
    }

    private function waitForClient( $server )
    {
        $read = array( $server, STDIN );
        $write = $except = null;
        if ( stream_select( $read, $write, $except, 15 ) < 1 || in_array( $server, $read, true ) === false )
        {
            return null;
        }
        $client = stream_socket_accept( $server, 1 );
        return $client === false ? null : $client;
    }

    private function talk()
    {
        if ( $this->tlsMode() === 'implicit' && !$this->enableTls() )
        {
            return;
        }
        $greeting = isset( $this->config['greeting'] ) ? $this->config['greeting'] : '+OK fake POP3 ready';
        if ( !empty( $this->config['apop'] ) )
        {
            $greeting .= ' ' . self::TIMESTAMP;
        }
        $this->send( $greeting );
        $buffer = '';
        while ( true )
        {
            while ( ( $pos = strpos( $buffer, "\r\n" ) ) !== false )
            {
                $line = substr( $buffer, 0, $pos );
                $buffer = substr( $buffer, $pos + 2 );
                $this->log[] = preg_replace( '/^(AUTH XOAUTH2 ).+$/i', '$1<redacted>', $line );
                if ( $this->tlsActive && $this->tlsMode() === 'starttls' )
                {
                    $this->afterTls[] = end( $this->log );
                }
                if ( $this->dispatch( $line ) === false )
                {
                    return;
                }
            }
            $read = array( $this->client, STDIN );
            $write = $except = null;
            if ( stream_select( $read, $write, $except, 15 ) < 1 )
            {
                return;
            }
            if ( in_array( STDIN, $read, true ) )
            {
                if ( fread( STDIN, 1024 ) === '' || feof( STDIN ) )
                {
                    return;
                }
            }
            if ( in_array( $this->client, $read, true ) )
            {
                $data = fread( $this->client, 8192 );
                if ( $data === '' || $data === false )
                {
                    return;
                }
                $buffer .= $data;
            }
        }
    }

    private function send( $line )
    {
        fwrite( $this->client, $line . "\r\n" );
    }

    /**
     * Sends a multi-line reply: status line, dot-stuffed body, terminator.
     */
    private function sendMulti( $status, $body )
    {
        $out = $status . "\r\n";
        if ( $body !== '' )
        {
            $lines = explode( "\r\n", rtrim( $body, "\r\n" ) );
            foreach ( $lines as $line )
            {
                $out .= ( isset( $line[0] ) && $line[0] === '.' ? '.' : '' ) . $line . "\r\n";
            }
        }
        fwrite( $this->client, $out . ".\r\n" );
    }

    /**
     * Returns the zero-based index for the 1-based message number $arg, or
     * null when it does not exist or is marked deleted.
     */
    private function index( $arg )
    {
        if ( !preg_match( '/^\d+$/', (string) $arg ) )
        {
            return null;
        }
        $i = (int) $arg - 1;
        return ( isset( $this->messages[$i] ) && !isset( $this->deleted[$i] ) ) ? $i : null;
    }

    private function dispatch( $line )
    {
        if ( $this->pendingAuth )
        {
            // the client's reply to the failure challenge ends the command
            $this->pendingAuth = false;
            $this->send( '-ERR Authentication failed' );
            return true;
        }
        $parts = explode( ' ', $line );
        $command = strtoupper( $parts[0] );
        $args = array_slice( $parts, 1 );

        if ( $command === 'QUIT' )
        {
            if ( $this->authenticated )
            {
                $kept = array();
                foreach ( $this->messages as $i => $message )
                {
                    if ( !isset( $this->deleted[$i] ) )
                    {
                        $kept[] = $message;
                    }
                }
                $this->messages = $kept;
                $this->deleted = array();
            }
            $this->send( '+OK bye' );
            return false;
        }
        if ( $command === 'CAPA' )
        {
            $caps = isset( $this->config['capabilities'] ) ? $this->config['capabilities'] : array( 'TOP', 'UIDL', 'USER' );
            if ( isset( $this->config['tokens'] ) && !in_array( 'SASL XOAUTH2', $caps, true ) )
            {
                $caps[] = 'SASL XOAUTH2';
            }
            $this->sendMulti( '+OK capability list follows', implode( "\r\n", $caps ) );
            return true;
        }
        if ( $command === 'STLS' )
        {
            if ( $this->tlsMode() === 'starttls' && !$this->tlsActive && !$this->authenticated )
            {
                $this->send( '+OK Begin TLS negotiation' );
                return $this->enableTls();
            }
            $this->send( '-ERR STLS not available' );
            return true;
        }
        if ( $command === 'NOOP' )
        {
            $this->send( '+OK' );
            return true;
        }
        if ( !$this->authenticated )
        {
            $this->authorization( $command, $args );
            return true;
        }
        $this->transaction( $command, $args );
        return true;
    }

    private function authorization( $command, array $args )
    {
        $users = isset( $this->config['users'] ) ? $this->config['users'] : array();
        if ( $command === 'USER' && count( $args ) === 1 )
        {
            $this->user = $args[0];
            $this->send( '+OK' );
        }
        else if ( $command === 'PASS' && $this->user !== null )
        {
            // The password may contain spaces: take everything after "PASS ".
            $password = implode( ' ', $args );
            $ok = isset( $users[$this->user] ) && $users[$this->user] === $password;
            $this->user = null;
            $this->authenticated = $ok;
            $this->send( $ok ? '+OK logged in' : '-ERR invalid credentials' );
        }
        else if ( $command === 'AUTH' && count( $args ) >= 1 && strtoupper( $args[0] ) === 'XOAUTH2' && isset( $this->config['tokens'] ) )
        {
            $this->authXoauth2( isset( $args[1] ) ? $args[1] : '' );
        }
        else if ( $command === 'APOP' && count( $args ) === 2 && !empty( $this->config['apop'] ) )
        {
            $ok = isset( $users[$args[0]] ) && md5( self::TIMESTAMP . $users[$args[0]] ) === $args[1];
            $this->authenticated = $ok;
            $this->send( $ok ? '+OK logged in' : '-ERR invalid credentials' );
        }
        else
        {
            $this->send( '-ERR unknown command or not authenticated' );
        }
    }

    private function authXoauth2( $initialResponse )
    {
        $decoded = base64_decode( $initialResponse, true );
        $user = null;
        $token = null;
        if ( is_string( $decoded ) && preg_match( '/^user=([^\x01]*)\x01auth=Bearer ([^\x01]*)\x01\x01$/', $decoded, $m ) )
        {
            $user = $m[1];
            $token = $m[2];
            $this->authUser = $user;
        }
        if ( $user !== null && isset( $this->config['tokens'][$user] ) && $this->config['tokens'][$user] === $token )
        {
            $this->authenticated = true;
            $this->send( '+OK logged in' );
            return;
        }
        $this->pendingAuth = true;
        $this->send( '+ ' . base64_encode( '{"status":"401"}' ) );
    }

    private function transaction( $command, array $args )
    {
        $visible = array();
        foreach ( $this->messages as $i => $message )
        {
            if ( !isset( $this->deleted[$i] ) )
            {
                $visible[$i] = $message;
            }
        }

        switch ( $command )
        {
            case 'STAT':
                $size = 0;
                foreach ( $visible as $message )
                {
                    $size += strlen( $message['raw'] );
                }
                $this->send( '+OK ' . count( $visible ) . ' ' . $size );
                break;

            case 'LIST':
            case 'UIDL':
                $field = $command === 'LIST' ? 'size' : 'uid';
                $value = function ( $message ) use ( $field )
                {
                    return $field === 'size' ? strlen( $message['raw'] ) : $message['uid'];
                };
                if ( count( $args ) === 1 )
                {
                    $i = $this->index( $args[0] );
                    $i === null ? $this->send( '-ERR no such message' )
                        : $this->send( '+OK ' . ( $i + 1 ) . ' ' . $value( $this->messages[$i] ) );
                    break;
                }
                $body = array();
                foreach ( $visible as $i => $message )
                {
                    $body[] = ( $i + 1 ) . ' ' . $value( $message );
                }
                $this->sendMulti( '+OK', implode( "\r\n", $body ) );
                break;

            case 'RETR':
                $i = count( $args ) === 1 ? $this->index( $args[0] ) : null;
                $i === null ? $this->send( '-ERR no such message' )
                    : $this->sendMulti( '+OK ' . strlen( $this->messages[$i]['raw'] ) . ' octets', $this->messages[$i]['raw'] );
                break;

            case 'TOP':
                $i = count( $args ) === 2 ? $this->index( $args[0] ) : null;
                if ( $i === null || !preg_match( '/^\d+$/', $args[1] ) )
                {
                    $this->send( '-ERR no such message or bad argument' );
                    break;
                }
                $raw = $this->messages[$i]['raw'];
                $split = strpos( $raw, "\r\n\r\n" );
                $head = $split === false ? $raw : substr( $raw, 0, $split );
                $bodyLines = $split === false ? array() : explode( "\r\n", rtrim( substr( $raw, $split + 4 ), "\r\n" ) );
                $top = $head . "\r\n\r\n" . implode( "\r\n", array_slice( $bodyLines, 0, (int) $args[1] ) );
                $this->sendMulti( '+OK', $top );
                break;

            case 'DELE':
                $i = count( $args ) === 1 ? $this->index( $args[0] ) : null;
                if ( $i === null )
                {
                    $this->send( '-ERR no such message' );
                    break;
                }
                $this->deleted[$i] = true;
                $this->send( '+OK marked' );
                break;

            case 'RSET':
                $this->deleted = array();
                $this->send( '+OK' );
                break;

            default:
                $this->send( '-ERR unknown command' );
        }
    }
}

$config = isset( $argv[1] ) ? json_decode( $argv[1], true ) : array();
$session = new ezcMailFakePop3Session( is_array( $config ) ? $config : array() );
$session->serve();
