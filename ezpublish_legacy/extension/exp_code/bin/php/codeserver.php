#!/usr/bin/env php
<?php
/**
 * Runs code-server (installed by exp:code:install code-server) and its single sign-on proxy: code-server on
 * 127.0.0.1 without a password of its own, reachable only through the proxy, which lets in only browsers sent by
 * "Open in code-server" in Exponential Code. Never as root.
 *
 * Usage:
 *   ./console exp:code:server [--listen=127.0.0.1:18792] [--upstream=127.0.0.1:18793] [--seconds=N]
 *
 * @alias exp:code:server
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

require_once getcwd() . '/autoload.php';

$cli = eZCLI::instance();
$script = eZScript::instance( array( 'description' => "code-server behind the single sign-on proxy of Exponential Code (never as root)",
                                     'use-session' => false, 'use-modules' => true, 'use-extensions' => true ) );
$script->startup();
$options = $script->getOptions( '[listen:][upstream:][seconds:]', '', array( 'listen' => 'the proxy (default 127.0.0.1:18792)',
                                 'upstream' => 'code-server (default 127.0.0.1:18793)', 'seconds' => 'stop after N seconds (tests)' ) );
$script->initialize();
if ( function_exists( 'posix_geteuid' ) && posix_geteuid() === 0 )
{
    $cli->error( 'FAIL exp:code:server never runs as root: start it as the web site\'s user' );
    $script->shutdown( 1 );
}
$ini = eZINI::instance( 'code.ini' );
if ( !$ini->hasVariable( 'CodeServerSettings', 'CodeServer' ) || $ini->variable( 'CodeServerSettings', 'CodeServer' ) !== 'enabled' )
{
    $cli->error( 'FAIL code-server is disabled (code.ini [CodeServerSettings] CodeServer)' );
    $script->shutdown( 1 );
}
$state = expCodeInstaller::state();
$bin = $state['code-server']['path'];
if ( !$bin )
{
    $cli->error( 'FAIL code-server is not installed: ./console exp:code:install code-server --apply' );
    $script->shutdown( 1 );
}
$listen = $options['listen'] ? (string)$options['listen'] : '127.0.0.1:18792';
$upstream = $options['upstream'] ? (string)$options['upstream'] : '127.0.0.1:18793';
if ( !preg_match( '/^127\.0\.0\.1:\d+$/', $upstream ) )
{
    $cli->error( 'FAIL code-server listens on 127.0.0.1 only' );
    $script->shutdown( 1 );
}
$data = eZSys::rootDir() . '/var/lib/code-server/data';
eZDir::mkdir( $data, false, true );
$env = array( 'PATH' => '/usr/local/bin:/usr/bin:/bin', 'HOME' => $data, 'LANG' => 'C.UTF-8' );
$proc = proc_open( array( $bin, '--auth', 'none', '--bind-addr', $upstream, '--disable-telemetry', '--disable-update-check',
                          '--user-data-dir', $data . '/user', '--extensions-dir', $data . '/extensions', eZSys::rootDir() ),
                   array( 0 => array( 'file', '/dev/null', 'r' ), 1 => array( 'file', $data . '/code-server.log', 'a' ), 2 => array( 'file', $data . '/code-server.log', 'a' ) ),
                   $pipes, eZSys::rootDir(), $env );
if ( !is_resource( $proc ) )
{
    $cli->error( 'FAIL code-server did not start' );
    $script->shutdown( 1 );
}
$secure = $ini->hasVariable( 'CodeServerSettings', 'SecureCookie' ) ? $ini->variable( 'CodeServerSettings', 'SecureCookie' ) === 'enabled' : true;
$proxy = new expCodeProxy( $listen, $upstream, (int)$ini->variable( 'CodeServerSettings', 'SessionSeconds' ), $secure,
                           function ( $line ) use ( $cli ) { $cli->output( date( 'H:i:s' ) . ' ' . $line ); } );
if ( function_exists( 'pcntl_async_signals' ) )
{
    pcntl_async_signals( true );
    pcntl_signal( SIGTERM, function () use ( $proxy ) { $proxy->stop(); } );
    pcntl_signal( SIGINT, function () use ( $proxy ) { $proxy->stop(); } );
}
$cli->output( "PASS code-server on $upstream, the proxy on $listen" );
$proxy->run( (int)$options['seconds'] );
proc_terminate( $proc );
proc_close( $proc );
$cli->output( 'PASS stopped' );
$script->shutdown( 0 );
