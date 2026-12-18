#!/usr/bin/env php
<?php
/**
 * The Designer role of Exponential Code: visual/read, edit and publish limited to design files (dry run unless --apply)
 *
 * Usage:
 *   ./console exp:addcodepolicies [--apply] [--role=Designer]   (or ext:exp_code:addcodepolicies)
 *
 * @alias exp:addcodepolicies
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

// the console runs from the installation (the extension may be a symbolic link to a clone elsewhere)
require_once getcwd() . '/autoload.php';

$cli = eZCLI::instance();
$script = eZScript::instance( array( 'description' => "The Designer role of Exponential Code: visual/read, visual/edit and visual/publish\n" .
                                                      "limited to design files (Scope=design). A dry run unless --apply.",
                                     'use-session' => false, 'use-modules' => true, 'use-extensions' => true ) );
$script->startup();
$options = $script->getOptions( '[apply][role:]', '', array( 'apply' => 'create the role and add the policies',
                                                             'role' => 'the role name (default Designer)' ) );
$script->initialize();
$roleName = $options['role'] ? (string)$options['role'] : expCodePolicies::ROLE_NAME;
$plan = expCodePolicies::plan( $roleName );
if ( !$plan['role'] )
    $cli->output( "create the role $roleName" );
foreach ( $plan['add'] as $p )
    $cli->output( "add {$p['module']}/{$p['function']} (Scope " . implode( ', ', $p['limitations']['Scope'] ) . ')' );
if ( $plan['role'] && !$plan['add'] )
{
    $cli->output( "PASS: the role $roleName has every policy of Exponential Code, nothing to do" );
    $script->shutdown( 0 );
}
if ( !$options['apply'] )
{
    $cli->output( 'PASS: dry run, nothing changed; --apply writes. Assign the role to the designers\' group afterwards.' );
    $script->shutdown( 0 );
}
foreach ( expCodePolicies::apply( $roleName ) as $line )
    $cli->output( $line );
$cli->output( "PASS: the role $roleName is ready; assign it to the designers' group (Roles and policies)" );
$script->shutdown( 0 );
