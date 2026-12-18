#!/usr/bin/env php
<?php
/**
 * The WebSocket server of Exponential Code (co-editing and, when enabled, the terminal) where Velocity's is not used
 *
 * Usage:
 *   ./console exp:code:ws [--listen=127.0.0.1:18791] [--seconds=N]
 * Run it as the web site's own user (a systemd service or a scheduled task), never as root: it refuses root.
 * Put it behind the web server's WebSocket proxy (wss) and set code.ini [CodeSettings] WebSocketUrl.
 *
 * @alias exp:code:ws
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

require_once getcwd() . '/autoload.php';

$cli = eZCLI::instance();
$script = eZScript::instance( array( 'description' => "The WebSocket server of Exponential Code: co-editing and, with code.ini [ShellSettings]\n" .
                                                      "Shell=enabled, the terminal. Runs as the web site's user, never as root.",
                                     'use-session' => false, 'use-modules' => true, 'use-extensions' => true ) );
$script->startup();
$options = $script->getOptions( '[listen:][seconds:]', '', array( 'listen' => 'host:port (default 127.0.0.1:18791)',
                                                                   'seconds' => 'stop after N seconds (tests)' ) );
$script->initialize();
if ( function_exists( 'posix_geteuid' ) && posix_geteuid() === 0 )
{
    $cli->error( 'FAIL exp:code:ws never runs as root: start it as the web site\'s user (runuser -u <user> -- ./console exp:code:ws)' );
    $script->shutdown( 1 );
}
$listen = $options['listen'] ? (string)$options['listen'] : '127.0.0.1:18791';
$settings = expCodeWsServer::settingsFromIni();
try
{
    $server = new expCodeWsServer( $listen, $settings, function ( $line ) use ( $cli ) {
        $cli->output( date( 'H:i:s' ) . ' ' . $line );
    } );
}
catch ( RuntimeException $e )
{
    $cli->error( 'FAIL ' . $e->getMessage() );
    $script->shutdown( 1 );
}
if ( function_exists( 'pcntl_async_signals' ) )
{
    pcntl_async_signals( true );
    pcntl_signal( SIGTERM, function () use ( $server ) { $server->stop(); } );
    pcntl_signal( SIGINT, function () use ( $server ) { $server->stop(); } );
}
$cli->output( 'PASS listening on ' . $listen . ' (terminal ' . ( $settings['shell'] ? 'enabled, idle ' . $settings['idle'] . ' s' : 'disabled' ) . ')' );
$server->run( (int)$options['seconds'] );
$cli->output( 'PASS stopped' );
$script->shutdown( 0 );
