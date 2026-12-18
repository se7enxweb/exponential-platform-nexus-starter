#!/usr/bin/env php
<?php
/**
 * LiteSpeed Cache: state, kill switch, cross-user check, purge everything and the server configuration.
 *
 * Usage:
 *   php extension/exp_proxy_purge/bin/php/litespeed.php [options]   (or ./console ext:exp_proxy_purge:litespeed)
 *   (no option)        the state: kernel headers, signed-in mode, tag prefix, kill switch, drivers
 *   --kill="reason"    kill switch on: every answer no-cache from now on, everything purged ("*")
 *   --revive           kill switch off
 *   --check            the cross-user check now (switches the kill switch on when it fails, unless --dry-run)
 *   --purge-all        everything LSCache holds for the vhost ("*")
 *   --config=ols|lsws|htaccess   the server configuration to write (--disable: the same with caching off;
 *                      --purge-from=127.0.0.1,10.0.0.5: the addresses allowed to send PURGE)
 *   --dry-run          send nothing
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

require_once dirname( __FILE__ ) . '/../../../../autoload.php';

$cli = eZCLI::instance();
$script = eZScript::instance( array( 'description' => 'LiteSpeed Cache: state, kill switch, cross-user check, purge everything, server configuration',
                                     'use-session' => false, 'use-modules' => true, 'use-extensions' => true ) );
$script->startup();
$options = $script->getOptions( '[kill:][revive][check][purge-all][config:][disable][purge-from:][dry-run]', '',
    array( 'kill' => 'Kill switch on, with the reason', 'revive' => 'Kill switch off', 'check' => 'Run the cross-user check',
           'purge-all' => 'Purge everything ("*")', 'config' => 'Print the server configuration: ols, lsws or htaccess',
           'disable' => 'With --config: the one-step disable (caching off)', 'purge-from' => 'With --config: addresses allowed to PURGE',
           'dry-run' => 'Send nothing' ) );
$script->initialize();

if ( $options['config'] )
{
    $text = expProxyPurgeLiteSpeed::serverConfig( (string)$options['config'], array(
        'disable' => (bool)$options['disable'],
        'purgeFrom' => $options['purge-from'] ? array_map( 'trim', explode( ',', (string)$options['purge-from'] ) ) : array( '127.0.0.1' ) ) );
    if ( $text === '' )
    {
        $cli->error( '--config takes ols, lsws or htaccess' );
        $script->shutdown( 2 );
    }
    $cli->output( $text, false );
    $script->shutdown( 0 );
}
if ( !class_exists( 'ezpLiteSpeedCache' ) )
{
    $cli->error( 'This kernel has no LiteSpeed support (ezpLiteSpeedCache, Exponential 6.0.15 or later).' );
    $script->shutdown( 1 );
}
$exit = 0;
if ( $options['kill'] )
{
    $ok = expProxyPurgeLiteSpeed::kill( 'console: ' . $options['kill'] );
    $cli->output( $ok ? 'Kill switch ON: every answer goes out no-cache; everything purged.' : 'FAIL: could not write the kill switch file ' . ezpLiteSpeedCache::killFile() );
    $exit = $ok ? 0 : 1;
}
elseif ( $options['revive'] )
{
    $ok = expProxyPurgeLiteSpeed::revive();
    $cli->output( $ok ? 'Kill switch OFF: LiteSpeed headers as configured again.' : 'FAIL: could not remove ' . ezpLiteSpeedCache::killFile() );
    $exit = $ok ? 0 : 1;
}
elseif ( $options['check'] )
{
    $r = expProxyPurgeLiteSpeed::check( null, !$options['dry-run'] );
    $cli->output( ( $r['ok'] ? 'PASS' : 'FAIL' ) . ': cross-user check, ' . $r['checked'] . ' answers' );
    foreach ( $r['problems'] as $p )
        $cli->output( '  ' . $p );
    foreach ( $r['leaks'] as $l )
        $cli->output( '  WARN header reached the visitor: ' . $l );
    $exit = $r['ok'] ? 0 : 1;
}
elseif ( $options['purge-all'] )
{
    foreach ( expProxyPurgeLiteSpeed::purgeEverything( (bool)$options['dry-run'] ) as $name => $results )
    {
        foreach ( $results as $res )
        {
            $cli->output( sprintf( '%s %s %s %s -> %s', $res['dry_run'] ? 'DRY' : ( $res['ok'] ? 'OK  ' : 'FAIL' ), $name,
                $res['request']['method'], $res['request']['url'], $res['status'] ) );
            if ( !$res['ok'] )
                $exit = 1;
        }
    }
}
$state = expProxyPurgeLiteSpeed::state();
$cli->output( 'Kernel headers:  ' . $state['enabled'] . ' (httpcache.ini [LiteSpeedSettings] Enabled)' );
$cli->output( 'Signed-in users: ' . $state['signed_in'] . ', private ' . $state['private_max_age'] . ' s; public ' . $state['public_max_age'] . ' s' );
$cli->output( 'Tag prefix:      ' . ( $state['tag_prefix'] !== '' ? $state['tag_prefix'] : '(none)' ) );
$cli->output( 'Kill switch:     ' . ( $state['killed'] ? 'ON (' . $state['kill_reason'] . ')' : 'off' ) );
$cli->output( 'Drivers:         ' . ( $state['drivers'] ? implode( ', ', $state['drivers'] ) : '(no litespeed driver)' ) );
$script->shutdown( $exit );
