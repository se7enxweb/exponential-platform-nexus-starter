<?php
/**
 * File containing the expReactUpgradeStepSsrBundle class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later
 * @package sevenx_themes_react
 */

/**
 * Puts the prebuilt SSR service (ssr/dist) in place when it is missing, so an update through Composer or xne, which
 * brings the extension's sources but not its build, never leaves the react siteaccess without its service.
 *
 * The bundle is the release asset of the installed version (ezinfo.php), accepted only when its SHA-256 equals the
 * one pinned in ssr/bundle.sha256 of that tagged release. The unpacked copy is marked with that checksum
 * (ssr/dist/.bundle.sha256), so a later release replaces it. A build without the mark (a developer's own `npm run
 * build`) is left alone.
 *
 * Listed in settings/upgrade.ini.append.php, so ./console exp:upgrade --apply (and xne upgrade) runs it.
 */
class expReactUpgradeStepSsrBundle extends expUpgradeBaseStep
{
    const REPOSITORY = 'https://github.com/se7enxweb/sevenx_themes_react';

    public function id()
    {
        return '6.0.15-sevenx-themes-react-ssr-bundle';
    }

    public function stage()
    {
        return 'scripts';
    }

    public function description()
    {
        return 'The prebuilt SSR service of sevenx_themes_react (ssr/dist), checked against its pinned SHA-256';
    }

    public function detect( expUpgradeContext $context )
    {
        $state = self::state();
        if ( $state['pin'] === '' )
            return self::effect( self::NOT_APPLICABLE, 'no ssr/bundle.sha256 (a source checkout): build with npm run build' );
        if ( !$state['built'] )
            return self::effect( self::MISSING, 'ssr/dist/server.js is missing' );
        if ( $state['mark'] === '' )
            return self::effect( self::PRESENT, 'ssr/dist is a local build (no bundle mark); left as it is' );
        if ( $state['mark'] !== $state['pin'] )
            return self::effect( self::MISSING, 'ssr/dist is the bundle ' . substr( $state['mark'], 0, 12 ) . ', the release pins ' . substr( $state['pin'], 0, 12 ) );
        return self::effect( self::PRESENT, 'ssr/dist is the pinned bundle of ' . $state['version'] );
    }

    public function plan( expUpgradeContext $context )
    {
        $state = self::state();
        if ( $state['pin'] === '' || ( $state['built'] && ( $state['mark'] === '' || $state['mark'] === $state['pin'] ) ) )
            return array();
        return array( 'download ' . self::assetName( $state['version'] ) . ', check its SHA-256 against ssr/bundle.sha256, unpack it into ssr/dist' );
    }

    public function apply( expUpgradeContext $context )
    {
        $state = self::state();
        if ( !self::plan( $context ) )
            return array( 'ssr/dist is in place' );
        $version = $state['version'];
        if ( $version === '' )
            throw new RuntimeException( 'cannot read the version of sevenx_themes_react from ezinfo.php' );

        $name = self::assetName( $version );
        $url = self::REPOSITORY . '/releases/download/v' . $version . '/' . $name;
        $data = self::download( $url );
        $got = hash( 'sha256', $data );
        if ( !hash_equals( $state['pin'], $got ) )
            throw new RuntimeException( "$name has the SHA-256 $got, the release pins " . $state['pin'] . '; nothing was changed' );

        $work = self::tempDirectory();
        $archive = $work . '/' . $name;
        if ( file_put_contents( $archive, $data ) === false )
            throw new RuntimeException( "cannot write $archive" );
        self::unpack( $archive, $work . '/x' );
        if ( !is_file( $work . '/x/dist/server.js' ) )
            throw new RuntimeException( "$name holds no dist/server.js" );

        $dist = self::directory() . '/ssr/dist';
        if ( !is_dir( $dist ) && !mkdir( $dist, 0755, true ) )
            throw new RuntimeException( "cannot create $dist" );
        self::copyTree( $work . '/x/dist', $dist );
        file_put_contents( $dist . '/.bundle.sha256', $got . "\n" );
        self::removeTree( $work );

        return array(
            "ssr/dist of $version put in place ($name, SHA-256 $got as pinned)",
            'restart the SSR service of the site (vcc node restart <site>, or systemctl restart exp-react-ssr@<user>) so it runs the new build',
        );
    }

    /**
     * Unpacks a .tar.gz into $to. The system tar when there is one; else PharData, with the phar stream wrapper the
     * kernel keeps unregistered put back only for the unpacking (and removed again after it).
     *
     * @param string $archive
     * @param string $to
     */
    public static function unpack( $archive, $to )
    {
        if ( !is_dir( $to ) && !mkdir( $to, 0700, true ) )
            throw new RuntimeException( "cannot create $to" );
        $tar = self::systemTar();
        if ( $tar !== '' )
        {
            exec( escapeshellarg( $tar ) . ' -xzf ' . escapeshellarg( $archive ) . ' -C ' . escapeshellarg( $to ) . ' 2>&1', $out, $code );
            if ( $code !== 0 )
                throw new RuntimeException( 'cannot unpack ' . basename( $archive ) . ': ' . implode( ' ', $out ) );
            return;
        }
        if ( !class_exists( 'PharData' ) )
            throw new RuntimeException( 'cannot unpack ' . basename( $archive ) . ': no tar program and no phar extension' );
        $restored = false;
        if ( !in_array( 'phar', stream_get_wrappers(), true ) )
            $restored = stream_wrapper_restore( 'phar' );
        try
        {
            $data = new PharData( $archive );
            $data->extractTo( $to, null, true );
        }
        catch ( Exception $e )
        {
            throw new RuntimeException( 'cannot unpack ' . basename( $archive ) . ': ' . $e->getMessage() );
        }
        finally
        {
            if ( $restored )
                stream_wrapper_unregister( 'phar' );
        }
    }

