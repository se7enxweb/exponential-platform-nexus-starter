<?php
/**
 * File containing the expCodeInstaller class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * ./console exp:code:install <tool>: a pinned, checksum-verified download of an optional tool into
 * var/lib/<tool>/<version>, and its path written to settings/override/code.ini.append.php [InstallSettings]
 * (through the kernel's INI editor, with a backup). The versions and SHA-256 sums are those of this release; they
 * were checked against the digests the forge publishes for the release assets.
 */
class expCodeInstaller
{
    const TOOLS = array(
        'phpactor' => array( 'version' => '2026.10.07.0', 'license' => 'MIT', 'kind' => 'file', 'name' => 'phpactor.phar',
                             'url' => 'https://github.com/phpactor/phpactor/releases/download/2026.10.07.0/phpactor.phar',
                             'sha256' => 'b28bf6166e016d539fc2f2aec18ef918b12590e436a6f1ccbdf30b5bbdbdb16b', 'run' => 'phpactor.phar',
                             'setting' => 'PhpactorPath' ),
        'code-server' => array( 'version' => '4.145.0', 'license' => 'MIT', 'kind' => 'tar.gz', 'name' => 'code-server-4.145.0-linux-amd64.tar.gz',
                                'url' => 'https://github.com/coder/code-server/releases/download/v4.145.0/code-server-4.145.0-linux-amd64.tar.gz',
                                'sha256' => '771bf6038658034d7caf509fcc44af50f0b8bdac5e738177b6cf9c4181dd3382', 'run' => 'code-server-4.145.0-linux-amd64/bin/code-server',
                                'platform' => 'Linux-x86_64', 'setting' => 'CodeServerPath' ),
    );

    /** The folder of a tool's version */
    public static function dir( $tool )
    {
        return eZSys::rootDir() . '/var/lib/' . $tool . '/' . self::TOOLS[$tool]['version'];
    }

    /**
     * What is installed: tool => path of the program or null.
     *
     * @return array
     */
    public static function state()
    {
        $out = array();
        foreach ( self::TOOLS as $tool => $t )
        {
            $run = self::dir( $tool ) . '/' . $t['run'];
            $out[$tool] = array( 'version' => $t['version'], 'path' => is_file( $run ) ? $run : null, 'license' => $t['license'] );
        }
        return $out;
    }

    /**
     * Installs a tool: download (or a local copy with $from), SHA-256 check, unpack, setting.
     *
     * @param string $tool
     * @param string|null $from a local file of the same release (offline installations)
     * @param bool $apply false: only what would happen
     * @return string[] output lines
     * @throws RuntimeException
     */
    public static function install( $tool, $from = null, $apply = false )
    {
        if ( !isset( self::TOOLS[$tool] ) )
            throw new RuntimeException( 'unknown tool ' . $tool . ' (' . implode( ', ', array_keys( self::TOOLS ) ) . ')' );
        $t = self::TOOLS[$tool];
        $out = array();
        if ( isset( $t['platform'] ) && PHP_OS_FAMILY . '-' . php_uname( 'm' ) !== $t['platform'] )
            throw new RuntimeException( $tool . ' ' . $t['version'] . ' is built for ' . $t['platform'] . ', this is ' . PHP_OS_FAMILY . '-' . php_uname( 'm' ) );
        $dir = self::dir( $tool );
        $run = $dir . '/' . $t['run'];
        if ( is_file( $run ) )
            return array( "$tool {$t['version']} is installed: $run" );
        $out[] = ( $from ? "copy $from" : "download {$t['url']}" ) . " (SHA-256 {$t['sha256']})";
        $out[] = "into $dir, setting code.ini [InstallSettings] {$t['setting']}";
        if ( !$apply )
            return $out;
        eZDir::mkdir( $dir, false, true );
        $file = $dir . '/' . $t['name'] . '.part';
        if ( $from )
        {
            if ( !is_file( $from ) || !copy( $from, $file ) )
                throw new RuntimeException( "cannot read $from" );
        }
        else
        {
            $fh = fopen( $file, 'wb' );
            $ch = curl_init( $t['url'] );
            curl_setopt_array( $ch, array( CURLOPT_FILE => $fh, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 5, CURLOPT_TIMEOUT => 1800,
                                           CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTPS,
                                           CURLOPT_SSL_VERIFYPEER => true, CURLOPT_USERAGENT => 'Exponential-Code-Installer' ) );
            $ok = curl_exec( $ch );
            $err = curl_error( $ch );
            curl_close( $ch );
            fclose( $fh );
            if ( !$ok )
            {
                @unlink( $file );
                throw new RuntimeException( 'download failed: ' . $err );
            }
        }
        $sum = hash_file( 'sha256', $file );
        if ( !hash_equals( $t['sha256'], $sum ) )
        {
            @unlink( $file );
            throw new RuntimeException( "checksum mismatch: $sum, expected {$t['sha256']}; nothing installed" );
        }
        $out[] = 'PASS SHA-256 ' . $sum;
        if ( $t['kind'] === 'file' )
        {
            rename( $file, $run );
            chmod( $run, 0755 );
        }
        else
        {
            $r = expCodePublisher::runCommand( array( 'tar', '-xzf', $file, '-C', $dir, '--no-same-owner' ), 1800, $dir );
            @unlink( $file );
            if ( $r['code'] !== 0 || !is_file( $run ) )
                throw new RuntimeException( 'unpacking failed: ' . trim( substr( $r['out'], -300 ) ) );
        }
        $out[] = 'PASS installed ' . $run;
        $editor = new expIniEditor( expIniEditor::scope( 'global' ), 'code.ini' );
        $editor->set( 'InstallSettings', $t['setting'], $run );
        $editor->save( array( 'backup' => true ) );
        $out[] = 'PASS ' . $editor->relativePath() . ' [InstallSettings] ' . $t['setting'] . '=' . $run;
        return $out;
    }
}
