<?php
/**
 * File containing the expCodeGit class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The git repository a file belongs to (the nearest folder with .git, the extension's own clone before the
 * installation's) and a commit of exactly one file in it. Never pushes. Commands run without a shell (argument
 * arrays), with a time limit.
 */
class expCodeGit
{
    /**
     * The repository of a file: the nearest folder with .git between the file and the installation (never above it),
     * or, for a file below a symbolic link inside the installation (an extension that is a clone elsewhere), between
     * the file's real folder and the link's target.
     *
     * @param string $absolute the file
     * @param string|null $root the installation (default eZSys::rootDir())
     * @return array|null array( 'top' => string, 'path' => string )
     */
    public static function repositoryOf( $absolute, $root = null )
    {
        $root = rtrim( $root === null ? eZSys::rootDir() : (string)$root, '/' );
        $absolute = (string)$absolute;
        if ( $root === '' || strpos( $absolute, $root . '/' ) !== 0 )
            return null;
        // the link closest to the installation, if the file lies below one
        $link = null;
        for ( $d = dirname( $absolute ); strlen( $d ) > strlen( $root ); $d = dirname( $d ) )
            if ( is_link( $d ) )
                $link = $d;
        if ( $link !== null )
        {
            $top = realpath( $link );
            $real = realpath( dirname( $absolute ) );
            if ( $top === false || $real === false || ( $real !== $top && strpos( $real, $top . '/' ) !== 0 ) )
                return null;
            for ( $d = $real; strlen( $d ) >= strlen( $top ); $d = dirname( $d ) )
            {
                if ( file_exists( $d . '/.git' ) )
                    return array( 'top' => $d, 'path' => ltrim( substr( $real . '/' . basename( $absolute ), strlen( $d ) ), '/' ) );
                if ( $d === $top )
                    break;
            }
            return null;
        }
        for ( $d = dirname( $absolute ); strlen( $d ) >= strlen( $root ); $d = dirname( $d ) )
        {
            if ( file_exists( $d . '/.git' ) )
                return array( 'top' => $d, 'path' => ltrim( substr( $absolute, strlen( $d ) ), '/' ) );
            if ( $d === $root )
                break;
        }
        return null;
    }

    /**
     * Runs git with arguments (no shell).
     *
     * @param string $top
     * @param string[] $args
     * @param array $env extra environment
     * @param int $seconds
     * @return array( 'code' => int, 'out' => string )
     */
    public static function run( $top, array $args, array $env = array(), $seconds = 30 )
    {
        $cmd = array_merge( array( 'git', '-C', (string)$top ), $args );
        $base = array( 'PATH' => getenv( 'PATH' ) ?: '/usr/local/bin:/usr/bin:/bin', 'HOME' => getenv( 'HOME' ) ?: sys_get_temp_dir(),
                       'GIT_TERMINAL_PROMPT' => '0', 'LC_ALL' => 'C' );
        $proc = @proc_open( $cmd, array( 0 => array( 'pipe', 'r' ), 1 => array( 'pipe', 'w' ), 2 => array( 'pipe', 'w' ) ), $pipes, null, $env + $base );
        if ( !is_resource( $proc ) )
            return array( 'code' => 127, 'out' => 'git could not be started' );
        fclose( $pipes[0] );
        stream_set_blocking( $pipes[1], false );
        stream_set_blocking( $pipes[2], false );
        $out = '';
        $deadline = microtime( true ) + $seconds;
        while ( true )
        {
            $out .= stream_get_contents( $pipes[1] ) . stream_get_contents( $pipes[2] );
            $status = proc_get_status( $proc );
            if ( !$status['running'] )
                break;
            if ( microtime( true ) > $deadline )
            {
                proc_terminate( $proc );
                $out .= "\n(git stopped after $seconds s)";
                break;
            }
            usleep( 20000 );
        }
        $out .= stream_get_contents( $pipes[1] ) . stream_get_contents( $pipes[2] );
        fclose( $pipes[1] );
        fclose( $pipes[2] );
        $code = proc_close( $proc );
        if ( isset( $status['running'] ) && !$status['running'] && $status['exitcode'] >= 0 )
            $code = $status['exitcode'];
        return array( 'code' => (int)$code, 'out' => rtrim( $out ) );
    }

