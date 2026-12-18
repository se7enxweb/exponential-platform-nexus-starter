<?php
/**
 * exp_proxy_purge module: the status page (GET only; it changes nothing), the LiteSpeed actions of the status page
 * (POST: purge, kill switch) and LiteSpeed's purge endpoint (POST with the token, for cron parts and the console).
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */
$Module = array( 'name' => 'exp_proxy_purge', 'variable_params' => false );

$ViewList = array();
$ViewList['status'] = array(
    'script' => 'status.php',
    'functions' => array( 'status' ),
    'default_navigation_part' => 'ezsetupnavigationpart',
    'params' => array() );
$ViewList['litespeed'] = array(
    'script' => 'litespeed.php',
    'functions' => array( 'purge' ),
    'default_navigation_part' => 'ezsetupnavigationpart',
    'single_post_actions' => array( 'PurgeAllButton' => 'PurgeAll', 'PurgeTagButton' => 'PurgeTag', 'PurgeUrlButton' => 'PurgeUrl',
                                    'KillButton' => 'Kill', 'ReviveButton' => 'Revive' ),
    'params' => array() );
// The purge endpoint answers anonymous callers (site.ini [RoleSettings] PolicyOmitList[]): it checks the token of
// the LiteSpeed driver and the caller's address itself.
$ViewList['lspurge'] = array(
    'script' => 'lspurge.php',
    'params' => array() );

$FunctionList = array();
$FunctionList['status'] = array();
$FunctionList['purge'] = array();
