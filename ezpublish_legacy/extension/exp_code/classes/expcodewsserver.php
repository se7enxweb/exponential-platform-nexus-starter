<?php
/**
 * File containing the expCodeWsServer class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The WebSocket server of Exponential Code (./console exp:code:ws), for installations without Velocity's WebSocket:
 * - co-editing: the Yjs messages of the clients of one file are passed to the others of that file (a relay; the
 *   clients keep the document; the y-websocket protocol works between peers);
 * - the terminal (only with code.ini [ShellSettings] Shell=enabled): one shell per connection, through a
 *   pseudo-terminal (script(1) on Linux and BSD), as the user the server runs as, never root.
 *
 * Every connection presents a one-time ticket (expCodeTicket) issued by the administration to a signed-in user; the
 * Origin header and the session cookie must be those the ticket was issued to. Frames are limited in size; a terminal
 * ends after ShellIdleTimeout seconds without input and after ShellMaxSeconds; sessions per user and in all are
 * limited. Each terminal is recorded: the start, the end and every line of input (secret values redacted) in
 * var/<site>/exp_code/shell/<session>.log (0600), and start and end to the audit.
 */
class expCodeWsServer
{
    const MAX_FRAME = 1048576;
    const MAX_INPUT = 65536;
    /** A client that does not read keeps at most this much waiting; above it the connection is closed */
    const MAX_PENDING_OUT = 4194304;
    /** Seconds a connection has for its handshake */
    const HANDSHAKE_SECONDS = 5;
    /** Seconds within which a terminal must renew its ticket (the web session still valid), else it closes */
    const RENEW_SECONDS = 600;

    /** @var resource */
    protected $server;
    /** @var array id => client */
    protected $clients = array();
    /** @var array path => client ids */
    protected $rooms = array();
    /** @var array id => array( sock, buf, until ): connections still in their handshake */
    protected $pending = array();
    /** @var array */
    protected $settings;
    /** @var callable */
    protected $log;
    /** @var bool */
    protected $running = true;

    /**
     * @param string $listen host:port
     * @param array $settings shell (bool), shellCommand, idle, max, perUser, total
     * @param callable $log string => void
     */
    public function __construct( $listen, array $settings, callable $log )
    {
        $this->settings = $settings;
        $this->log = $log;
        $errno = 0;
        $errstr = '';
        $this->server = @stream_socket_server( 'tcp://' . $listen, $errno, $errstr );
        if ( !$this->server )
            throw new RuntimeException( "cannot listen on $listen: $errstr" );
        stream_set_blocking( $this->server, false );
    }

    /** The settings of code.ini [ShellSettings] */
    public static function settingsFromIni()
    {
        $ini = eZINI::instance( 'code.ini' );
        $get = function ( $name, $default ) use ( $ini ) {
            return $ini->hasVariable( 'ShellSettings', $name ) ? $ini->variable( 'ShellSettings', $name ) : $default;
        };
        return array( 'shell' => $get( 'Shell', 'disabled' ) === 'enabled' && expCodeAccess::readOnlyReason() === '', 'shellCommand' => (string)$get( 'ShellCommand', '/bin/bash' ),
                      'idle' => max( 60, (int)$get( 'ShellIdleTimeout', 900 ) ), 'max' => max( 300, (int)$get( 'ShellMaxSeconds', 14400 ) ),
                      'perUser' => max( 1, (int)$get( 'ShellSessionsPerUser', 2 ) ), 'total' => max( 1, (int)$get( 'ShellSessionsTotal', 8 ) ),
                      'cols' => 120, 'rows' => 32 );
    }

    public function stop()
    {
        $this->running = false;
    }

