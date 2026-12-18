<?php
/**
 * File containing the expCodeProxy class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The single sign-on proxy in front of code-server (./console exp:code:proxy): code-server listens on
 * 127.0.0.1 only, without its own password; every connection reaches it through this proxy, which lets a browser
 * in only with a proxy session:
 * - "Open in code-server" in the workbench issues a one-time ticket (expCodeTicket, kind codeserver, 60 s, bound to
 *   the administration's session cookie); the browser opens <proxy>/?exp_code_sso=<ticket>;
 * - the proxy consumes the ticket, makes a proxy session (32 random bytes, only its hash kept, SessionSeconds long)
 *   and answers 302 to the same address without the ticket, setting the cookie exp_code_cs (HttpOnly, SameSite=Strict);
 * - each new connection's first request must carry a valid exp_code_cs; then the bytes are passed both ways as they
 *   are (HTTP and WebSocket alike). The cookie is removed from the request before it reaches code-server.
 */
class expCodeProxy
{
    const COOKIE = 'exp_code_cs';

    protected $server;
    protected $upstream;
    protected $seconds;
    protected $secure;
    /** @var callable */
    protected $log;
    /** @var array id => array( client, up, head, until ) */
    protected $conns = array();
    protected $running = true;

    public function __construct( $listen, $upstream, $sessionSeconds, $secureCookie, callable $log )
    {
        $this->upstream = (string)$upstream;
        $this->seconds = max( 300, (int)$sessionSeconds );
        $this->secure = (bool)$secureCookie;
        $this->log = $log;
        $errno = 0;
        $errstr = '';
        $this->server = @stream_socket_server( 'tcp://' . $listen, $errno, $errstr );
        if ( !$this->server )
            throw new RuntimeException( "cannot listen on $listen: $errstr" );
        stream_set_blocking( $this->server, false );
    }

    public function stop()
    {
        $this->running = false;
    }

    protected static function sessionDir()
    {
        return eZSys::varDirectory() . '/exp_code/proxy';
    }

    /** A new proxy session for a user: the cookie value */
    public function newSession( array $data )
    {
        $value = bin2hex( random_bytes( 32 ) );
        if ( !is_dir( self::sessionDir() ) )
            eZDir::mkdir( self::sessionDir(), false, true );
        $file = self::sessionDir() . '/' . hash( 'sha256', $value ) . '.json';
        file_put_contents( $file, json_encode( array( 'data' => $data, 'expires' => time() + $this->seconds ) ), LOCK_EX );
        @chmod( $file, 0600 );
        return $value;
    }

    /** @return array|null the session of a cookie value */
    public static function session( $value )
    {
        if ( !preg_match( '/^[0-9a-f]{64}$/', (string)$value ) )
            return null;
        $file = self::sessionDir() . '/' . hash( 'sha256', $value ) . '.json';
        if ( !is_file( $file ) )
            return null;
        $s = json_decode( (string)file_get_contents( $file ), true );
        if ( !is_array( $s ) || $s['expires'] < time() )
        {
            @unlink( $file );
            return null;
        }
        return $s;
    }

    public function run( $seconds = 0 )
    {
        $until = $seconds > 0 ? microtime( true ) + $seconds : 0;
        while ( $this->running && ( !$until || microtime( true ) < $until ) )
        {
            $read = array( $this->server );
            foreach ( $this->conns as $c )
            {
                $read[] = $c['client'];
                if ( $c['up'] )
                    $read[] = $c['up'];
            }
            $w = null;
            $e = null;
            if ( @stream_select( $read, $w, $e, 0, 200000 ) === false )
                continue;
            foreach ( $read as $r )
            {
                if ( $r === $this->server )
                {
                    $sock = @stream_socket_accept( $this->server, 0 );
                    if ( $sock && count( $this->conns ) < 512 )
                    {
                        stream_set_blocking( $sock, false );
                        $this->conns[(int)$sock] = array( 'client' => $sock, 'up' => null, 'head' => '', 'until' => time() + 10 );
                    }
                    else if ( $sock )
                        @fclose( $sock );
                    continue;
                }
                foreach ( $this->conns as $id => $c )
                {
                    if ( $c['client'] === $r )
                        $this->fromClient( $id );
                    else if ( $c['up'] === $r )
                        $this->fromUpstream( $id );
                }
            }
            foreach ( $this->conns as $id => $c )
                if ( !$c['up'] && $c['until'] < time() )
                    $this->drop( $id );
        }
    }

    protected function fromClient( $id )
    {
        $c =& $this->conns[$id];
        $data = @fread( $c['client'], 65536 );
        if ( $data === false || ( $data === '' && feof( $c['client'] ) ) )
            return $this->drop( $id );
        if ( $c['up'] )
            return $this->write( $c['up'], $data ) ?: $this->drop( $id );
        $c['head'] .= $data;
        if ( strpos( $c['head'], "\r\n\r\n" ) === false )
            return strlen( $c['head'] ) > 32768 ? $this->drop( $id ) : null;
        $this->decide( $id );
    }

