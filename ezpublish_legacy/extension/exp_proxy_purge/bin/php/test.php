#!/usr/bin/env php
<?php
/**
 * Tests the purge drivers: checks each driver's settings and sends a harmless purge (a tag and a URL no
 * page has), so a wrong address, a refused method or a bad token shows here and not on the next publish.
 *
 * Usage:
 *   php extension/exp_proxy_purge/bin/php/test.php [--driver=name] [--dry-run]   (or ./console ext:exp_proxy_purge:test)
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

require_once dirname( __FILE__ ) . '/../../../../autoload.php';

$cli = eZCLI::instance();
$script = eZScript::instance( array( 'description' => 'Test the purge drivers: settings check and a harmless purge',
                                     'use-session' => false, 'use-modules' => true, 'use-extensions' => true ) );
$script->startup();
$options = $script->getOptions( '[driver:][dry-run]', '',
    array( 'driver' => 'Only these drivers, comma-separated', 'dry-run' => 'Show the requests, send nothing' ) );
$script->initialize();

$names = $options['driver'] ? array_map( 'trim', explode( ',', (string)$options['driver'] ) ) : null;
$drivers = expProxyPurge::drivers( $names );
if ( !$drivers )
{
    $cli->error( 'No driver is configured (exp_proxy_purge.ini [GeneralSettings] Drivers[] and [Driver_<name>]).' );
    $script->shutdown( 1 );
}

$batch = new expProxyPurgeBatch();
$batch->addTag( 'exp-proxy-purge-test' );
foreach ( expProxyPurge::siteUrls() as $site )
    $batch->addUrl( $site . '/exp-proxy-purge-test' );

$cli->output( 'Tag header of the pages: ' . ( expProxyPurge::tagHeader() !== '' ? expProxyPurge::tagHeader() : '(none)' ) );
$failed = 0;
foreach ( $drivers as $name => $driver )
{
    $cli->output( $cli->stylize( 'bold', $name ) . ' (' . $driver->type() . ')' );
    $problems = $driver->check();
    foreach ( $problems as $problem )
        $cli->output( '  CHECK ' . $problem );
    if ( !$problems )
        $cli->output( '  CHECK settings look right' );
    $http = expProxyPurgeHttp::fromIni( (bool)$options['dry-run'] );
    if ( !$driver->canSendNow() && !$options['dry-run'] )
        $cli->output( '  (runs a local command: from the console it runs now)' );
    foreach ( $driver->send( $batch, $http ) as $result )
    {
        $request = $result['request'];
        $cli->output( sprintf( '  %s %s %s%s', $result['dry_run'] ? 'DRY ' : ( $result['ok'] ? 'PASS' : 'FAIL' ), $request['method'], $request['url'],
            $result['dry_run'] ? '' : ' -> ' . $result['status'] . ' after ' . $result['attempts'] . ' attempt(s)' . ( $result['error'] !== '' ? ' (' . $result['error'] . ')' : '' ) ) );
        foreach ( $result['dry_run'] ? $request['headers'] : array() as $header )
            $cli->output( '       ' . $header );
        if ( $result['dry_run'] && isset( $request['body'] ) && $request['body'] !== null )
            $cli->output( '       body: ' . $request['body'] );
        if ( !$result['ok'] )
            $failed++;
    }
    if ( $problems )
        $failed++;
}
$cli->output( $failed ? 'FAIL: ' . $failed . ' problem(s)' : 'PASS' );
$script->shutdown( $failed ? 1 : 0 );
