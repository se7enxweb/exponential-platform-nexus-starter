#!/usr/bin/env php
<?php
/**
 * Purge by hand: the pages of nodes or objects (as a publish would), tags, URLs, prefixes or everything.
 *
 * Usage:
 *   php extension/exp_proxy_purge/bin/php/purge.php [options]   (or ./console ext:exp_proxy_purge:purge)
 *   --node=59975,2      the tags and URLs a change of these nodes purges
 *   --object=123        the tags of a change of these objects
 *   --tag=l2,pl2        these tags          --url=https://...   these URLs     --prefix=https://.../news/
 *   --all               everything          --driver=varnish    only these drivers
 *   --dry-run           show the requests, send nothing          --queue   queue for the cron part instead
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

require_once dirname( __FILE__ ) . '/../../../../autoload.php';

$cli = eZCLI::instance();
$script = eZScript::instance( array( 'description' => 'Purge pages from the reverse proxies and CDNs by node, object, tag, URL or prefix',
                                     'use-session' => false, 'use-modules' => true, 'use-extensions' => true ) );
$script->startup();
$options = $script->getOptions( '[node:][object:][tag:][url:][prefix:][all][driver:][dry-run][queue]', '',
    array( 'node' => 'Node IDs, comma-separated: the tags and URLs a change of them purges',
           'object' => 'Object IDs, comma-separated: the content tags of a change of them',
           'tag' => 'Purge tags, comma-separated (l2, pl2, c57, ez-all ...)',
           'url' => 'Absolute URLs, comma-separated',
           'prefix' => 'Absolute URL prefixes, comma-separated',
           'all' => 'Everything',
           'driver' => 'Only these drivers (names of [Driver_<name>]), comma-separated',
           'dry-run' => 'Show the requests, send nothing',
           'queue' => 'Queue the purge for the cron part instead of sending it' ) );
$script->initialize();

$list = function ( $value ) {
    return $value ? array_values( array_filter( array_map( 'trim', explode( ',', (string)$value ) ), 'strlen' ) ) : array();
};

$batch = new expProxyPurgeBatch();
$nodes = array_map( 'intval', $list( $options['node'] ) );
$objects = array_map( 'intval', $list( $options['object'] ) );
if ( $nodes || $objects )
{
    $batch->addTags( expProxyPurge::tagsForChange( $nodes, $objects, 'tags' ) );
    foreach ( expProxyPurge::urlsForNodes( $nodes ) as $url )
        $batch->addUrl( $url );
}
$batch->addTags( $list( $options['tag'] ) );
foreach ( $list( $options['url'] ) as $url )
    $batch->addUrl( $url );
foreach ( $list( $options['prefix'] ) as $prefix )
    $batch->addPrefix( $prefix );
if ( $options['all'] )
    $batch->setAll( true )->addTag( 'ez-all' );

if ( $batch->isEmpty() )
{
    $cli->error( 'Nothing to purge: give --node, --object, --tag, --url, --prefix or --all (--help lists them).' );
    $script->shutdown( 1 );
}
if ( !expProxyPurge::isEnabled() && !$options['dry-run'] )
    $cli->warning( 'exp_proxy_purge.ini [GeneralSettings] Enabled is disabled: sending anyway, as asked by hand.' );

$cli->output( 'Batch: ' . $batch->summary() );
$drivers = $options['driver'] ? $list( $options['driver'] ) : null;
if ( $options['queue'] )
{
    $ok = expProxyPurge::enqueue( $batch, $drivers && count( $drivers ) === 1 ? $drivers[0] : null );
    $cli->output( $ok ? 'Queued for the cron part exp_proxy_purge.' : 'Could not queue (see the log).' );
    $script->shutdown( $ok ? 0 : 1 );
}

$failed = 0;
foreach ( expProxyPurge::dispatch( $batch, (bool)$options['dry-run'], $drivers ) as $name => $results )
{
    $cli->output( $cli->stylize( 'bold', $name ) . ': ' . count( $results ) . ' request(s)' );
    foreach ( $results as $result )
    {
        $request = $result['request'];
        $state = $result['dry_run'] ? 'DRY' : ( !empty( $result['queued'] ) ? 'QUEUED' : ( $result['ok'] ? 'OK  ' : 'FAIL' ) );
        $cli->output( sprintf( '  %s %s %s%s', $state, $request['method'], $request['url'],
            $result['dry_run'] || !empty( $result['queued'] ) ? '' : ' -> ' . $result['status'] . ( $result['error'] !== '' ? ' (' . $result['error'] . ')' : '' ) ) );
        if ( $result['dry_run'] )
        {
            foreach ( $request['headers'] as $header )
                $cli->output( '       ' . $header );
            if ( isset( $request['body'] ) && $request['body'] !== null )
                $cli->output( '       body: ' . $request['body'] );
        }
        if ( !$result['ok'] )
            $failed++;
    }
}
$script->shutdown( $failed ? 1 : 0 );
