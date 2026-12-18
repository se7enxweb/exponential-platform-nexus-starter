<?php
/**
 * File containing the expCodeLogs class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The newest log lines that name a file of the installation and a line (template errors "@ <file>:<line>", PHP
 * "in <file> on line <n>" and "<file>:<n>"), from var/log/error.log and warning.log, as entries the workbench opens
 * at that line.
 */
class expCodeLogs
{
    /**
     * @param string $root
     * @param int $limit
     * @param string[]|null $files for tests
     * @return array[] time, log, path, line, message
     */
    public static function entries( $root, $limit = 100, array $files = null )
    {
        $root = rtrim( $root, '/' );
        if ( $files === null )
        {
            $files = array();
            foreach ( array( 'error.log', 'warning.log' ) as $log )
                foreach ( array( eZSys::varDirectory() . '/log/' . $log, 'var/log/' . $log ) as $f )
                    if ( is_file( $f ) )
                    {
                        $files[$log] = $f;
                        break;
                    }
        }
        $out = array();
        foreach ( $files as $log => $f )
        {
            $fh = fopen( $f, 'r' );
            if ( !$fh )
                continue;
            fseek( $fh, max( 0, filesize( $f ) - 1048576 ) );
            $chunk = (string)stream_get_contents( $fh );
            fclose( $fh );
            $time = '';
            $last = '';
            foreach ( preg_split( '/\n/', $chunk ) as $line )
            {
                if ( preg_match( '/^\[ ([^\]]+) \]/', $line, $t ) )
                    $time = trim( $t[1] );
                $hits = array();
                if ( preg_match( '/@ (?:\.\/)?([\w\/.\-]+\.(?:tpl|stpl|twig)):(\d+)/', $line, $m ) )
                    $hits[] = array( $m[1], (int)$m[2] );
                if ( preg_match( '/ in ((?:\/|\.\/)?[\w\/.\-]+\.php)(?: on line |:)(\d+)/', $line, $m ) )
                    $hits[] = array( $m[1], (int)$m[2] );
                foreach ( $hits as $h )
                {
                    $path = preg_replace( '#^\./#', '', $h[0] );
                    if ( strpos( $path, $root . '/' ) === 0 )
                        $path = substr( $path, strlen( $root ) + 1 );
                    if ( $path === '' || $path[0] === '/' || strpos( $path, 'var/' ) === 0 || strpos( $path, '..' ) !== false )
                        continue;
                    $key = $path . ':' . $h[1] . ':' . $log;
                    $out[$key] = array( 'time' => $time, 'log' => $log, 'path' => $path, 'line' => $h[1], 'message' => trim( substr( preg_replace( '/^\[[^\]]*\]\s*(\[[^\]]*\]\s*)*/', '', $line ), 0, 240 ) ) );
                }
            }
        }
        return array_slice( array_reverse( array_values( $out ) ), 0, $limit );
    }
}
