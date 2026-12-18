#!/usr/bin/env php
<?php
/**
 * Sends the queued purges now (what the cron part exp_proxy_purge does), or lists them with --dry-run.
 *
 * Usage:
 *   php extension/exp_proxy_purge/bin/php/queue.php [--dry-run]   (or ./console ext:exp_proxy_purge:queue)
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

require_once dirname( __FILE__ ) . '/../../../../autoload.php';

$cli = eZCLI::instance();
$script = eZScript::instance( array( 'description' => 'Send the queued proxy purges now (as the cron part does)',
                                     'use-session' => false, 'use-modules' => true, 'use-extensions' => true ) );
$script->startup();
$options = $script->getOptions( '[dry-run]', '', array( 'dry-run' => 'Show what would be sent; keep the queue' ) );
$script->initialize();

$counts = expProxyPurge::processQueue( (bool)$options['dry-run'] );
$cli->output( sprintf( '%s%d queue entries, %d requests %s, %d failed, %d dropped', $options['dry-run'] ? 'DRY: ' : '',
    $counts['entries'], $counts['sent'], $options['dry-run'] ? 'would be sent' : 'sent', $counts['failed'], $counts['dropped'] ) );
$script->shutdown( $counts['failed'] ? 1 : 0 );