    /** The loop: accept, read, relay, pump the terminals, enforce the limits. */
    public function run( $seconds = 0 )
    {
        $until = $seconds > 0 ? microtime( true ) + $seconds : 0;
        while ( $this->running && ( !$until || microtime( true ) < $until ) )
        {
            $read = array( $this->server );
            $write = array();
            foreach ( $this->pending as $p )
                $read[] = $p['sock'];
            foreach ( $this->clients as $c )
            {
                $read[] = $c['sock'];
                if ( isset( $c['shell'] ) )
                    $read[] = $c['shell']['out'];
                if ( $c['out'] !== '' )
                    $write[] = $c['sock'];
            }
            $except = null;
            if ( !$write )
                $write = null;
            if ( @stream_select( $read, $write, $except, 0, 200000 ) === false )
                continue;
            foreach ( (array)$write as $w )
                foreach ( $this->clients as $id => $c )
                    if ( $c['sock'] === $w )
                        $this->flush( $id );
            foreach ( $read as $r )
            {
                if ( $r === $this->server )
                {
                    $this->accept();
                    continue;
                }
                foreach ( $this->pending as $pid => $p )
                    if ( $p['sock'] === $r )
                        $this->handshake( $pid );
                foreach ( $this->clients as $id => $c )
                {
                    if ( $c['sock'] === $r )
                        $this->readClient( $id );
                    else if ( isset( $c['shell'] ) && $c['shell']['out'] === $r )
                        $this->pumpShell( $id );
                }
            }
            $this->enforceLimits();
        }
        foreach ( array_keys( $this->clients ) as $id )
            $this->close( $id, 'server stopped' );
    }

    /** A new connection waits for its handshake without holding up the others (no slow-handshake stall) */
    protected function accept()
    {
        $sock = @stream_socket_accept( $this->server, 0 );
        if ( !$sock )
            return;
        stream_set_blocking( $sock, false );
        if ( count( $this->pending ) > 64 )
        {
            @fclose( $sock );
            call_user_func( $this->log, 'refused: too many connections in their handshake' );
            return;
        }
        $this->pending[(int)$sock] = array( 'sock' => $sock, 'buf' => '', 'until' => time() + self::HANDSHAKE_SECONDS );
    }

    protected function handshake( $pid )
    {
        $p =& $this->pending[$pid];
        $chunk = @fread( $p['sock'], 4096 );
        if ( $chunk === false || ( $chunk === '' && feof( $p['sock'] ) ) )
        {
            @fclose( $p['sock'] );
            unset( $this->pending[$pid] );
            return;
        }
        $p['buf'] .= $chunk;
        if ( strpos( $p['buf'], "\r\n\r\n" ) === false )
        {
            if ( strlen( $p['buf'] ) > 16384 )
            {
                @fclose( $p['sock'] );
                unset( $this->pending[$pid] );
            }
            return;
        }
        $sock = $p['sock'];
        $head = $p['buf'];
        unset( $this->pending[$pid] );
        stream_set_blocking( $sock, true );
        $this->open( $sock, $head );
    }

    protected function open( $sock, $head )
    {
        $req = self::parseRequest( $head );
        $deny = function ( $code, $why ) use ( $sock ) {
            @fwrite( $sock, "HTTP/1.1 $code\r\nContent-Length: 0\r\nConnection: close\r\n\r\n" );
            @fclose( $sock );
            call_user_func( $this->log, 'refused: ' . $why );
        };
        if ( !$req || !isset( $req['headers']['sec-websocket-key'] ) || strtolower( (string)( $req['headers']['upgrade'] ?? '' ) ) !== 'websocket' )
            return $deny( '400 Bad Request', 'not a WebSocket request' );
        parse_str( (string)parse_url( $req['target'], PHP_URL_QUERY ), $query );
        $ticket = isset( $query['ticket'] ) ? (string)$query['ticket'] : '';
        $origin = isset( $req['headers']['origin'] ) ? (string)$req['headers']['origin'] : '';
        $cookie = isset( $req['headers']['cookie'] ) ? (string)$req['headers']['cookie'] : '';
        $t = expCodeTicket::consume( $ticket, $origin, $cookie );
        if ( !$t || !in_array( $t['kind'], array( 'coedit', 'shell' ), true ) )
            return $deny( '403 Forbidden', 'ticket refused (unknown, expired, used, another origin or another session)' );
        if ( $t['kind'] === 'shell' && !$this->settings['shell'] )
            return $deny( '403 Forbidden', 'the terminal is disabled (code.ini Shell)' );
        if ( $t['kind'] === 'shell' && !$this->shellAllowed( (int)$t['data']['user'] ) )
            return $deny( '429 Too Many Requests', 'terminal session limit' );
        $accept = base64_encode( sha1( trim( $req['headers']['sec-websocket-key'] ) . '258EAFA5-E914-47DA-95CA-C5AB0DC85B11', true ) );
        fwrite( $sock, "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: $accept\r\n\r\n" );
        stream_set_blocking( $sock, false );
        $id = (int)$sock;
        $this->clients[$id] = array( 'sock' => $sock, 'buf' => '', 'out' => '', 'kind' => $t['kind'], 'data' => $t['data'], 'since' => time(), 'last' => time(),
                                     'origin' => $origin, 'cookie' => $cookie, 'renewBy' => time() + self::RENEW_SECONDS );
        if ( $t['kind'] === 'coedit' )
        {
            $path = (string)$t['data']['path'];
            $this->rooms[$path][$id] = true;
            $this->clients[$id]['room'] = $path;
            call_user_func( $this->log, 'co-edit join ' . $path . ' by ' . $t['data']['login'] . ' (' . count( $this->rooms[$path] ) . ' in the room)' );
        }
        else
            $this->startShell( $id );
    }

