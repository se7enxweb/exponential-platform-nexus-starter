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
 * Scripted IMAP server for the local transport tests.
 *
 * Usage: php fake_imap_server.php '<json config>'
 *
 * Listens on 127.0.0.1 on a free port and serves exactly one client. The
 * first line written to stdout is "PORT <n>". When the client sends LOGOUT,
 * disconnects, or the parent closes this process' stdin, one more line is
 * written: a JSON object with the keys "log" (every command line received,
 * without the line ending) and "state" (the mailboxes with UIDs, flags and
 * raw messages as they are at that moment).
 *
 * Config keys:
 *  - greeting:     the greeting line (default "* OK fake IMAP ready")
 *  - capabilities: the capability string (default "IMAP4rev1 UIDPLUS MOVE")
 *  - selectLines: extra untagged lines sent in response to SELECT/EXAMINE
 *  - users:        array( user => password ) accepted by LOGIN
 *  - mailboxes:    array( name => array( 'uidvalidity' => int, 'uidnext' => int,
 *                  'messages' => array( array( 'uid' => int, 'flags' => array,
 *                  'raw' => string ) ) ) ). Raw messages should end with CRLF.
 *  - sequence:     array of reply lines, one entry used per unknown command;
 *                  "{tag}" is replaced by the command tag
 *  - tls:          'none' (default), 'starttls' (accept STARTTLS once, then
 *                  switch to TLS), 'implicit' (TLS right after accept) or
 *                  'refuse' (answer NO to STARTTLS)
 *  - cert:         path of a PEM file with certificate and key, used by the
 *                  TLS modes
 *  - capability_reply: array of raw reply lines sent for CAPABILITY instead of
 *                  the default ("{tag}" is replaced by the command tag)
 *  - capabilities_plain: the capability string announced before a STARTTLS
 *                  upgrade (default: the value of "capabilities")
 *  - tokens:       array( user => token ) accepted by AUTHENTICATE XOAUTH2.
 *                  Setting it adds AUTH=XOAUTH2 to the announced capabilities.
 *                  A mismatch is answered with a "+" line carrying the base64
 *                  of {"status":"401"}; the server then reads one more line
 *                  (the client's empty line) and answers the command with NO.
 *                  Without "tokens", AUTHENTICATE XOAUTH2 is accepted for any
 *                  token only when the capabilities announce AUTH=XOAUTH2,
 *                  and refused with NO otherwise.
 *
 * The final state also holds "tls" (true when the connection was upgraded),
 * "afterTls" (the command lines received after the upgrade) and "auth_user"
 * (the user named in the last XOAUTH2 initial response, or null). The token of
 * an XOAUTH2 response is never recorded: the log shows "<redacted>" in its
 * place.
 *
 * Mailbox names in commands are unquoted and decoded from modified UTF-7;
 * the log keeps the raw command, the state holds the decoded names.
 */
class ezcMailFakeImapSession
{
    private $config;
    private $mailboxes = array();
    private $log = array();
    private $user = null;
    private $selected = null;
    private $literal = null;
    private $readOnly = false;
    private $client;
    private $sequence;
    private $capabilities;
    private $tlsActive = false;
    private $afterTls = array();
    private $authUser = null;
    private $pendingAuthTag = null;

    public function __construct( array $config )
    {
        $this->config = $config;
        $this->capabilities = isset( $config['capabilities'] ) ? $config['capabilities'] : 'IMAP4rev1 UIDPLUS MOVE';
        if ( $this->tlsMode() === 'starttls' && isset( $config['capabilities_plain'] ) )
        {
            $this->capabilities = $config['capabilities_plain'];
        }
        $this->capabilities = $this->withXoauth2( $this->capabilities );
        $this->sequence = isset( $config['sequence'] ) ? array_values( $config['sequence'] ) : array();
        $mailboxes = isset( $config['mailboxes'] ) ? $config['mailboxes'] : array();
        foreach ( $mailboxes as $name => $mailbox )
        {
            $messages = isset( $mailbox['messages'] ) ? array_values( $mailbox['messages'] ) : array();
            $max = 0;
            foreach ( $messages as $i => $message )
            {
                $messages[$i]['flags'] = isset( $message['flags'] ) ? array_values( $message['flags'] ) : array();
                $max = max( $max, (int) $message['uid'] );
            }
            $this->mailboxes[(string) $name] = array(
                'uidvalidity' => isset( $mailbox['uidvalidity'] ) ? (int) $mailbox['uidvalidity'] : 1,
                'uidnext' => isset( $mailbox['uidnext'] ) ? (int) $mailbox['uidnext'] : $max + 1,
                'messages' => $messages
            );
        }
    }

    /**
     * Adds AUTH=XOAUTH2 to $capabilities when "tokens" is configured.
     */
    private function withXoauth2( $capabilities )
    {
        if ( isset( $this->config['tokens'] ) && !$this->has( 'AUTH=XOAUTH2', $capabilities ) )
        {
            $capabilities .= ' AUTH=XOAUTH2';
        }
        return $capabilities;
    }

    private function tlsMode()
    {
        return isset( $this->config['tls'] ) ? $this->config['tls'] : 'none';
    }

    /**
     * Switches the client connection to TLS (server side). Returns false when
     * the handshake fails, for example because the client rejected the
     * certificate.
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
        fwrite( STDOUT, json_encode( array( 'log' => $this->log, 'state' => $this->state() ), $flags ) . "\n" );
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
        $greeting = isset( $this->config['greeting'] ) ? $this->config['greeting'] : '* OK fake IMAP ready';
        $this->send( $greeting );
        $buffer = '';
        while ( true )
        {
            while ( $this->literal !== null )
            {
                $need = $this->literal['size'] + 2;
                if ( strlen( $buffer ) < $need )
                {
                    break;
                }
                $this->finishAppend( substr( $buffer, 0, $this->literal['size'] ) );
                $buffer = substr( $buffer, $need );
            }
            while ( $this->literal === null && ( $pos = strpos( $buffer, "\r\n" ) ) !== false )
            {
                $line = substr( $buffer, 0, $pos );
                $buffer = substr( $buffer, $pos + 2 );
                $this->log[] = preg_replace( '/^(\S+ AUTHENTICATE XOAUTH2 ).+$/i', '$1<redacted>', $line );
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
     * Handles one command line. Returns false after LOGOUT.
     */
    private function dispatch( $line )
    {
        if ( $this->pendingAuthTag !== null )
        {
            // the client's reply to the failure challenge ends the command
            $tag = $this->pendingAuthTag;
            $this->pendingAuthTag = null;
            $this->send( "{$tag} NO AUTHENTICATE failed" );
            return true;
        }
        if ( !preg_match( '/^(\S+) (\S+)(?: (.*))?$/', $line, $m ) )
        {
            $this->send( '* BAD Malformed command' );
            return true;
        }
        $tag = $m[1];
        $command = strtoupper( $m[2] );
        $args = $this->tokenize( isset( $m[3] ) ? $m[3] : '' );
        $uid = false;
        if ( $command === 'UID' && count( $args ) > 0 )
        {
            $uid = true;
            $command = strtoupper( array_shift( $args ) );
        }

        switch ( $command )
        {
            case 'CAPABILITY':
                if ( isset( $this->config['capability_reply'] ) )
                {
                    foreach ( $this->config['capability_reply'] as $line )
                    {
                        $this->send( str_replace( '{tag}', $tag, $line ) );
                    }
                    break;
                }
                $this->send( "* CAPABILITY {$this->capabilities}" );
                $this->send( "{$tag} OK CAPABILITY completed" );
                break;
            case 'NOOP':
                $this->send( "{$tag} OK NOOP completed" );
                break;
            case 'STARTTLS':
                if ( $this->tlsMode() === 'starttls' && !$this->tlsActive )
                {
                    $this->send( "{$tag} OK Begin TLS negotiation now"
                        . ( isset( $this->config['inject_after_starttls'] ) ? "\r\n" . $this->config['inject_after_starttls'] : '' ) );
                    if ( !$this->enableTls() )
                    {
                        return false;
                    }
                    if ( isset( $this->config['capabilities'] ) )
                    {
                        $this->capabilities = $this->withXoauth2( $this->config['capabilities'] );
                    }
                }
                else
                {
                    $this->send( "{$tag} NO STARTTLS not available" );
                }
                break;
            case 'LOGOUT':
                $this->send( '* BYE fake IMAP logging out' );
                $this->send( "{$tag} OK LOGOUT completed" );
                return false;
            case 'LOGIN':
                $this->cmdLogin( $tag, $args );
                break;
            case 'AUTHENTICATE':
                $this->cmdAuthenticate( $tag, $args );
                break;
            default:
                $this->dispatchAuthenticated( $tag, $command, $uid, $args );
        }
        return true;
    }

    private function dispatchAuthenticated( $tag, $command, $uid, array $args )
    {
        $known = array( 'LIST', 'SELECT', 'EXAMINE', 'CREATE', 'DELETE', 'RENAME', 'SEARCH', 'FETCH', 'STORE',
                        'COPY', 'MOVE', 'EXPUNGE', 'APPEND' );
        if ( !in_array( $command, $known, true ) || ( $uid && !in_array( $command, array( 'SEARCH', 'FETCH', 'STORE', 'COPY', 'MOVE', 'EXPUNGE' ), true ) ) )
        {
            if ( count( $this->sequence ) > 0 )
            {
                $this->send( str_replace( '{tag}', $tag, array_shift( $this->sequence ) ) );
            }
            else
            {
                $this->send( "{$tag} BAD Unknown command" );
            }
            return;
        }
        if ( $this->user === null )
        {
            $this->send( "{$tag} NO Not authenticated" );
            return;
        }
        $needsSelected = array( 'SEARCH', 'FETCH', 'STORE', 'COPY', 'MOVE', 'EXPUNGE' );
        if ( in_array( $command, $needsSelected, true ) && $this->selected === null )
        {
            $this->send( "{$tag} BAD No mailbox selected" );
            return;
        }
        if ( ( $command === 'MOVE' && !$this->has( 'MOVE' ) ) ||
             ( $command === 'EXPUNGE' && $uid && !$this->has( 'UIDPLUS' ) ) )
        {
            $this->send( "{$tag} BAD Command not supported" );
            return;
        }
        $method = 'cmd' . ucfirst( strtolower( $command ) );
        $this->$method( $tag, $uid, $args );
    }

    private function has( $capability, $capabilities = null )
    {
        $capabilities = $capabilities === null ? $this->capabilities : $capabilities;
        return in_array( $capability, explode( ' ', strtoupper( $capabilities ) ), true );
    }

    private function cmdAuthenticate( $tag, array $args )
    {
        if ( count( $args ) < 1 || strtoupper( $args[0] ) !== 'XOAUTH2' )
        {
            $this->send( "{$tag} NO Unsupported mechanism" );
            return;
        }
        if ( !isset( $this->config['tokens'] ) )
        {
            if ( $this->has( 'AUTH=XOAUTH2' ) )
            {
                $this->user = 'xoauth2';
                $this->send( "{$tag} OK AUTHENTICATE completed" );
            }
            else
            {
                $this->send( "{$tag} NO Unsupported mechanism" );
            }
            return;
        }
        $decoded = isset( $args[1] ) ? base64_decode( $args[1], true ) : false;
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
            $this->user = $user;
            $this->send( "{$tag} OK AUTHENTICATE completed" );
            return;
        }
        $this->pendingAuthTag = $tag;
        $this->send( '+ ' . base64_encode( '{"status":"401"}' ) );
    }

    private function cmdLogin( $tag, array $args )
    {
        $users = isset( $this->config['users'] ) ? $this->config['users'] : array();
        if ( count( $args ) === 2 && isset( $users[$args[0]] ) && $users[$args[0]] === $args[1] )
        {
            $this->user = $args[0];
            $this->send( "{$tag} OK LOGIN completed" );
        }
        else
        {
            $this->send( "{$tag} NO [AUTHENTICATIONFAILED] Invalid credentials" );
        }
    }

    private function cmdList( $tag, $uid, array $args )
    {
        $reference = isset( $args[0] ) ? $args[0] : '';
        $pattern = isset( $args[1] ) ? $args[1] : '*';
        $regex = '/^' . str_replace( array( '\*', '%' ), array( '.*', '[^\/]*' ), preg_quote( $reference . $pattern, '/' ) ) . '$/';
        foreach ( array_keys( $this->mailboxes ) as $name )
        {
            if ( preg_match( $regex, $name ) )
            {
                $this->send( "* LIST (\\HasNoChildren) " . ( isset( $this->config['delimiter'] ) ? $this->config['delimiter'] : '"/"' ) . " " . $this->quoteName( $name ) );
            }
        }
        $this->send( "{$tag} OK LIST completed" );
    }

    private function cmdSelect( $tag, $uid, array $args, $readOnly = false )
    {
        $name = isset( $args[0] ) ? $this->decodeName( $args[0] ) : '';
        if ( !isset( $this->mailboxes[$name] ) )
        {
            $this->selected = null;
            $this->send( "{$tag} NO Mailbox does not exist" );
            return;
        }
        $this->selected = $name;
        $this->readOnly = $readOnly;
        $mailbox = $this->mailboxes[$name];
        $this->send( '* FLAGS (\Answered \Flagged \Deleted \Seen \Draft)' );
        foreach ( isset( $this->config['selectLines'] ) ? $this->config['selectLines'] : array() as $line )
        {
            $this->send( $line );
        }
        $this->send( '* ' . count( $mailbox['messages'] ) . ' EXISTS' );
        $this->send( '* 0 RECENT' );
        $this->send( "* OK [UIDVALIDITY {$mailbox['uidvalidity']}] UIDs valid" );
        $this->send( "* OK [UIDNEXT {$mailbox['uidnext']}] Predicted next UID" );
        $this->send( $tag . ( $readOnly ? ' OK [READ-ONLY] EXAMINE completed' : ' OK [READ-WRITE] SELECT completed' ) );
    }

    private function cmdExamine( $tag, $uid, array $args )
    {
        $this->cmdSelect( $tag, $uid, $args, true );
    }

    private function cmdCreate( $tag, $uid, array $args )
    {
        $name = isset( $args[0] ) ? $this->decodeName( $args[0] ) : '';
        if ( $name === '' || isset( $this->mailboxes[$name] ) )
        {
            $this->send( "{$tag} NO Cannot create mailbox" );
            return;
        }
        $this->mailboxes[$name] = array( 'uidvalidity' => time(), 'uidnext' => 1, 'messages' => array() );
        $this->send( "{$tag} OK CREATE completed" );
    }

    private function cmdDelete( $tag, $uid, array $args )
    {
        $name = isset( $args[0] ) ? $this->decodeName( $args[0] ) : '';
        if ( strtoupper( $name ) === 'INBOX' || !isset( $this->mailboxes[$name] ) )
        {
            $this->send( "{$tag} NO Cannot delete mailbox" );
            return;
        }
        unset( $this->mailboxes[$name] );
        if ( $this->selected === $name )
        {
            $this->selected = null;
        }
        $this->send( "{$tag} OK DELETE completed" );
    }

    private function cmdRename( $tag, $uid, array $args )
    {
        $from = isset( $args[0] ) ? $this->decodeName( $args[0] ) : '';
        $to = isset( $args[1] ) ? $this->decodeName( $args[1] ) : '';
        if ( !isset( $this->mailboxes[$from] ) || $to === '' || isset( $this->mailboxes[$to] ) )
        {
            $this->send( "{$tag} NO Cannot rename mailbox" );
            return;
        }
        $this->mailboxes[$to] = $this->mailboxes[$from];
        unset( $this->mailboxes[$from] );
        if ( $this->selected === $from )
        {
            $this->selected = $to;
        }
        $this->send( "{$tag} OK RENAME completed" );
    }

    private function cmdAppend( $tag, $uid, array $args )
    {
        $name = isset( $args[0] ) ? $this->decodeName( $args[0] ) : '';
        $last = end( $args );
        if ( !isset( $this->mailboxes[$name] ) )
        {
            $this->send( "{$tag} NO [TRYCREATE] Mailbox does not exist" );
            return;
        }
        if ( !preg_match( '/^\{(\d+)\}$/', (string) $last, $m ) )
        {
            $this->send( "{$tag} BAD Literal expected" );
            return;
        }
        $flags = ( count( $args ) > 2 && $args[1][0] === '(' ) ? preg_split( '/\s+/', trim( $args[1], '()' ), -1, PREG_SPLIT_NO_EMPTY ) : array();
        $this->literal = array( 'tag' => $tag, 'size' => (int) $m[1], 'mailbox' => $name, 'flags' => $flags );
        $this->send( '+ Ready for literal data' );
    }

    private function finishAppend( $raw )
    {
        $l = $this->literal;
        $this->literal = null;
        $box = &$this->mailboxes[$l['mailbox']];
        $uid = $box['uidnext']++;
        $box['messages'][] = array( 'uid' => $uid, 'flags' => $l['flags'], 'raw' => $raw );
        $this->send( "{$l['tag']} OK [APPENDUID {$box['uidvalidity']} {$uid}] APPEND completed" );
    }

    /**
     * Encodes a UTF-8 mailbox name for a LIST answer: modified UTF-7, then
     * quoted with backslash and double quote escaped.
     */
    private function quoteName( $name )
    {
        $wire = preg_replace_callback( '/&|[^\x20-\x7e]+/u', function ( $m )
        {
            if ( $m[0] === '&' )
            {
                return '&-';
            }
            return '&' . rtrim( strtr( base64_encode( mb_convert_encoding( $m[0], 'UTF-16BE', 'UTF-8' ) ), '/', ',' ), '=' ) . '-';
        }, $name );
        return '"' . addcslashes( $wire, '"\\' ) . '"';
    }

    private function cmdSearch( $tag, $uid, array $args )
    {
        $messages = $this->mailboxes[$this->selected]['messages'];
        $criteria = array();
        foreach ( $args as $arg )
        {
            // flag criteria may arrive parenthesised, e.g. SEARCH (UNSEEN)
            foreach ( preg_split( '/\s+/', trim( $arg, '() ' ) ) as $word )
            {
                if ( $word !== '' )
                {
                    $criteria[] = $word;
                }
            }
        }
        if ( count( $criteria ) === 0 )
        {
            $criteria = array( 'ALL' );
        }
        $found = array();
        foreach ( $messages as $i => $message )
        {
            if ( $this->matches( $message, $i + 1, $messages, $criteria ) )
            {
                $found[] = $uid ? $message['uid'] : $i + 1;
            }
        }
        $this->send( '* SEARCH' . ( count( $found ) > 0 ? ' ' . implode( ' ', $found ) : '' ) );
        $this->send( "{$tag} OK SEARCH completed" );
    }

    private function matches( array $message, $seq, array $messages, array $criteria )
    {
        $has = function ( $flag ) use ( $message )
        {
            return in_array( $flag, $message['flags'], true );
        };
        for ( $i = 0; $i < count( $criteria ); $i++ )
        {
            $word = strtoupper( $criteria[$i] );
            if ( $word === 'ALL' )
            {
                continue;
            }
            if ( $word === 'UNDELETED' && !$has( '\Deleted' ) ) continue;
            if ( $word === 'DELETED' && $has( '\Deleted' ) ) continue;
            if ( $word === 'UNSEEN' && !$has( '\Seen' ) ) continue;
            if ( $word === 'SEEN' && $has( '\Seen' ) ) continue;
            if ( $word === 'RECENT' || $word === 'NEW' )
            {
                return false;
            }
            if ( $word === 'UID' )
            {
                $i++;
                $max = 0;
                foreach ( $messages as $other )
                {
                    $max = max( $max, $other['uid'] );
                }
                if ( isset( $criteria[$i] ) && $this->inSet( $message['uid'], $criteria[$i], $max ) )
                {
                    continue;
                }
                return false;
            }
            if ( preg_match( '/^[0-9*:,]+$/', $word ) && $this->inSet( $seq, $word, count( $messages ) ) )
            {
                continue;
            }
            return false;
        }
        return true;
    }

    /**
     * Whether $value is in the set $set ("n", "n:m", "n:*", comma lists).
     * "*" stands for $max; a range is the same in either direction.
     */
    private function inSet( $value, $set, $max )
    {
        foreach ( explode( ',', $set ) as $part )
        {
            $bounds = explode( ':', $part );
            foreach ( $bounds as $k => $bound )
            {
                $bounds[$k] = ( $bound === '*' ) ? $max : (int) $bound;
            }
            $low = min( $bounds );
            $high = max( $bounds );
            if ( $value >= $low && $value <= $high )
            {
                return true;
            }
        }
        return false;
    }

    /**
     * Returns the indexes of the messages of the selected mailbox in $set,
     * the set being UIDs when $uid is true and sequence numbers otherwise.
     */
    private function select( $uid, $set )
    {
        $messages = $this->mailboxes[$this->selected]['messages'];
        $max = 0;
        foreach ( $messages as $message )
        {
            $max = max( $max, $uid ? $message['uid'] : 0 );
        }
        if ( !$uid )
        {
            $max = count( $messages );
        }
        $result = array();
        foreach ( $messages as $i => $message )
        {
            if ( $this->inSet( $uid ? $message['uid'] : $i + 1, $set, $max ) )
            {
                $result[] = $i;
            }
        }
        return $result;
    }

    private function cmdFetch( $tag, $uid, array $args )
    {
        $set = isset( $args[0] ) ? $args[0] : '';
        $items = preg_split( '/\s+/', strtoupper( trim( isset( $args[1] ) ? $args[1] : '', '() ' ) ) );
        foreach ( $items as $item )
        {
            if ( !in_array( $item, array( 'RFC822', 'RFC822.SIZE', 'FLAGS', 'UID' ), true ) )
            {
                $this->send( "{$tag} BAD Unsupported FETCH item" );
                return;
            }
        }
        // The UID goes in front of a literal so that the closing parenthesis
        // directly follows the message text, otherwise at the end.
        if ( $uid && !in_array( 'UID', $items, true ) )
        {
            if ( in_array( 'RFC822', $items, true ) )
            {
                array_unshift( $items, 'UID' );
            }
            else
            {
                $items[] = 'UID';
            }
        }
        $messages = $this->mailboxes[$this->selected]['messages'];
        foreach ( $this->select( $uid, $set ) as $i )
        {
            $message = $messages[$i];
            $parts = array();
            foreach ( $items as $item )
            {
                switch ( $item )
                {
                    case 'RFC822':
                        $parts[] = 'RFC822 {' . strlen( $message['raw'] ) . "}\r\n" . $message['raw'];
                        break;
                    case 'RFC822.SIZE':
                        $parts[] = 'RFC822.SIZE ' . strlen( $message['raw'] );
                        break;
                    case 'FLAGS':
                        $parts[] = 'FLAGS (' . implode( ' ', $message['flags'] ) . ')';
                        break;
                    case 'UID':
                        $parts[] = 'UID ' . $message['uid'];
                        break;
                }
            }
            $this->send( '* ' . ( $i + 1 ) . ' FETCH (' . implode( ' ', $parts ) . ')' );
        }
        $this->send( "{$tag} OK FETCH completed" );
    }

    private function cmdStore( $tag, $uid, array $args )
    {
        if ( $this->readOnly )
        {
            $this->send( "{$tag} NO Mailbox is read-only" );
            return;
        }
        $set = isset( $args[0] ) ? $args[0] : '';
        $mode = strtoupper( isset( $args[1] ) ? $args[1] : '' );
        if ( !preg_match( '/^([+-]?)FLAGS(\.SILENT)?$/', $mode, $m ) )
        {
            $this->send( "{$tag} BAD Unsupported STORE item" );
            return;
        }
        $flags = preg_split( '/\s+/', trim( isset( $args[2] ) ? $args[2] : '', '() ' ), -1, PREG_SPLIT_NO_EMPTY );
        foreach ( $this->select( $uid, $set ) as $i )
        {
            $current = &$this->mailboxes[$this->selected]['messages'][$i]['flags'];
            if ( $m[1] === '+' )
            {
                $current = array_values( array_unique( array_merge( $current, $flags ) ) );
            }
            else if ( $m[1] === '-' )
            {
                $current = array_values( array_diff( $current, $flags ) );
            }
            else
            {
                $current = $flags;
            }
            if ( !isset( $m[2] ) )
            {
                $suffix = $uid ? ' UID ' . $this->mailboxes[$this->selected]['messages'][$i]['uid'] : '';
                $this->send( '* ' . ( $i + 1 ) . ' FETCH (FLAGS (' . implode( ' ', $current ) . ")" . $suffix . ')' );
            }
            unset( $current );
        }
        $this->send( "{$tag} OK STORE completed" );
    }

    private function cmdCopy( $tag, $uid, array $args )
    {
        $this->copyOrMove( $tag, $uid, $args, false );
    }

    private function cmdMove( $tag, $uid, array $args )
    {
        $this->copyOrMove( $tag, $uid, $args, true );
    }

    private function copyOrMove( $tag, $uid, array $args, $move )
    {
        $name = $move ? 'MOVE' : 'COPY';
        $destination = isset( $args[1] ) ? $this->decodeName( $args[1] ) : '';
        if ( !isset( $this->mailboxes[$destination] ) )
        {
            $this->send( "{$tag} NO [TRYCREATE] Mailbox does not exist" );
            return;
        }
        if ( $move && $this->readOnly )
        {
            $this->send( "{$tag} NO Mailbox is read-only" );
            return;
        }
        $indexes = $this->select( $uid, isset( $args[0] ) ? $args[0] : '' );
        $source = $this->mailboxes[$this->selected]['messages'];
        $sourceUids = array();
        $targetUids = array();
        foreach ( $indexes as $i )
        {
            $message = $source[$i];
            $sourceUids[] = $message['uid'];
            $message['uid'] = $this->mailboxes[$destination]['uidnext']++;
            $targetUids[] = $message['uid'];
            $this->mailboxes[$destination]['messages'][] = $message;
        }
        $copyUid = '';
        if ( $this->has( 'UIDPLUS' ) && count( $indexes ) > 0 )
        {
            $copyUid = '[COPYUID ' . $this->mailboxes[$destination]['uidvalidity'] . ' '
                . implode( ',', $sourceUids ) . ' ' . implode( ',', $targetUids ) . '] ';
        }
        if ( $move )
        {
            $removed = 0;
            foreach ( $indexes as $i )
            {
                array_splice( $this->mailboxes[$this->selected]['messages'], $i - $removed, 1 );
                $this->send( '* ' . ( $i + 1 - $removed ) . ' EXPUNGE' );
                $removed++;
            }
        }
        $this->send( "{$tag} OK {$copyUid}{$name} completed" );
    }

    private function cmdExpunge( $tag, $uid, array $args )
    {
        if ( $this->readOnly )
        {
            $this->send( "{$tag} NO Mailbox is read-only" );
            return;
        }
        $limit = $uid ? $this->select( true, isset( $args[0] ) ? $args[0] : '' ) : null;
        $messages = $this->mailboxes[$this->selected]['messages'];
        $removed = 0;
        foreach ( $messages as $i => $message )
        {
            if ( in_array( '\Deleted', $message['flags'], true ) && ( $limit === null || in_array( $i, $limit, true ) ) )
            {
                array_splice( $this->mailboxes[$this->selected]['messages'], $i - $removed, 1 );
                $this->send( '* ' . ( $i + 1 - $removed ) . ' EXPUNGE' );
                $removed++;
            }
        }
        $this->send( "{$tag} OK EXPUNGE completed" );
    }

    /**
     * Splits command arguments into atoms, quoted strings (unquoted here) and
     * parenthesised lists (returned with their parentheses).
     */
    private function tokenize( $text )
    {
        $tokens = array();
        $length = strlen( $text );
        $i = 0;
        while ( $i < $length )
        {
            $c = $text[$i];
            if ( $c === ' ' )
            {
                $i++;
            }
            else if ( $c === '"' )
            {
                $value = '';
                for ( $i++; $i < $length && $text[$i] !== '"'; $i++ )
                {
                    if ( $text[$i] === '\\' && $i + 1 < $length )
                    {
                        $i++;
                    }
                    $value .= $text[$i];
                }
                $i++;
                $tokens[] = $value;
            }
            else if ( $c === '(' )
            {
                $depth = 0;
                $start = $i;
                for ( ; $i < $length; $i++ )
                {
                    $depth += ( $text[$i] === '(' ) - ( $text[$i] === ')' );
                    if ( $depth === 0 )
                    {
                        break;
                    }
                }
                $i++;
                $tokens[] = substr( $text, $start, $i - $start );
            }
            else
            {
                $start = $i;
                while ( $i < $length && $text[$i] !== ' ' )
                {
                    $i++;
                }
                $tokens[] = substr( $text, $start, $i - $start );
            }
        }
        return $tokens;
    }

    /**
     * Decodes a modified UTF-7 mailbox name (RFC 3501, 5.1.3) to UTF-8.
     */
    private function decodeName( $name )
    {
        return preg_replace_callback( '/&([^-]*)-/', function ( $m )
        {
            if ( $m[1] === '' )
            {
                return '&';
            }
            $utf16 = base64_decode( strtr( $m[1], ',', '/' ) );
            $result = '';
            $count = strlen( $utf16 );
            for ( $i = 0; $i + 1 < $count; $i += 2 )
            {
                $unit = ( ord( $utf16[$i] ) << 8 ) | ord( $utf16[$i + 1] );
                if ( $unit >= 0xD800 && $unit < 0xDC00 && $i + 3 < $count )
                {
                    $low = ( ord( $utf16[$i + 2] ) << 8 ) | ord( $utf16[$i + 3] );
                    $unit = 0x10000 + ( ( $unit - 0xD800 ) << 10 ) + ( $low - 0xDC00 );
                    $i += 2;
                }
                $result .= $this->utf8( $unit );
            }
            return $result;
        }, $name );
    }

    private function utf8( $cp )
    {
        if ( $cp < 0x80 )
        {
            return chr( $cp );
        }
        if ( $cp < 0x800 )
        {
            return chr( 0xC0 | ( $cp >> 6 ) ) . chr( 0x80 | ( $cp & 0x3F ) );
        }
        if ( $cp < 0x10000 )
        {
            return chr( 0xE0 | ( $cp >> 12 ) ) . chr( 0x80 | ( ( $cp >> 6 ) & 0x3F ) ) . chr( 0x80 | ( $cp & 0x3F ) );
        }
        return chr( 0xF0 | ( $cp >> 18 ) ) . chr( 0x80 | ( ( $cp >> 12 ) & 0x3F ) )
            . chr( 0x80 | ( ( $cp >> 6 ) & 0x3F ) ) . chr( 0x80 | ( $cp & 0x3F ) );
    }

    private function state()
    {
        return array( 'mailboxes' => $this->mailboxes, 'tls' => $this->tlsActive, 'afterTls' => $this->afterTls, 'auth_user' => $this->authUser );
    }
}

$config = isset( $argv[1] ) ? json_decode( $argv[1], true ) : array();
$session = new ezcMailFakeImapSession( is_array( $config ) ? $config : array() );
$session->serve();
