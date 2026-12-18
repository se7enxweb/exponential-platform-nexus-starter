#!/usr/bin/env php
<?php
/**
 * Shows the purge settings, each driver's check, the queue and the last sends.
 *
 * Usage:
 *   php extension/exp_proxy_purge/bin/php/status.php   (or ./console ext:exp_proxy_purge:status)
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

require_once dirname( __FILE__ ) . '/../../../../autoload.php';

$cli = eZCLI::instance();
$script = eZScript::instance( array( 'description' => 'Show the proxy purge settings, driver checks, queue and last sends',
                                     'use-session' => false, 'use-modules' => true, 'use-extensions' => true ) );
$script->startup();
$options = $script->getOptions( '[entries:]', '', array( 'entries' => 'How many of the last sends to show (default 10)' ) );
$script->initialize();

$cli->output( 'Enabled:        ' . ( expProxyPurge::isEnabled() ? 'yes' : 'no' ) );
$cli->output( 'Change purges:  ' . expProxyPurge::changePurges() );
$cli->output( 'Tag header:     ' . ( expProxyPurge::tagHeader() !== '' ? expProxyPurge::tagHeader() : '(none)' ) );
$cli->output( 'Site URLs:      ' . ( expProxyPurge::siteUrls() ? implode( ' ', expProxyPurge::siteUrls() ) : '(none)' ) );
$cli->output( 'Queued:         ' . count( expProxyPurge::queueFiles() ) );
foreach ( expProxyPurge::drivers() as $name => $driver )
{
    $problems = $driver->check();
    $cli->output( 'Driver ' . $name . ' (' . $driver->type() . '): ' . ( $problems ? implode( '; ', $problems ) : 'ready' ) );
    foreach ( $driver->notes() as $note )
        $cli->output( '  info: ' . $note );
}
foreach ( array_slice( expProxyPurge::status(), 0, $options['entries'] ? (int)$options['entries'] : 10 ) as $entry )
{
    $cli->output( sprintf( '%s %-10s %d/%d ok %5d ms  %s', date( 'Y-m-d H:i:s', (int)$entry['time'] ), $entry['driver'],
        $entry['ok'], $entry['requests'], $entry['ms'], $entry['summary'] ) );
}
$script->shutdown( 0 );
