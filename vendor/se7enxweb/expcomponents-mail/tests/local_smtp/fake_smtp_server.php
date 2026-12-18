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

/*
 * A minimal SMTP server for the tests in this directory. It is started as a
 * separate process by ezcMailFakeSmtpServer, listens on a random local port,
 * accepts exactly one connection and records everything it receives.
 *
 * Usage: php fake_smtp_server.php <base64 encoded JSON configuration>
 *
 * Configuration keys:
 *  - ehlo:     reply to EHLO (default: "250 localhost")
 *  - helo:     reply to HELO (default: "250 localhost")
 *  - tls:      answer STARTTLS with 220 and switch the connection to TLS,
 *              with a self-signed certificate made at start (default: false;
 *              without it STARTTLS gets the next "sequence" reply)
 *  - ehlo_tls: reply to EHLO once TLS is on (default: the "ehlo" reply)
 *  - sequence: replies used, in order, for AUTH commands and for every line
 *              which is not a known SMTP command (e.g. AUTH continuation
 *              lines)
 *  - refuse_rcpt: list of substrings; a RCPT line containing one of them is
 *              answered with "550 No such user"
 *
 * Like many real servers, the end of the DATA section is detected on a line
 * consisting of a single dot, whatever line ending follows it.
 *
 * The first line written to STDOUT is "PORT <port>". When the connection is
 * closed, a JSON array with the received commands and data lines follows.
 */

$config = json_decode( base64_decode( $argv[1] ), true );
$config += array( 'ehlo' => '250 localhost', 'helo' => '250 localhost', 'sequence' => array(), 'tls' => false, 'refuse_rcpt' => array() );
$config += array( 'ehlo_tls' => $config['ehlo'] );

$certificate = null;
if ( $config['tls'] )
{
    // A throwaway self-signed certificate, removed when the server ends
    // SHA-256: hosts with a strict crypto policy refuse the SHA-1 default
    $options = array( 'private_key_bits' => 2048, 'private_key_type' => OPENSSL_KEYTYPE_RSA, 'digest_alg' => 'sha256' );
    $key = openssl_pkey_new( $options );
    $csr = openssl_csr_new( array( 'commonName' => 'localhost' ), $key, $options );
    $x509 = openssl_csr_sign( $csr, null, $key, 1, $options );
    openssl_x509_export( $x509, $pem );
    openssl_pkey_export( $key, $pemKey );
    $certificate = tempnam( sys_get_temp_dir(), 'ezc_mail_fake_smtp_' );
    file_put_contents( $certificate, $pem . $pemKey );
    register_shutdown_function( function () use ( $certificate )
    {
        @unlink( $certificate );
    } );
}
$encrypted = false;

$server = stream_socket_server( 'tcp://127.0.0.1:0', $errno, $errstr );
if ( $server === false )
{
    fwrite( STDERR, "Could not start server: {$errstr}\n" );
    exit( 1 );
}
$name = stream_socket_get_name( $server, false );
fwrite( STDOUT, 'PORT ' . substr( $name, strrpos( $name, ':' ) + 1 ) . "\n" );
fflush( STDOUT );

$connection = @stream_socket_accept( $server, 10 );
if ( $connection === false )
{
    exit( 1 );
}
stream_set_timeout( $connection, 10 );

$log = array();
$reply = function ( $text ) use ( $connection )
{
    fwrite( $connection, str_replace( "\n", "\r\n", $text ) . "\r\n" );
};

$reply( '220 localhost ESMTP fake' );
$inData = false;
while ( ( $line = fgets( $connection ) ) !== false )
{
    if ( $inData )
    {
        if ( rtrim( $line, "\r\n" ) === '.' )
        {
            $inData = false;
            $log[] = array( 'end-of-data', $line );
            $reply( '250 OK queued' );
        }
        else
        {
            $log[] = array( 'data', $line );
        }
        continue;
    }

    $log[] = array( 'command', $line );
    $command = strtoupper( (string) strtok( rtrim( $line, "\r\n" ), ' :' ) );
    switch ( $command )
    {
        case 'EHLO':
            $reply( $encrypted ? $config['ehlo_tls'] : $config['ehlo'] );
            break;

        case 'STARTTLS':
            if ( $certificate === null || $encrypted )
            {
                $reply( count( $config['sequence'] ) ? array_shift( $config['sequence'] ) : '502 Unexpected' );
                break;
            }
            $reply( '220 Ready to start TLS' );
            stream_context_set_option( $connection, 'ssl', 'local_cert', $certificate );
            stream_context_set_option( $connection, 'ssl', 'verify_peer', false );
            $handshake = @stream_socket_enable_crypto( $connection, true, STREAM_CRYPTO_METHOD_TLS_SERVER );
            // the certificate is loaded; a server stopped by a signal runs no
            // shutdown function, so it goes now
            @unlink( $certificate );
            if ( !$handshake )
            {
                $error = error_get_last();
                $log[] = array( 'tls-failed', ( $error ? $error['message'] : '' ) . ' ' . (string) openssl_error_string() );
                break 2;
            }
            $encrypted = true;
            $log[] = array( 'tls', '' );
            break;

        case 'HELO':
            $reply( $config['helo'] );
            break;

        case 'RCPT':
            foreach ( $config['refuse_rcpt'] as $needle )
            {
                if ( strpos( $line, $needle ) !== false )
                {
                    $reply( '550 No such user' );
                    break 2;
                }
            }
            $reply( '250 OK' );
            break;

        case 'MAIL':
        case 'RSET':
        case 'NOOP':
            $reply( '250 OK' );
            break;

        case 'DATA':
            $inData = true;
            $reply( '354 Go ahead' );
            break;

        case 'QUIT':
            $reply( '221 Bye' );
            break 2;

        default:
            $reply( count( $config['sequence'] ) ? array_shift( $config['sequence'] ) : '502 Unexpected' );
            break;
    }
}
fclose( $connection );

fwrite( STDOUT, json_encode( $log ) . "\n" );
?>