    /** Queues a frame for a client and writes what the socket takes now */
    protected function send( $id, $frame )
    {
        if ( !isset( $this->clients[$id] ) )
            return;
        $this->clients[$id]['out'] .= $frame;
        if ( strlen( $this->clients[$id]['out'] ) > self::MAX_PENDING_OUT )
            return $this->close( $id, 'the client does not read (more than ' . self::MAX_PENDING_OUT . ' bytes waiting)' );
        $this->flush( $id );
    }

    protected function flush( $id )
    {
        if ( !isset( $this->clients[$id] ) || $this->clients[$id]['out'] === '' )
            return;
        $n = @fwrite( $this->clients[$id]['sock'], $this->clients[$id]['out'] );
        if ( $n === false )
            return $this->close( $id, 'write failed' );
        $this->clients[$id]['out'] = (string)substr( $this->clients[$id]['out'], $n );
    }

    /** @return array|null method, target, headers (lower-case names) */
    public static function parseRequest( $head )
    {
        $lines = explode( "\r\n", (string)$head );
        if ( !preg_match( '#^GET (\S+) HTTP/1\.1$#', array_shift( $lines ), $m ) )
            return null;
        $headers = array();
        foreach ( $lines as $line )
        {
            if ( $line === '' )
                break;
            $p = strpos( $line, ':' );
            if ( $p )
                $headers[strtolower( trim( substr( $line, 0, $p ) ) )] = trim( substr( $line, $p + 1 ) );
        }
        return array( 'method' => 'GET', 'target' => $m[1], 'headers' => $headers );
    }

    protected function readClient( $id )
    {
        $c =& $this->clients[$id];
        $data = @fread( $c['sock'], 65536 );
        if ( $data === false || ( $data === '' && feof( $c['sock'] ) ) )
            return $this->close( $id, 'gone' );
        $c['buf'] .= $data;
        if ( strlen( $c['buf'] ) > self::MAX_FRAME + 16 )
            return $this->close( $id, 'frame too large' );
        while ( ( $frame = self::decodeFrame( $c['buf'] ) ) !== null )
        {
            if ( $frame === false )
                return $this->close( $id, 'bad frame' );
            list( $opcode, $payload ) = $frame;
            if ( $opcode === 8 )
                return $this->close( $id, 'closed by the client' );
            if ( $opcode === 9 )
            {
                $this->send( $id, self::encodeFrame( $payload, 10 ) );
                continue;
            }
            if ( $opcode === 10 )
                continue;
            $c['last'] = time();
            if ( $c['kind'] === 'coedit' )
                $this->relay( $id, $payload, $opcode );
            else if ( $c['kind'] === 'shell' )
                $this->shellInput( $id, $payload );
        }
    }