    /**
     * Commits one file.
     *
     * @param string $absolute
     * @param string $message
     * @param string $authorName
     * @param string $authorEmail
     * @return array( 'ok' => bool, 'commit' => string, 'repository' => string, 'output' => string )
     */
    public static function commitFile( $absolute, $message, $authorName, $authorEmail )
    {
        $repo = self::repositoryOf( $absolute );
        if ( !$repo )
            return array( 'ok' => false, 'commit' => '', 'repository' => '', 'output' => 'the file is not in a git repository' );
        $env = array( 'GIT_AUTHOR_NAME' => (string)$authorName, 'GIT_AUTHOR_EMAIL' => (string)$authorEmail,
                      'GIT_COMMITTER_NAME' => (string)$authorName, 'GIT_COMMITTER_EMAIL' => (string)$authorEmail );
        $add = self::run( $repo['top'], array( 'add', '--', $repo['path'] ), $env );
        if ( $add['code'] !== 0 )
            return array( 'ok' => false, 'commit' => '', 'repository' => $repo['top'], 'output' => $add['out'] );
        $commit = self::run( $repo['top'], array( 'commit', '--no-verify', '-m', (string)$message, '--only', '--', $repo['path'] ), $env );
        if ( $commit['code'] !== 0 )
            return array( 'ok' => false, 'commit' => '', 'repository' => $repo['top'], 'output' => $commit['out'] );
        $head = self::run( $repo['top'], array( 'rev-parse', '--short', 'HEAD' ) );
        return array( 'ok' => true, 'commit' => trim( $head['out'] ), 'repository' => $repo['top'], 'output' => $commit['out'] );
    }

    /**
     * Commits several files of one repository in one commit.
     *
     * @param string $top
     * @param string[] $files paths inside the repository
     * @return array ok, commit, output
     */
    public static function commitFiles( $top, array $files, $message, $authorName, $authorEmail )
    {
        $env = array( 'GIT_AUTHOR_NAME' => (string)$authorName, 'GIT_AUTHOR_EMAIL' => (string)$authorEmail,
                      'GIT_COMMITTER_NAME' => (string)$authorName, 'GIT_COMMITTER_EMAIL' => (string)$authorEmail );
        $add = self::run( $top, array_merge( array( 'add', '-A', '--' ), $files ), $env );
        if ( $add['code'] !== 0 )
            return array( 'ok' => false, 'commit' => '', 'output' => $add['out'] );
        $commit = self::run( $top, array_merge( array( 'commit', '--no-verify', '-m', (string)$message, '--only', '--' ), $files ), $env );
        if ( $commit['code'] !== 0 )
            return array( 'ok' => false, 'commit' => '', 'output' => $commit['out'] );
        $head = self::run( $top, array( 'rev-parse', '--short', 'HEAD' ) );
        return array( 'ok' => true, 'commit' => trim( $head['out'] ), 'output' => $commit['out'] );
    }

    /**
     * A commit message in the house format: "<Prefix> <text>", the prefix one of CommitPrefixes[].
     *
     * @param string $prefix
     * @param string $text
     * @param string $path for the suggested text
     * @param string[] $prefixes
     * @return string
     */
    public static function message( $prefix, $text, $path, array $prefixes )
    {
        $prefix = in_array( $prefix, $prefixes, true ) ? $prefix : ( $prefixes ? $prefixes[0] : 'Updated:' );
        $text = trim( preg_replace( '/\s+/', ' ', (string)$text ) );
        if ( $text === '' )
            $text = 'The file ' . $path . ', published from Exponential Code';
        // the product name in a message (house rule)
        $text = preg_replace( '/\beZ ?Publish\b/i', 'Exponential', $text );
        return $prefix . ' ' . $text;
    }
}
