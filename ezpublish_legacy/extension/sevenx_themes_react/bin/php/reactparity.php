#!/usr/bin/env php
<?php
/**
 * @description Compare pages of the PHP media design with react_media: a normalized DOM diff (screenshots: P1)
 * @alias exp:react:parity
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x. All rights reserved.
 * @license MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later
 * @package sevenx_themes_react
 */

require 'autoload.php';
if ( !class_exists( 'expReactParityDom' ) )
    require_once __DIR__ . '/../../classes/expreactparitydom.php';

$cli = eZCLI::instance();
$script = eZScript::instance( array( 'description' => "Compare pages of the PHP media design with react_media\n" .
                                                      "Fetches each page twice: as the PHP media design renders it (request header\n" .
                                                      "X-Exp-SSR: off, which the front and the SSR service both honor) and as served\n" .
                                                      "(react_media's SSR service, or --ssr=<origin of the service> to ask it directly),\n" .
                                                      "and prints the normalized DOM similarity of body and head. Exit code 1 when a page\n" .
                                                      "is below --min (percent, default 100).\n" .
                                                      "\n" .
                                                      "./console exp:react:parity --url=https://www.example.com/react/\n" .
                                                      "./console exp:react:parity --url=https://www.example.com/react/ --ssr=http://127.0.0.1:7390 --json\n" .
                                                      "\n" .
                                                      "--screens=<dir> adds the screenshot diff (1440 and 960 at 200 %, light and dark). To come: the page\n" .
                                                      "set of the variations harness, speed and accessibility budgets.",
                                     'use-session' => false, 'use-modules' => false, 'use-extensions' => true ) );
$script->startup();
$options = $script->getOptions( '[url:*][ssr:][min:][json][show:][screens:]', '',
                                array( 'url' => 'a page of the react siteaccess (repeat for several)',
                                       'ssr' => 'the origin of the SSR service (http://127.0.0.1:<port>), to fetch the react page from it directly',
                                       'min' => 'the lowest body similarity that passes, in percent (default 100)',
                                       'json' => 'print the report as JSON',
                                       'show' => 'how many differing tokens to list per page (default 10)',
                                       'screens' => 'also compare screenshots (1440 and 960 at 200 %, light and dark) into this folder; needs Playwright in ssr/' ) );
$script->initialize();

$urls = (array)$options['url'];
if ( !$urls )
{
    $cli->error( 'USAGE: name at least one page with --url' );
    $script->shutdown( 2 );
}
$min = $options['min'] !== null ? (float)$options['min'] : 100.0;
$show = $options['show'] !== null ? (int)$options['show'] : 10;

function expReactParityFetch( $url, array $headers )
{
    $context = stream_context_create( array( 'http' => array( 'header' => implode( "\r\n", array_merge( array( 'User-Agent: exp-react-parity' ), $headers ) ),
                                                              'timeout' => 60, 'ignore_errors' => true ) ) );
    $body = @file_get_contents( $url, false, $context );
    $status = 0;
    $render = '';
    foreach ( isset( $http_response_header ) ? $http_response_header : array() as $line )
    {
        if ( preg_match( '#^HTTP/\S+ (\d{3})#', $line, $m ) )
            $status = (int)$m[1];
        if ( stripos( $line, 'X-Exp-Render:' ) === 0 )
            $render = trim( substr( $line, 13 ) );
    }
    return array( $status, $body === false ? '' : $body, $render );
}

$report = array();
$failed = 0;
foreach ( $urls as $url )
{
    list( $phpStatus, $php ) = expReactParityFetch( $url, array( 'X-Exp-SSR: off' ) );
    $reactUrl = $url;
    if ( $options['ssr'] )
        $reactUrl = rtrim( $options['ssr'], '/' ) . (string)parse_url( $url, PHP_URL_PATH );
    list( $reactStatus, $react, $render ) = expReactParityFetch( $reactUrl, array() );
    $row = array( 'url' => $url, 'statusMedia' => $phpStatus, 'statusReact' => $reactStatus, 'renderedBy' => $render ?: 'unknown' );
    foreach ( array( 'body', 'head' ) as $part )
    {
        $a = expReactParityDom::tokens( $php, $part );
        $b = expReactParityDom::tokens( $react, $part );
        $row[$part] = expReactParityDom::compare( $a, $b );
        if ( $part === 'body' )
            $row['onlyMedia'] = array_slice( array_values( array_diff( $a, $b ) ), 0, $show );
    }
    if ( $options['screens'] )
    {
        $dir = rtrim( $options['screens'], '/' ) . '/' . preg_replace( '#[^a-z0-9]+#i', '-', trim( (string)parse_url( $url, PHP_URL_PATH ), '/' ) ?: 'front' );
        $cmd = 'node ' . escapeshellarg( __DIR__ . '/../../ssr/scripts/screens.mjs' ) . ' ' . escapeshellarg( $url ) . ' ' . escapeshellarg( $dir )
             . ( $options['ssr'] ? ' --ssr=' . escapeshellarg( rtrim( $options['ssr'], '/' ) ) : '' );
        $lines = array();
        exec( $cmd . ' 2>&1', $lines, $code );
        $row['screens'] = array( 'dir' => $dir, 'exit' => $code, 'cases' => array_values( array_filter( array_map( function ( $l ) { return json_decode( $l, true ); }, $lines ) ) ) );
    }
    $row['pass'] = $phpStatus === $reactStatus && $row['body']['similarity'] >= $min;
    if ( !$row['pass'] )
        $failed++;
    $report[] = $row;
}

if ( $options['json'] )
    $cli->output( json_encode( $report, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) );
else
{
    foreach ( $report as $row )
    {
        $cli->output( sprintf( '%s  media %d / react %d (%s)  body %.2f%% (%d/%d tokens)  head %.2f%%  %s',
                               $row['url'], $row['statusMedia'], $row['statusReact'], $row['renderedBy'], $row['body']['similarity'],
                               $row['body']['matching'], max( $row['body']['a'], $row['body']['b'] ), $row['head']['similarity'],
                               $row['pass'] ? 'PASS' : 'FAIL' ) );
        foreach ( isset( $row['screens'] ) ? $row['screens']['cases'] : array() as $c )
            $cli->output( sprintf( '    screens %-12s %.3f %% of pixels, first screen %.3f %%', $c['case'], $c['percent'], $c['firstScreenPercent'] ) );
        foreach ( $row['onlyMedia'] as $token )
            $cli->output( '    only in media: ' . mb_substr( $token, 0, 140 ) );
    }
}
$cli->output( ( $failed ? 'FAIL' : 'PASS' ) . ': ' . ( count( $report ) - $failed ) . '/' . count( $report ) . " pages at or above $min %" );
$script->shutdown( $failed ? 1 : 0 );