    /**
     * One frame off the front of a buffer (client frames must be masked).
     *
     * @param string $buf
     * @return array|null|false array( opcode, payload ), null when incomplete, false when invalid
     */
    public static function decodeFrame( &$buf )
    {
        if ( strlen( $buf ) < 2 )
            return null;
        $b0 = ord( $buf[0] );
        $b1 = ord( $buf[1] );
        $opcode = $b0 & 0x0f;
        $masked = ( $b1 & 0x80 ) !== 0;
        $len = $b1 & 0x7f;
        $pos = 2;
        if ( $len === 126 )
        {
            if ( strlen( $buf ) < 4 )
                return null;
            $len = unpack( 'n', substr( $buf, 2, 2 ) )[1];
            $pos = 4;
        }
        else if ( $len === 127 )
        {
            if ( strlen( $buf ) < 10 )
                return null;
            $len = unpack( 'J', substr( $buf, 2, 8 ) )[1];
            $pos = 10;
        }
        if ( !$masked || $len > self::MAX_FRAME || ( $b0 & 0x80 ) === 0 )
            return false;
        if ( strlen( $buf ) < $pos + 4 + $len )
            return null;
        $mask = substr( $buf, $pos, 4 );
        $payload = substr( $buf, $pos + 4, $len );
        $buf = (string)substr( $buf, $pos + 4 + $len );
        $out = '';
        for ( $i = 0; $i < $len; $i++ )
            $out .= $payload[$i] ^ $mask[$i % 4];
        return array( $opcode, $out );
    }

    /** A server frame (unmasked, final) */
    public static function encodeFrame( $payload, $opcode = 2 )
    {
        $len = strlen( $payload );
        $head = chr( 0x80 | $opcode );
        if ( $len < 126 )
            $head .= chr( $len );
        else if ( $len < 65536 )
            $head .= chr( 126 ) . pack( 'n', $len );
        else
            $head .= chr( 127 ) . pack( 'J', $len );
        return $head . $payload;
    }

    protected function relay( $id, $payload, $opcode )
    {
        $room = $this->clients[$id]['room'];
        $frame = self::encodeFrame( $payload, $opcode === 1 ? 1 : 2 );
        foreach ( array_keys( isset( $this->rooms[$room] ) ? $this->rooms[$room] : array() ) as $other )
            if ( $other !== $id && isset( $this->clients[$other] ) )
                $this->send( $other, $frame );
    }

    // ------------------------------------------------------------------ the terminal

    protected function shellAllowed( $userID )
    {
        $mine = 0;
        $all = 0;
        foreach ( $this->clients as $c )
            if ( $c['kind'] === 'shell' )
            {
                $all++;
                if ( (int)$c['data']['user'] === $userID )
                    $mine++;
            }
        return $mine < $this->settings['perUser'] && $all < $this->settings['total'];
    }

    /**
     * The pseudo-terminal command: script(1) runs the configured shell (an absolute path checked here, never text
     * from the browser) with the terminal size; nothing of the request reaches the command line.
     *
     * @return string[]|null
     */
    public static function shellCommand( $shell, $cols, $rows, $os = PHP_OS_FAMILY )
    {
        if ( !preg_match( '#^/[A-Za-z0-9_./\-]+$#', (string)$shell ) || strpos( $shell, '..' ) !== false )
            return null;
        $cols = max( 20, min( 400, (int)$cols ) );
        $rows = max( 5, min( 200, (int)$rows ) );
        if ( $os === 'Linux' )
            return array( 'script', '-qfec', 'stty cols ' . $cols . ' rows ' . $rows . '; exec ' . $shell . ' -i', '/dev/null' );
        if ( $os === 'BSD' || $os === 'Darwin' )
            return array( 'script', '-q', '/dev/null', $shell, '-i' );
        return null;
    }

