<?php
/**
 * File containing the expCodeAssets class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The non-text side of the workbench (C3):
 * - info(): an image, font or other binary file for the viewer tab: size, type, dimensions, the file itself (base64,
 *   up to 5 MB) and where its name is used in the designs;
 * - compareBase(): for an override template, the base template it overrides;
 * - upstream(): the changes of that base template since the override was made (git, else the file times);
 * - tokens(): the design tokens of a stylesheet (--a4-*), their light and dark values and lines, for the token panel.
 */
class expCodeAssets
{
    const MAX_INLINE = 5242880;

    /**
     * @param expCodeWorkspace $workspace
     * @param string $path
     * @return array
     */
    public static function info( expCodeWorkspace $workspace, $path )
    {
        $abs = $workspace->absolute( $path );
        if ( !is_file( $abs ) )
            throw new expCodeException( 404, 'The file does not exist.' );
        $size = (int)filesize( $abs );
        $ext = strtolower( pathinfo( $path, PATHINFO_EXTENSION ) );
        $types = array( 'png' => 'image/png', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'gif' => 'image/gif', 'webp' => 'image/webp',
                        'avif' => 'image/avif', 'ico' => 'image/x-icon', 'svg' => 'image/svg+xml', 'woff' => 'font/woff', 'woff2' => 'font/woff2',
                        'ttf' => 'font/ttf', 'otf' => 'font/otf', 'eot' => 'application/vnd.ms-fontobject' );
        $type = isset( $types[$ext] ) ? $types[$ext] : 'application/octet-stream';
        $info = array( 'path' => $path, 'size' => $size, 'type' => $type, 'kind' => strpos( $type, 'image/' ) === 0 ? 'image' : ( strpos( $type, 'font/' ) === 0 || $ext === 'eot' ? 'font' : 'binary' ),
                       'width' => null, 'height' => null, 'data' => null, 'used' => array() );
        if ( $info['kind'] === 'image' && $ext !== 'svg' )
        {
            $dim = @getimagesize( $abs );
            if ( $dim )
            {
                $info['width'] = (int)$dim[0];
                $info['height'] = (int)$dim[1];
            }
        }
        // an SVG is shown as an image only from a data URL with its scripts and handlers removed; it opens as text too
        if ( $info['kind'] !== 'binary' && $size <= self::MAX_INLINE )
        {
            $data = (string)file_get_contents( $abs );
            if ( $ext === 'svg' )
                $data = preg_replace( array( '#<script\b.*?</script>#is', '/\son\w+\s*=\s*("[^"]*"|\'[^\']*\')/i', '/(href\s*=\s*["\'])\s*javascript:[^"\']*/i' ), array( '', '', '$1#' ), $data );
            $info['data'] = base64_encode( $data );
        }
        $info['used'] = self::usesOfName( $workspace, basename( $path ) );
        return $info;
    }

