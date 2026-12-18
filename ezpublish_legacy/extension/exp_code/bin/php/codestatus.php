#!/usr/bin/env php
<?php
/**
 * The state of Exponential Code: the drafts table, the drafts, the editor assets, git, the roots
 *
 * Usage:
 *   ./console exp:code:status   (or ext:exp_code:codestatus)
 *
 * @alias exp:code:status
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

require_once getcwd() . '/autoload.php';

$cli = eZCLI::instance();
$script = eZScript::instance( array( 'description' => 'The state of Exponential Code (read only)',
                                     'use-session' => false, 'use-modules' => true, 'use-extensions' => true ) );
$script->startup();
$script->getOptions( '', '', array() );
$script->initialize();
$fails = 0;
$exists = expCodeSchema::exists();
if ( $exists === true )
    $cli->output( 'PASS table exp_code_draft exists, ' . expCodeDraft::countAll() . ' drafts' );
else
{
    $cli->output( 'FAIL table exp_code_draft ' . ( $exists === null ? 'unknown' : 'missing' ) . ': ./console exp:upgrade --apply' );
    $fails++;
}
$assets = \Exponential\View\Extension\ExpCode\Visual\Code::assetsBase();
foreach ( $assets as $name => $path )
{
    if ( $path === '' )
    {
        $cli->output( "FAIL editor assets: $name not found (extension exponential_editor_assets active?)" );
        $fails++;
    }
    else
        $cli->output( "PASS editor assets: $name at $path" );
}
$git = expCodeGit::run( eZSys::rootDir(), array( '--version' ) );
$cli->output( ( $git['code'] === 0 ? 'PASS ' : 'note ' ) . 'git: ' . $git['out'] );
$cli->output( 'PASS php -l binary: ' . expCodePublisher::phpBinary() );
$ws = new expCodeWorkspace();
foreach ( $ws->roots() as $root )
    $cli->output( '     root ' . $root['id'] . ': ' . ( $root['path'] === '' ? '.' : $root['path'] ) );
$plan = expCodePolicies::plan();
$cli->output( ( $plan['role'] && !$plan['add'] ? 'PASS' : 'note' ) . ' role Designer: ' . ( $plan['role'] ? count( $plan['add'] ) . ' policies missing' : 'missing (./console exp:addcodepolicies --apply)' ) );
$cli->output( $fails ? "FAIL: $fails problems" : 'PASS: Exponential Code is ready' );
$script->shutdown( $fails ? 1 : 0 );
