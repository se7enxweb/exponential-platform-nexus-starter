<?php
/**
 * File containing the expCodeTicket class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * One-time tickets for the WebSocket server (exp:code:ws): the administration issues one for a signed-in user
 * (co-editing a file, or a terminal), the browser presents it once when it connects. A ticket is 32 random bytes;
 * only its SHA-256 is stored (var/<site>/exp_code/tickets, 0600), with the user, the kind, the file, the expiry
 * (60 seconds), the origin of the administration page and a hash of the session cookie: the server accepts the
 * connection only from that origin and with that session cookie, and removes the ticket on first use.
 */
class expCodeTicket
{
    const TTL = 60;

    protected static function dir()
    {
        return eZSys::varDirectory() . '/exp_code/tickets';
    }

    /**
     * @param string $kind coedit|shell
     * @param array $data user, login, path ...
     * @param string $origin e.g. https://admin.example.com
     * @param string $cookieHash sha256 of "name=value" of the session cookie
     * @return string the ticket
     */
    public static function issue( $kind, array $data, $origin, $cookieHash )
    {
        $ticket = bin2hex( random_bytes( 32 ) );
        if ( !is_dir( self::dir() ) )
            eZDir::mkdir( self::dir(), false, true );
        self::sweep();
        $file = self::dir() . '/' . hash( 'sha256', $ticket ) . '.json';
        file_put_contents( $file, json_encode( array( 'kind' => (string)$kind, 'data' => $data, 'origin' => (string)$origin,
                                                      'cookie' => (string)$cookieHash, 'expires' => time() + self::TTL ) ), LOCK_EX );
        @chmod( $file, 0600 );
        return $ticket;
    }

    /**
     * Takes a ticket (single use): null when unknown, expired, of another kind, from another origin or without the
     * session cookie it was issued to.
     *
     * @param string $ticket
     * @param string $origin the Origin header of the connection
     * @param string $cookieHeader the Cookie header of the connection
     * @return array|null kind, data
     */
    public static function consume( $ticket, $origin, $cookieHeader, $now = null )
    {
        if ( !preg_match( '/^[0-9a-f]{64}$/', (string)$ticket ) )
            return null;
        $file = self::dir() . '/' . hash( 'sha256', $ticket ) . '.json';
        if ( !is_file( $file ) )
            return null;
        $t = json_decode( (string)file_get_contents( $file ), true );
        @unlink( $file );
        if ( !is_array( $t ) || $t['expires'] < ( $now === null ? time() : $now ) )
            return null;
        if ( !hash_equals( $t['origin'], (string)$origin ) )
            return null;
        if ( !self::hasCookie( $cookieHeader, $t['cookie'] ) )
            return null;
        return array( 'kind' => $t['kind'], 'data' => $t['data'] );
    }

    /** Whether one "name=value" of a Cookie header hashes to $hash */
    public static function hasCookie( $cookieHeader, $hash )
    {
        foreach ( explode( ';', (string)$cookieHeader ) as $pair )
            if ( $hash !== '' && hash_equals( (string)$hash, hash( 'sha256', trim( $pair ) ) ) )
                return true;
        return false;
    }

    /** The hash of the current request's session cookie ("" without a session) */
    public static function sessionCookieHash()
    {
        $name = session_name();
        if ( $name && isset( $_COOKIE[$name] ) )
            return hash( 'sha256', $name . '=' . $_COOKIE[$name] );
        return '';
    }

    /** The origin of the current request (scheme, host, port) */
    public static function requestOrigin()
    {
        $https = ( isset( $_SERVER['HTTPS'] ) && $_SERVER['HTTPS'] !== 'off' ) || ( isset( $_SERVER['HTTP_X_FORWARDED_PROTO'] ) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https' );
        $host = isset( $_SERVER['HTTP_HOST'] ) ? (string)$_SERVER['HTTP_HOST'] : '';
        return ( $https ? 'https' : 'http' ) . '://' . $host;
    }

    /** Removes expired tickets */
    public static function sweep()
    {
        foreach ( (array)glob( self::dir() . '/*.json' ) as $f )
            if ( @filemtime( $f ) < time() - 2 * self::TTL )
                @unlink( $f );
    }
}
