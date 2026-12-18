<?php
/**
 * File containing the expCodeJournal class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The journal of publishes and named changesets: one JSON file per publish below var/<site>/exp_code/journal (0600):
 * id, name, user, time, files (path, existed, backup, before, after), commits, reverted. A revert, the Timeline and
 * exp:code:rollback read it. Also the named changesets a user is putting together (groups of their drafts), kept in
 * var/<site>/exp_code/changesets/<user>.json, and the backups of the files.
 */
class expCodeJournal
{
    public static function dir()
    {
        return eZSys::varDirectory() . '/exp_code/journal';
    }

    public static function store( array $entry )
    {
        if ( !preg_match( '/^[0-9A-Za-z\-]+$/', (string)$entry['id'] ) )
            throw new expCodeException( 400, 'The journal entry is not valid.' );
        if ( !is_dir( self::dir() ) )
            eZDir::mkdir( self::dir(), false, true );
        $file = self::dir() . '/' . $entry['id'] . '.json';
        file_put_contents( $file, json_encode( $entry, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ), LOCK_EX );
        @chmod( $file, 0600 );
    }

    /** @return array|null */
    public static function load( $id )
    {
        if ( !preg_match( '/^[0-9A-Za-z\-]+$/', (string)$id ) )
            return null;
        $file = self::dir() . '/' . $id . '.json';
        $e = is_file( $file ) ? json_decode( (string)file_get_contents( $file ), true ) : null;
        return is_array( $e ) ? $e : null;
    }

    /**
     * The newest entries first.
     *
     * @param int $limit
     * @param string|null $path only entries with this file
     * @return array[]
     */
    public static function recent( $limit = 50, $path = null )
    {
        $files = (array)glob( self::dir() . '/*.json' );
        rsort( $files, SORT_STRING );
        $out = array();
        foreach ( $files as $f )
        {
            $e = json_decode( (string)file_get_contents( $f ), true );
            if ( !is_array( $e ) )
                continue;
            if ( $path !== null && !in_array( $path, array_column( $e['files'], 'path' ), true ) )
                continue;
            $out[] = $e;
            if ( count( $out ) >= $limit )
                break;
        }
        return $out;
    }

    /**
     * Files whose backups exist but that are gone now (deleted outside or by a revert), newest backup first.
     *
     * @param expCodeWorkspace $workspace
     * @param int $limit
     * @return array[] path, backup, time
     */
    public static function deletedFiles( expCodeWorkspace $workspace, $limit = 100 )
    {
        $root = expCodePublisher::backupRoot();
        $seen = array();
        $out = array();
        $dirs = (array)glob( $root . '/*', GLOB_ONLYDIR );
        rsort( $dirs, SORT_STRING );
        foreach ( $dirs as $dir )
        {
            $it = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $dir, FilesystemIterator::SKIP_DOTS ) );
            foreach ( $it as $file )
            {
                $rel = substr( $file->getPathname(), strlen( $dir ) + 1 );
                if ( isset( $seen[$rel] ) )
                    continue;
                $seen[$rel] = true;
                if ( !is_file( $workspace->root() . '/' . $rel ) )
                    $out[] = array( 'path' => $rel, 'backup' => $file->getPathname(), 'time' => $file->getMTime() );
                if ( count( $out ) >= $limit )
                    return $out;
            }
        }
        return $out;
    }

    /**
     * The backups of one file, newest first.
     *
     * @return array[] backup, time, id
     */
    public static function backupsOf( $path, $limit = 50 )
    {
        $out = array();
        $dirs = (array)glob( expCodePublisher::backupRoot() . '/*', GLOB_ONLYDIR );
        rsort( $dirs, SORT_STRING );
        foreach ( $dirs as $dir )
        {
            if ( is_file( $dir . '/' . $path ) )
                $out[] = array( 'backup' => $dir . '/' . $path, 'time' => filemtime( $dir . '/' . $path ), 'id' => basename( $dir ) );
            if ( count( $out ) >= $limit )
                break;
        }
        return $out;
    }

    /** A backup file, only from below the backup folder */
    public static function readBackup( $backup )
    {
        $root = realpath( expCodePublisher::backupRoot() );
        $real = realpath( (string)$backup );
        if ( $root === false || $real === false || strpos( $real, $root . '/' ) !== 0 || !is_file( $real ) )
            throw new expCodeException( 404, 'The backup does not exist.' );
        return (string)file_get_contents( $real );
    }

    // ------------------------------------------------------------------ named changesets in the making

    protected static function changesetFile( $userID )
    {
        return eZSys::varDirectory() . '/exp_code/changesets/' . (int)$userID . '.json';
    }

    /** @return array name => paths */
    public static function changesets( $userID )
    {
        $f = self::changesetFile( $userID );
        $c = is_file( $f ) ? json_decode( (string)file_get_contents( $f ), true ) : array();
        return is_array( $c ) ? $c : array();
    }

    public static function saveChangesets( $userID, array $sets )
    {
        $f = self::changesetFile( $userID );
        if ( !is_dir( dirname( $f ) ) )
            eZDir::mkdir( dirname( $f ), false, true );
        file_put_contents( $f, json_encode( $sets, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES ), LOCK_EX );
        @chmod( $f, 0600 );
    }

    /**
     * Puts a draft into a named changeset (out of any other), or out of all with $name "".
     */
    public static function assign( $userID, $path, $name )
    {
        $sets = self::changesets( $userID );
        foreach ( $sets as $n => $paths )
        {
            $sets[$n] = array_values( array_diff( $paths, array( $path ) ) );
            if ( !$sets[$n] && $n !== $name )
                unset( $sets[$n] );
        }
        if ( $name !== '' )
        {
            if ( !preg_match( '/^[\p{L}\p{N} _.:\-]{1,80}$/u', $name ) )
                throw new expCodeException( 400, 'The changeset name is not valid.' );
            $sets[$name] = array_values( array_unique( array_merge( isset( $sets[$name] ) ? $sets[$name] : array(), array( $path ) ) ) );
        }
        self::saveChangesets( $userID, $sets );
        return $sets;
    }
}
