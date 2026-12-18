<?php
/**
 * exp_proxy_purge/lspurge: LiteSpeed's purge endpoint. A cron part, a console command or an import has no response
 * of its own that LiteSpeed reads, so the LiteSpeed driver POSTs its purge to this view through the LiteSpeed
 * listener, and this view answers with the X-LiteSpeed-Purge header lines; LiteSpeed applies them and removes them
 * before the answer leaves the server.
 *
 * Refused (403) unless: the method is POST, the X-Exp-Purge-Token header equals the content of the driver's
 * TokenFile (mode 0600; compared in constant time), and the caller's address is in [LiteSpeedSettings]
 * PurgeAllowedAddresses[] (loopback by default). Never cached; the token is never logged.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

$answer = function ( $status, array $data ) {
    http_response_code( $status );
    header( 'Content-Type: application/json; charset=utf-8' );
    header( 'Cache-Control: no-store' );
    header( 'X-LiteSpeed-Cache-Control: no-cache' );
    echo json_encode( $data, JSON_UNESCAPED_SLASHES );
    eZExecution::cleanExit();
};

$method = isset( $_SERVER['REQUEST_METHOD'] ) ? strtoupper( $_SERVER['REQUEST_METHOD'] ) : 'GET';
if ( $method !== 'POST' )
{
    header( 'Allow: POST' );
    $answer( 405, array( 'ok' => false, 'error' => 'POST only' ) );
}

$ini = eZINI::instance( 'exp_proxy_purge.ini' );
$allowed = $ini->hasVariable( 'LiteSpeedSettings', 'PurgeAllowedAddresses' )
    ? array_values( array_filter( array_map( 'trim', (array)$ini->variable( 'LiteSpeedSettings', 'PurgeAllowedAddresses' ) ), 'strlen' ) )
    : array( '127.0.0.1', '::1' );
$remote = isset( $_SERVER['REMOTE_ADDR'] ) ? (string)$_SERVER['REMOTE_ADDR'] : '';
if ( !in_array( $remote, $allowed, true ) )
{
    expProxyPurge::log( 'REFUSED lspurge from ' . $remote . ' (not in PurgeAllowedAddresses[])' );
    $answer( 403, array( 'ok' => false, 'error' => 'address not allowed' ) );
}

// The token of the first LiteSpeed driver
$expected = null;
foreach ( expProxyPurge::drivers() as $driver )
{
    if ( $driver instanceof expProxyPurgeLitespeedDriver )
    {
        $settings = $driver->describe();
        $expected = expProxyPurgeDriver::readSecretFile( isset( $settings['TokenFile'] ) ? $settings['TokenFile'] : '', $error );
        break;
    }
}
$given = isset( $_SERVER['HTTP_X_EXP_PURGE_TOKEN'] ) ? (string)$_SERVER['HTTP_X_EXP_PURGE_TOKEN'] : '';
if ( $expected === null || $given === '' || !hash_equals( $expected, $given ) )
{
    expProxyPurge::log( 'REFUSED lspurge from ' . $remote . ' (' . ( $expected === null ? 'no LiteSpeed driver with a readable TokenFile' : 'wrong token' ) . ')' );
    $answer( 403, array( 'ok' => false, 'error' => 'token' ) );
}

$data = json_decode( (string)file_get_contents( 'php://input' ), true );
$lines = is_array( $data ) && isset( $data['purge'] ) ? (array)$data['purge'] : array();
$valid = array();
foreach ( $lines as $line )
{
    $line = (string)$line;
    // tags, url=<path>, "*", "stale," and "private,": no blank, quote, control character or line break
    if ( $line !== '' && strlen( $line ) <= 8000 && preg_match( '#^[A-Za-z0-9_.\-=/?&%~+:;@!$()*,\[\]]+$#', $line ) )
        $valid[] = $line;
}
if ( !$valid )
    $answer( 400, array( 'ok' => false, 'error' => 'nothing to purge' ) );

$replace = true;
foreach ( $valid as $line )
{
    header( 'X-LiteSpeed-Purge: ' . $line, $replace );
    $replace = false;
}
expProxyPurge::log( 'LSPURGE ' . count( $valid ) . ' line(s) for ' . $remote );
$answer( 200, array( 'ok' => true, 'lines' => count( $valid ) ) );