    /** The first request of a connection: sign-in by ticket, or a valid proxy session, or 403 */
    protected function decide( $id )
    {
        $c =& $this->conns[$id];
        $end = strpos( $c['head'], "\r\n\r\n" );
        $head = substr( $c['head'], 0, $end );
        $rest = substr( $c['head'], $end + 4 );
        $lines = explode( "\r\n", $head );
        if ( !preg_match( '#^([A-Z]+) (\S+) (HTTP/1\.[01])$#', $lines[0], $m ) )
            return $this->answer( $id, '400 Bad Request', array(), 'bad request' );
        list( , $method, $target, $proto ) = $m;
        $cookieHeader = '';
        foreach ( $lines as $l )
            if ( stripos( $l, 'Cookie:' ) === 0 )
                $cookieHeader .= ( $cookieHeader === '' ? '' : '; ' ) . trim( substr( $l, 7 ) );
        parse_str( (string)parse_url( $target, PHP_URL_QUERY ), $query );
        if ( isset( $query['exp_code_sso'] ) )
        {
            $t = expCodeTicket::consume( (string)$query['exp_code_sso'], '', $cookieHeader );
            if ( !$t || $t['kind'] !== 'codeserver' )
                return $this->answer( $id, '403 Forbidden', array(), 'the sign-in ticket is not valid (used, expired or of another session)' );
            $value = $this->newSession( $t['data'] );
            unset( $query['exp_code_sso'] );
            $path = (string)parse_url( $target, PHP_URL_PATH );
            $location = ( $path !== '' ? $path : '/' ) . ( $query ? '?' . http_build_query( $query ) : '' );
            call_user_func( $this->log, 'signed in ' . $t['data']['login'] );
            if ( class_exists( 'expAuditHook' ) )
                expAuditHook::emit( 'access.code.codeserver.start', array( 'object' => array( 'type' => 'codeserver', 'id' => (string)$t['data']['user'] ),
                    'verb' => 'execute', 'source' => 'exp_code' ) );
            return $this->answer( $id, '302 Found', array( 'Location: ' . $location,
                'Set-Cookie: ' . self::COOKIE . '=' . $value . '; Path=/; HttpOnly; SameSite=Strict' . ( $this->secure ? '; Secure' : '' ) ), '' );
        }
        $session = null;
        foreach ( explode( ';', $cookieHeader ) as $pair )
        {
            $kv = explode( '=', trim( $pair ), 2 );
            if ( count( $kv ) === 2 && $kv[0] === self::COOKIE )
                $session = self::session( $kv[1] );
        }
        if ( !$session )
            return $this->answer( $id, '403 Forbidden', array(), 'open code-server from Exponential Code' );
        // the proxy's cookie stays with the proxy
        $out = array( $lines[0] );
        for ( $i = 1; $i < count( $lines ); $i++ )
        {
            if ( stripos( $lines[$i], 'Cookie:' ) === 0 )
            {
                $kept = array();
                foreach ( explode( ';', trim( substr( $lines[$i], 7 ) ) ) as $pair )
                    if ( strpos( trim( $pair ), self::COOKIE . '=' ) !== 0 )
                        $kept[] = trim( $pair );
                if ( $kept )
                    $out[] = 'Cookie: ' . implode( '; ', $kept );
                continue;
            }
            $out[] = $lines[$i];
        }
        $up = @stream_socket_client( 'tcp://' . $this->upstream, $errno, $errstr, 5 );
        if ( !$up )
            return $this->answer( $id, '502 Bad Gateway', array(), 'code-server does not answer on ' . $this->upstream );
        stream_set_blocking( $up, false );
        $c['up'] = $up;
        $c['head'] = '';
        $this->write( $up, implode( "\r\n", $out ) . "\r\n\r\n" . $rest );
    }

    protected function fromUpstream( $id )
    {
        $c =& $this->conns[$id];
        $data = @fread( $c['up'], 65536 );
        if ( $data === false || ( $data === '' && feof( $c['up'] ) ) )
            return $this->drop( $id );
        $this->write( $c['client'], $data ) ?: $this->drop( $id );
    }

    /** Writes all of $data (the sockets are non-blocking: short waits until written) */
    protected function write( $sock, $data )
    {
        $deadline = microtime( true ) + 10;
        while ( $data !== '' )
        {
            $n = @fwrite( $sock, $data );
            if ( $n === false )
                return false;
            $data = (string)substr( $data, $n );
            if ( $data !== '' )
            {
                if ( microtime( true ) > $deadline )
                    return false;
                $w = array( $sock );
                $r = null;
                $e = null;
                @stream_select( $r, $w, $e, 0, 100000 );
            }
        }
        return true;
    }

    protected function answer( $id, $status, array $headers, $text )
    {
        $c = $this->conns[$id];
        $body = $text === '' ? '' : $text . "\n";
        $this->write( $c['client'], "HTTP/1.1 $status\r\n" . implode( '', array_map( function ( $h ) { return $h . "\r\n"; }, $headers ) )
                                    . "Content-Type: text/plain; charset=utf-8\r\nContent-Length: " . strlen( $body ) . "\r\nConnection: close\r\n\r\n" . $body );
        if ( (int)$status >= 400 )
            call_user_func( $this->log, 'refused: ' . $text );
        $this->drop( $id );
    }

    protected function drop( $id )
    {
        if ( !isset( $this->conns[$id] ) )
            return;
        @fclose( $this->conns[$id]['client'] );
        if ( $this->conns[$id]['up'] )
            @fclose( $this->conns[$id]['up'] );
        unset( $this->conns[$id] );
    }
}
