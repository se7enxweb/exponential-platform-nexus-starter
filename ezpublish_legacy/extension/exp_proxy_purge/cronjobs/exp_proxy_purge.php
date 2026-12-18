<?php
/**
 * Cron part exp_proxy_purge: runs LiteSpeed's cross-user check (LiteSpeed drivers), then sends the queued purges (batches larger than QueueThreshold, failed sends
 * queued again, and drivers that run a local command, which never run inside a web request).
 *
 * Run: php runcronjobs.php exp_proxy_purge
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

if ( !expProxyPurge::isEnabled() )
{
    $cli->output( 'exp_proxy_purge is disabled (exp_proxy_purge.ini [GeneralSettings] Enabled)' );
    return;
}
// LiteSpeed: the cross-user check (switches caching off with the kill switch if an anonymous visitor ever gets a
// signed-in page)
if ( expProxyPurgeLiteSpeed::drivers() && class_exists( 'ezpLiteSpeedCache' ) && !ezpLiteSpeedCache::killed()
     && eZINI::instance( 'exp_proxy_purge.ini' )->hasVariable( 'LiteSpeedSettings', 'Check' )
     && eZINI::instance( 'exp_proxy_purge.ini' )->variable( 'LiteSpeedSettings', 'Check' ) === 'enabled' )
{
    $check = expProxyPurgeLiteSpeed::check();
    $cli->output( 'exp_proxy_purge: LiteSpeed cross-user check ' . ( $check['ok'] ? 'passed' : 'FAILED, caching switched off: ' . implode( '; ', $check['problems'] ) )
        . ' (' . $check['checked'] . ' answers' . ( $check['leaks'] ? '; LiteSpeed headers reached the visitor: ' . implode( ', ', $check['leaks'] ) : '' ) . ')' );
}
$queued = count( expProxyPurge::queueFiles() );
if ( $queued === 0 )
{
    $cli->output( 'exp_proxy_purge: the queue is empty' );
    return;
}
$counts = expProxyPurge::processQueue( false );
$cli->output( sprintf( 'exp_proxy_purge: %d queue entries, %d requests sent, %d failed, %d dropped',
    $counts['entries'], $counts['sent'], $counts['failed'], $counts['dropped'] ) );
