<?php
/**
 * Cronjob part requestshieldprune (runcronjobs.php requestshieldprune, once an hour): removes the counter files of
 * past windows from the request shield's file store (store-dir of the site's main rule file). The shield also sweeps
 * on a few requests, one small subdirectory at a time; this part takes the rest, so the store never grows without
 * bound. Only expired counter files (<window>-<slot>-<hash>.c) go: marks, lists, feeds and the secret stay.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_request_shield
 */

if ( !class_exists( 'expRequestShield' ) )
    require_once __DIR__ . '/../classes/exprequestshield.php';

$file = expRequestShield::ruleFile();
if ( !is_file( $file ) )
{
    $cli->output( "request shield prune: no main rule file ($file), nothing to do" );
    return;
}
if ( !expRequestShield::loadLibrary() || !class_exists( 'CjwNetwork\\RequestShield\\Store\\FileStore' )
     || !method_exists( 'CjwNetwork\\RequestShield\\Store\\FileStore', 'prune' ) )
{
    $cli->error( 'request shield prune: the library in lib/requestshield has no FileStore::prune()' );
    return;
}
try
{
    $settings = \CjwNetwork\RequestShield\Settings::load( $file, expRequestShield::cacheDir() );
}
catch ( \Throwable $e )
{
    $cli->error( 'request shield prune: the main rule file does not load: ' . $e->getMessage() );
    return;
}
$dir = (string)$settings->storeDir;
if ( $dir === '' || !is_dir( $dir ) )
{
    $cli->output( "request shield prune: no store directory ($dir), nothing to do" );
    return;
}
// Optional pacing for a large backlog: EXP_REQUEST_SHIELD_PRUNE_PAUSE_MS waits that long after each of the 256
// subdirectories, so a first prune of millions of files does not starve the disk.
$pauseMs = (int)getenv( 'EXP_REQUEST_SHIELD_PRUNE_PAUSE_MS' );
$started = microtime( true );
$store = new \CjwNetwork\RequestShield\Store\FileStore( $dir );
$removed = $store->prune( time(), function ( $removed, $i ) use ( $pauseMs )
{
    if ( $pauseMs > 0 )
        usleep( $pauseMs * 1000 );
    return true;
} );
$cli->output( sprintf( 'request shield prune: %d expired counter files removed from %s in %.1f s', $removed, $dir, microtime( true ) - $started ) );