    protected function startShell( $id )
    {
        $c =& $this->clients[$id];
        if ( function_exists( 'posix_geteuid' ) && posix_geteuid() === 0 )
            return $this->close( $id, 'refused: the terminal never runs as root' );
        $cmd = self::shellCommand( $this->settings['shellCommand'], $this->settings['cols'], $this->settings['rows'] );
        if ( !$cmd || !is_executable( $this->settings['shellCommand'] ) )
            return $this->close( $id, 'refused: no terminal on this platform or no shell ' . $this->settings['shellCommand'] );
        $user = function_exists( 'posix_getpwuid' ) ? posix_getpwuid( posix_geteuid() ) : null;
        $env = array( 'PATH' => '/usr/local/bin:/usr/bin:/bin', 'HOME' => $user ? $user['dir'] : sys_get_temp_dir(), 'TERM' => 'xterm-256color',
                      'LANG' => 'C.UTF-8', 'COLUMNS' => (string)$this->settings['cols'], 'LINES' => (string)$this->settings['rows'],
                      'SHELL' => $this->settings['shellCommand'], 'EXP_CODE_SESSION' => '1' );
        $proc = @proc_open( $cmd, array( 0 => array( 'pipe', 'r' ), 1 => array( 'pipe', 'w' ), 2 => array( 'redirect', 1 ) ), $pipes, eZSys::rootDir(), $env );
        if ( !is_resource( $proc ) )
            return $this->close( $id, 'refused: the terminal could not start' );
        stream_set_blocking( $pipes[1], false );
        $session = date( 'Ymd-His' ) . '-' . (int)$c['data']['user'] . '-' . bin2hex( random_bytes( 3 ) );
        $c['shell'] = array( 'proc' => $proc, 'in' => $pipes[0], 'out' => $pipes[1], 'session' => $session, 'line' => '', 'bytesIn' => 0, 'bytesOut' => 0 );
        $this->record( $id, 'start user=' . $c['data']['login'] . ' (' . (int)$c['data']['user'] . ') as ' . ( $user ? $user['name'] : '?' ) . ' shell=' . $this->settings['shellCommand'] );
        self::audit( 'access.code.shell.start', $c['data'], array( 'session' => $session, 'as' => $user ? $user['name'] : '' ) );
        call_user_func( $this->log, 'terminal ' . $session . ' for ' . $c['data']['login'] );
    }

    protected function shellInput( $id, $payload )
    {
        $c =& $this->clients[$id];
        if ( !isset( $c['shell'] ) )
            return;
        // {"type":"input","data":"..."}; anything else is ignored (no command, no resize text reaches the shell)
        $msg = json_decode( $payload, true );
        if ( is_array( $msg ) && ( $msg['type'] ?? '' ) === 'renew' )
        {
            // the web session is still good: a fresh ticket of the same user, origin and session cookie
            $t = expCodeTicket::consume( (string)( $msg['ticket'] ?? '' ), $c['origin'], $c['cookie'] );
            if ( $t && $t['kind'] === 'renew' && (int)$t['data']['user'] === (int)$c['data']['user'] )
                $c['renewBy'] = time() + self::RENEW_SECONDS;
            else
                $this->record( $id, 'renew refused' );
            return;
        }
        if ( !is_array( $msg ) || ( $msg['type'] ?? '' ) !== 'input' || !is_string( $msg['data'] ?? null ) || strlen( $msg['data'] ) > self::MAX_INPUT )
            return;
        @fwrite( $c['shell']['in'], $msg['data'] );
        $c['shell']['bytesIn'] += strlen( $msg['data'] );
        // the transcript: whole lines of input, secret values redacted
        $c['shell']['line'] .= $msg['data'];
        while ( ( $p = strpos( $c['shell']['line'], "\r" ) ) !== false || ( $p = strpos( $c['shell']['line'], "\n" ) ) !== false )
        {
            $line = substr( $c['shell']['line'], 0, $p );
            $c['shell']['line'] = (string)substr( $c['shell']['line'], $p + 1 );
            $this->record( $id, 'input ' . self::redact( $line ) );
        }
        if ( strlen( $c['shell']['line'] ) > 4096 )
            $c['shell']['line'] = '';
    }

    /**
     * A line of terminal input as recorded: control characters shown as ^X, secret values replaced (passwords and
     * tokens given as options, KEY=value assignments of secret names, URLs with credentials).
     */
    public static function redact( $line )
    {
        $line = preg_replace_callback( '/[\x00-\x08\x0b-\x1f\x7f]/', function ( $m ) { return '^' . chr( ord( $m[0] ) ^ 0x40 ); }, (string)$line );
        $line = preg_replace( '/((?:--?[\w-]*(?:pass(?:word|wd)?|secret|token|api[_-]?key|private[_-]?key)[\w-]*)(?:=|\s+))(\S+)/i', '$1••••••••', $line );
        $line = preg_replace( '/\b([A-Za-z_][A-Za-z0-9_]*(?:PASS(?:WORD|WD)?|SECRET|TOKEN|API_?KEY|PRIVATE_?KEY|DSN|SALT)[A-Za-z0-9_]*\s*=\s*)(\S+)/i', '$1••••••••', $line );
        $line = preg_replace( '#(://[^:/\s@]+:)[^@\s]+@#', '$1••••••••@', $line );
        $line = preg_replace( '/(\s-p)(\S+)/', '$1••••••••', $line );
        return $line;
    }

