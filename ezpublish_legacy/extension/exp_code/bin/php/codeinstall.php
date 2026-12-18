#!/usr/bin/env php
<?php
/**
 * Installs an optional tool of Exponential Code (phpactor, code-server): pinned version, SHA-256 checked, into
 * var/lib/<tool>/<version>; a dry run unless --apply
 *
 * Usage:
 *   ./console exp:code:install                       the tools and what is installed
 *   ./console exp:code:install <tool> [--from=<file>] [--apply]
 *
 * @alias exp:code:install
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

require_once getcwd() . '/autoload.php';

$cli = eZCLI::instance();
$script = eZScript::instance( array( 'description' => "Installs an optional tool of Exponential Code: pinned, SHA-256 checked, into var/lib/<tool>.\n" .
                                                      "A dry run unless --apply; --from takes a local copy of the same release.",
                                     'use-session' => false, 'use-modules' => true, 'use-extensions' => true ) );
$script->startup();
$options = $script->getOptions( '[from:][apply]', '[tool]', array( 'from' => 'a local file of the same release', 'apply' => 'install' ) );
$script->initialize();
$tool = isset( $options['arguments'][0] ) ? (string)$options['arguments'][0] : '';
if ( $tool === '' )
{
    foreach ( expCodeInstaller::state() as $name => $s )
        $cli->output( sprintf( '%-12s %-14s %-4s %s', $name, $s['version'], $s['license'], $s['path'] ? 'installed: ' . $s['path'] : 'not installed' ) );
    $script->shutdown( 0 );
}
try
{
    foreach ( expCodeInstaller::install( $tool, $options['from'] ? (string)$options['from'] : null, (bool)$options['apply'] ) as $line )
        $cli->output( $line );
}
catch ( Exception $e )
{
    $cli->error( 'FAIL ' . $e->getMessage() );
    $script->shutdown( 1 );
}
$cli->output( $options['apply'] ? 'PASS' : 'PASS: dry run, nothing changed; --apply installs' );
$script->shutdown( 0 );
