<?php
/**
 * File containing the expCodeLocks class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * Soft locks: who has a file open for editing. A lock never stops anybody (that is the publish's base check and the
 * 3-way merge); it tells the others "Anna is editing this since 10:12". One JSON file below var/<site>/exp_code
 * (0600, written under flock); a lock lasts TTL seconds and is renewed by the editor's heartbeat.
 */
class expCodeLocks
{
    const TTL = 600;

    protected static function file()
    {
        return eZSys::varDirectory() . '/exp_code/locks.json';
    }

    /**
     * Runs $change on the lock table under an exclusive lock and stores what it returns.
     *
     * @param callable $change array => array
     * @return array the table after
     */
    protected static function update( callable $change )
    {
        $file = self::file();
        if ( !is_dir( dirname( $file ) ) )
            eZDir::mkdir( dirname( $file ), false, true );
        $fh = fopen( $file, 'c+' );
        if ( !$fh )
            return array();
        flock( $fh, LOCK_EX );
        $raw = stream_get_contents( $fh );
        $table = $raw ? json_decode( $raw, true ) : array();
        $table = is_array( $table ) ? $table : array();
        $now = time();
        foreach ( $table as $path => $holders )
        {
            foreach ( $holders as $uid => $h )
                if ( $h['until'] < $now )
                    unset( $table[$path][$uid] );
            if ( !$table[$path] )
                unset( $table[$path] );
        }
        $table = $change( $table );
        ftruncate( $fh, 0 );
        rewind( $fh );
        fwrite( $fh, json_encode( $table, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) );
        fflush( $fh );
        flock( $fh, LOCK_UN );
        fclose( $fh );
        @chmod( $file, 0600 );
        return $table;
    }

    /**
     * Takes or renews the user's lock of a file.
     *
     * @return array[] the other holders: user, name, since
     */
    public static function acquire( $path, $userID, $name, $now = null )
    {
        $now = $now === null ? time() : (int)$now;
        $table = self::update( function ( $t ) use ( $path, $userID, $name, $now ) {
            $since = isset( $t[$path][$userID] ) ? $t[$path][$userID]['since'] : $now;
            $t[$path][$userID] = array( 'name' => (string)$name, 'since' => $since, 'until' => $now + self::TTL );
            return $t;
        } );
        return self::others( $table, $path, $userID );
    }

    public static function release( $path, $userID )
    {
        self::update( function ( $t ) use ( $path, $userID ) {
            unset( $t[$path][$userID] );
            if ( isset( $t[$path] ) && !$t[$path] )
                unset( $t[$path] );
            return $t;
        } );
    }

    /** @return array[] who else holds a file */
    public static function holders( $path, $userID )
    {
        return self::others( self::update( function ( $t ) { return $t; } ), $path, $userID );
    }

    protected static function others( array $table, $path, $userID )
    {
        $out = array();
        foreach ( isset( $table[$path] ) ? $table[$path] : array() as $uid => $h )
            if ( (int)$uid !== (int)$userID )
                $out[] = array( 'user' => (int)$uid, 'name' => $h['name'], 'since' => $h['since'] );
        return $out;
    }
}