    protected function pumpShell( $id )
    {
        $c =& $this->clients[$id];
        $out = @fread( $c['shell']['out'], 65536 );
        if ( $out === false || ( $out === '' && feof( $c['shell']['out'] ) ) )
            return $this->close( $id, 'the shell ended' );
        if ( $out !== '' )
        {
            $c['shell']['bytesOut'] += strlen( $out );
            $this->send( $id, self::encodeFrame( json_encode( array( 'type' => 'output', 'data' => mb_convert_encoding( $out, 'UTF-8', 'UTF-8' ) ) ), 1 ) );
        }
    }

    protected function enforceLimits()
    {
        $now = time();
        foreach ( $this->pending as $pid => $p )
            if ( $p['until'] < $now )
            {
                @fclose( $p['sock'] );
                unset( $this->pending[$pid] );
            }
        foreach ( $this->clients as $id => $c )
        {
            if ( $c['kind'] !== 'shell' )
                continue;
            if ( $now > $c['renewBy'] )
                $this->close( $id, 'the web session was not confirmed (signed out?)' );
            else if ( $now - $c['last'] > $this->settings['idle'] )
                $this->close( $id, 'idle for ' . $this->settings['idle'] . ' seconds' );
            else if ( $now - $c['since'] > $this->settings['max'] )
                $this->close( $id, 'longer than ' . $this->settings['max'] . ' seconds' );
        }
    }

    protected function close( $id, $why )
    {
        if ( !isset( $this->clients[$id] ) )
            return;
        $c = $this->clients[$id];
        if ( isset( $c['shell'] ) )
        {
            @fwrite( $c['sock'], $c['out'] . self::encodeFrame( json_encode( array( 'type' => 'closed', 'reason' => $why ) ), 1 ) );
            @fclose( $c['shell']['in'] );
            @fclose( $c['shell']['out'] );
            $status = proc_get_status( $c['shell']['proc'] );
            if ( $status['running'] )
            {
                // the whole process group of the shell
                if ( function_exists( 'posix_kill' ) )
                    @posix_kill( -$status['pid'], 15 ) || @posix_kill( $status['pid'], 15 );
                proc_terminate( $c['shell']['proc'], 9 );
            }
            @proc_close( $c['shell']['proc'] );
            $this->record( $id, 'end (' . $why . ') after ' . ( time() - $c['since'] ) . ' s, ' . $c['shell']['bytesIn'] . ' bytes in, ' . $c['shell']['bytesOut'] . ' bytes out' );
            self::audit( 'access.code.shell.end', $c['data'], array( 'session' => $c['shell']['session'], 'reason' => $why, 'seconds' => time() - $c['since'] ) );
        }
        @fwrite( $c['sock'], self::encodeFrame( pack( 'n', 1000 ), 8 ) );
        @fclose( $c['sock'] );
        if ( isset( $c['room'] ) )
        {
            unset( $this->rooms[$c['room']][$id] );
            if ( !$this->rooms[$c['room']] )
                unset( $this->rooms[$c['room']] );
        }
        unset( $this->clients[$id] );
        call_user_func( $this->log, 'closed ' . $c['kind'] . ': ' . $why );
    }

    protected function record( $id, $text )
    {
        $c = $this->clients[$id];
        if ( !isset( $c['shell'] ) )
            return;
        $dir = eZSys::varDirectory() . '/exp_code/shell';
        if ( !is_dir( $dir ) )
            eZDir::mkdir( $dir, false, true );
        $file = $dir . '/' . $c['shell']['session'] . '.log';
        file_put_contents( $file, date( 'c' ) . ' ' . $text . "\n", FILE_APPEND | LOCK_EX );
        @chmod( $file, 0600 );
    }

    protected static function audit( $event, array $data, array $extra )
    {
        if ( class_exists( 'expAuditHook' ) )
            expAuditHook::emit( $event, array( 'object' => array( 'type' => 'shell', 'id' => isset( $extra['session'] ) ? $extra['session'] : '' ),
                'verb' => 'execute', 'actor' => array( 'id' => (int)$data['user'], 'login' => (string)$data['login'] ), 'source' => 'exp_code' ) + $extra );
    }

    /** The rooms and their size, for status */
    public function rooms()
    {
        return array_map( 'count', $this->rooms );
    }
}