    /**
     * @return string the tar program, or '' when there is none (or exec() is disabled)
     */
    protected static function systemTar()
    {
        if ( !function_exists( 'exec' ) || in_array( 'exec', array_map( 'trim', explode( ',', (string)ini_get( 'disable_functions' ) ) ), true ) )
            return '';
        foreach ( array( '/usr/bin/tar', '/bin/tar', '/usr/local/bin/tar' ) as $tar )
            if ( is_file( $tar ) && is_executable( $tar ) )
                return $tar;
        return '';
    }

    /**
     * @return array{version: string, pin: string, built: bool, mark: string}
     */
    protected static function state()
    {
        $dir = self::directory();
        $pin = is_file( $dir . '/ssr/bundle.sha256' ) ? strtolower( substr( trim( (string)file_get_contents( $dir . '/ssr/bundle.sha256' ) ), 0, 64 ) ) : '';
        $mark = is_file( $dir . '/ssr/dist/.bundle.sha256' ) ? strtolower( substr( trim( (string)file_get_contents( $dir . '/ssr/dist/.bundle.sha256' ) ), 0, 64 ) ) : '';
        return array(
            'version' => self::version_(),
            'pin' => preg_match( '/^[0-9a-f]{64}$/', $pin ) ? $pin : '',
            'built' => is_file( $dir . '/ssr/dist/server.js' ),
            'mark' => preg_match( '/^[0-9a-f]{64}$/', $mark ) ? $mark : '',
        );
    }

    protected static function directory()
    {
        return eZExtension::baseDirectory() . '/sevenx_themes_react';
    }

    /**
     * The installed version, as ezinfo.php states it.
     *
     * @return string
     */
    protected static function version_()
    {
        $file = self::directory() . '/ezinfo.php';
        if ( !is_file( $file ) )
            return '';
        return preg_match( '/[\'"]Version[\'"]\s*=>\s*[\'"]([0-9][0-9A-Za-z.\-]*)[\'"]/', (string)file_get_contents( $file ), $m ) ? $m[1] : '';
    }

    protected static function assetName( $version )
    {
        return 'sevenx_themes_react-ssr-dist-' . $version . '.tar.gz';
    }

    /**
     * @param string $url
     * @return string
     */
    protected static function download( $url )
    {
        if ( function_exists( 'curl_init' ) )
        {
            $ch = curl_init( $url );
            curl_setopt_array( $ch, array(
                CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 5,
                CURLOPT_CONNECTTIMEOUT => 15, CURLOPT_TIMEOUT => 120, CURLOPT_FAILONERROR => true,
                CURLOPT_USERAGENT => 'Exponential upgrade (sevenx_themes_react)',
                CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTPS,
            ) );
            $data = curl_exec( $ch );
            $error = curl_error( $ch );
            curl_close( $ch );
            if ( !is_string( $data ) || $data === '' )
                throw new RuntimeException( "cannot download $url: $error" );
            return $data;
        }
        $context = stream_context_create( array( 'http' => array( 'timeout' => 120, 'follow_location' => 1, 'user_agent' => 'Exponential upgrade (sevenx_themes_react)' ) ) );
        $data = @file_get_contents( $url, false, $context );
        if ( !is_string( $data ) || $data === '' )
            throw new RuntimeException( "cannot download $url" );
        return $data;
    }

    protected static function tempDirectory()
    {
        $base = eZSys::cacheDirectory() . '/sevenx_themes_react-bundle-' . bin2hex( random_bytes( 6 ) );
        if ( !mkdir( $base, 0700, true ) )
            throw new RuntimeException( "cannot create $base" );
        return $base;
    }

    protected static function copyTree( $from, $to )
    {
        foreach ( new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $from, FilesystemIterator::SKIP_DOTS ), RecursiveIteratorIterator::SELF_FIRST ) as $item )
        {
            $target = $to . '/' . substr( $item->getPathname(), strlen( $from ) + 1 );
            if ( $item->isDir() )
            {
                if ( !is_dir( $target ) && !mkdir( $target, 0755, true ) )
                    throw new RuntimeException( "cannot create $target" );
            }
            elseif ( !copy( $item->getPathname(), $target ) )
                throw new RuntimeException( "cannot write $target" );
        }
    }

    protected static function removeTree( $dir )
    {
        foreach ( new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $dir, FilesystemIterator::SKIP_DOTS ), RecursiveIteratorIterator::CHILD_FIRST ) as $item )
            $item->isDir() ? @rmdir( $item->getPathname() ) : @unlink( $item->getPathname() );
        @rmdir( $dir );
    }
}