    /** Lines of design templates and stylesheets naming a file, at most 50, within 4 seconds */
    public static function usesOfName( expCodeWorkspace $workspace, $name )
    {
        $root = $workspace->root();
        $dirs = array( 'design' );
        foreach ( (array)eZExtension::activeExtensions() as $ext )
            if ( is_dir( $root . '/extension/' . $ext . '/design' ) )
                $dirs[] = 'extension/' . $ext . '/design';
        $found = array();
        $deadline = microtime( true ) + 4.0;
        foreach ( $dirs as $dir )
        {
            $it = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $root . '/' . $dir, FilesystemIterator::SKIP_DOTS | FilesystemIterator::FOLLOW_SYMLINKS ) );
            foreach ( $it as $file )
            {
                if ( microtime( true ) > $deadline || count( $found ) >= 50 )
                    break 2;
                if ( !preg_match( '/\.(tpl|css|js|stpl|twig|ini|php)$/', $file->getFilename() ) || $file->getSize() > 2097152 )
                    continue;
                $text = @file_get_contents( $file->getPathname() );
                if ( $text === false || strpos( $text, $name ) === false )
                    continue;
                foreach ( preg_split( '/\n/', $text ) as $i => $line )
                    if ( strpos( $line, $name ) !== false )
                    {
                        $found[] = array( 'path' => substr( $file->getPathname(), strlen( $root ) + 1 ), 'line' => $i + 1, 'text' => trim( substr( $line, 0, 160 ) ) );
                        break;
                    }
            }
        }
        return $found;
    }

    /**
     * The base template an override file overrides (the first chain it is a rule of).
     *
     * @param expCodeOverrides $overrides
     * @param string $path
     * @return array|null source, base, rule
     */
    public static function baseOf( expCodeOverrides $overrides, $path )
    {
        foreach ( $overrides->forFile( $path ) as $place )
            if ( $place['role'] === 'override' && !empty( $place['chain']['base'] ) )
                return array( 'source' => $place['source'], 'base' => preg_replace( '#^\./#', '', $place['chain']['base'] ), 'rule' => $place['rule'] );
        return null;
    }

    /**
     * The changes of the base template since the override was made: the override's first commit (or its file time),
     * then the base's commits after that and their diff.
     *
     * @param expCodeWorkspace $workspace
     * @param string $override
     * @param string $base
     * @return array since, how, commits[], diff, baseChanged
     */
    public static function upstream( expCodeWorkspace $workspace, $override, $base )
    {
        $oAbs = $workspace->absolute( $override );
        $bAbs = $workspace->absolute( $base );
        $since = null;
        $how = 'file times';
        $repo = expCodeGit::repositoryOf( $oAbs, $workspace->root() );
        if ( $repo )
        {
            $r = expCodeGit::run( $repo['top'], array( 'log', '--diff-filter=A', '--format=%aI', '--', $repo['path'] ) );
            $lines = array_filter( explode( "\n", trim( $r['out'] ) ) );
            if ( $r['code'] === 0 && $lines )
            {
                $since = end( $lines );
                $how = 'git';
            }
        }
        if ( $since === null && is_file( $oAbs ) )
            $since = date( 'c', filemtime( $oAbs ) );
        $result = array( 'since' => $since, 'how' => $how, 'commits' => array(), 'diff' => '', 'baseChanged' => null );
        $bRepo = expCodeGit::repositoryOf( $bAbs, $workspace->root() );
        if ( $since !== null && $bRepo )
        {
            $log = expCodeGit::run( $bRepo['top'], array( 'log', '--since=' . $since, '--format=%h%x09%aI%x09%an%x09%s', '--', $bRepo['path'] ) );
            foreach ( array_filter( explode( "\n", trim( $log['out'] ) ) ) as $line )
            {
                $f = explode( "\t", $line, 4 );
                if ( count( $f ) === 4 )
                    $result['commits'][] = array( 'hash' => $f[0], 'date' => $f[1], 'author' => $f[2], 'subject' => $f[3] );
            }
            if ( $result['commits'] )
            {
                $before = expCodeGit::run( $bRepo['top'], array( 'rev-list', '-1', '--before=' . $since, 'HEAD', '--', $bRepo['path'] ) );
                $rev = trim( $before['out'] );
                if ( $rev !== '' && preg_match( '/^[0-9a-f]{7,40}$/', $rev ) )
                {
                    $diff = expCodeGit::run( $bRepo['top'], array( 'diff', $rev . '..HEAD', '--', $bRepo['path'] ) );
                    $result['diff'] = substr( $diff['out'], 0, 200000 );
                }
            }
            $result['baseChanged'] = (bool)$result['commits'];
            $result['how'] = 'git';
        }
        else if ( $since !== null && is_file( $bAbs ) )
            $result['baseChanged'] = filemtime( $bAbs ) > strtotime( $since );
        return $result;
    }

    /**
     * The tokens of a stylesheet: the custom properties of :root (light) and of html[data-a4-theme="dark"] (dark).
     *
     * @param string $css
     * @return array name => light, dark, lightLine, darkLine
     */
    public static function tokens( $css )
    {
        $tokens = array();
        $lines = preg_split( '/\n/', (string)$css );
        $mode = null;
        $depth = 0;
        foreach ( $lines as $i => $line )
        {
            $code = preg_replace( '#/\*.*?\*/#', '', $line );
            if ( $depth === 0 )
            {
                if ( preg_match( '/^\s*(:root|html)\s*[,{]/', $code ) || preg_match( '/^\s*:root\b/', $code ) )
                    $mode = 'light';
                if ( strpos( $code, 'data-a4-theme="dark"' ) !== false || strpos( $code, "data-a4-theme='dark'" ) !== false || strpos( $code, 'data-a4-theme=dark' ) !== false )
                    $mode = 'dark';
            }
            if ( $mode !== null && preg_match( '/^\s*(--a4-[\w-]+)\s*:\s*([^;]+);/', $code, $m ) )
            {
                $name = $m[1];
                if ( !isset( $tokens[$name] ) )
                    $tokens[$name] = array( 'light' => null, 'dark' => null, 'lightLine' => null, 'darkLine' => null );
                if ( $tokens[$name][$mode] === null )
                {
                    $tokens[$name][$mode] = trim( $m[2] );
                    $tokens[$name][$mode . 'Line'] = $i + 1;
                }
            }
            $depth += substr_count( $code, '{' ) - substr_count( $code, '}' );
            if ( $depth <= 0 )
            {
                $depth = 0;
                if ( strpos( $code, '}' ) !== false )
                    $mode = null;
            }
        }
        return $tokens;
    }
}
