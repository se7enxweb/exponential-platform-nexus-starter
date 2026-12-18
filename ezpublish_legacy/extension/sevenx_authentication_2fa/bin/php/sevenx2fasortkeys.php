#!/usr/bin/env php
<?php
/**
 * sevenx_authentication_2fa - 7x Two-Factor and Social Authentication extension
 * Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * Usage:
 *   php extension/sevenx_authentication_2fa/bin/php/sevenx2fasortkeys.php [--dry-run]
 *
 * Up to 1.0.22 the 2FA field stored its whole value (the method, the secret, the recovery hashes and the app
 * passwords) as its sort key in ezcontentobject_attribute.sort_key_string as well. From 1.0.23 the sort key is
 * '1' when the field asks for a second step and '' otherwise. This rewrites the sort keys stored before, in every
 * version and language of every 2FA field. It can be run any number of times: a row that already has the right key
 * is left alone. --dry-run counts the rows it would change and changes nothing.
 *
 * Only counts are printed, never a stored value.
 *
 * @description Rewrite the sort keys of 2FA fields stored before 1.0.23 (they held the whole stored value).
 */

// @description Rewrite the sort keys of 2FA fields stored before 1.0.23 (they held the whole stored value).

require_once 'autoload.php';

$script = eZScript::instance(
    array(
        'description' => "sevenx_authentication_2fa: sort keys of the 2FA fields\n" .
                         "Rewrites sort_key_string of every 2FA field to '1' (second step on) or '' (off).\n",
        'use-session' => false,
        'use-modules' => false,
        'use-extensions' => true
    )
);

$script->startup();
$options = $script->getOptions( '[dry-run]', '', array( 'dry-run' => 'Count the rows that would change, change nothing' ) );
$script->initialize();

// The class is new in 1.0.23: found even before the autoloads are regenerated
require_once __DIR__ . '/../../classes/sevenxauthentication2fasortkeys.php';

$cli = eZCLI::instance();
$dryRun = (bool)$options['dry-run'];
$counts = sevenxAuthentication2faSortKeys::rewrite( eZDB::instance(), $dryRun );
if ( $counts === false )
{
    $cli->error( 'FAIL the 2FA fields could not be read' );
    $script->shutdown( 1 );
}
$cli->output( sprintf( '%s rows: %d, with the second step on: %d, %s: %d', $dryRun ? 'DRY' : 'PASS',
                       $counts['rows'], $counts['active'], $dryRun ? 'would change' : 'changed', $counts['changed'] ) );
if ( !$dryRun && $counts['changed'] )
    sevenxAuthentication2faHelper::authLog( '2fa_sort_keys_rewritten', 'cli' );
$script->shutdown( 0 );
