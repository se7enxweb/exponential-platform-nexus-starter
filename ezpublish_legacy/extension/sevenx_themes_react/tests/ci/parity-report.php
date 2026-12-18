<?php
/**
 * Reads the JSON report of exp:react:parity (bin/php/reactparity.php --json) and prints one line per page, a Markdown
 * table for the job summary (second argument), and exits 1 when a page failed or was not rendered by the SSR service.
 *
 *   php tests/ci/parity-report.php parity.json [summary.md] [label]
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x. All rights reserved.
 * @license MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later
 * @package sevenx_themes_react
 */

$file = isset( $argv[1] ) ? $argv[1] : 'parity.json';
$summary = isset( $argv[2] ) ? $argv[2] : '';
$label = isset( $argv[3] ) ? $argv[3] : '';
$text = (string)@file_get_contents( $file );
// exp:react:parity --json prints its verdict line after the JSON
$end = strrpos( $text, "\n]" );
$rows = json_decode( $end === false ? $text : substr( $text, 0, $end + 2 ), true );
if ( !is_array( $rows ) || !$rows )
{
    fwrite( STDERR, "FAIL no parity report in $file:\n" . substr( (string)@file_get_contents( $file ), 0, 2000 ) . "\n" );
    exit( 1 );
}
$failed = 0;
$table = "### Parity" . ( $label !== '' ? " on $label" : '' ) . "\n\n| Page | PHP | Node | Rendered by | Body | Head | |\n|---|---|---|---|---|---|---|\n";
foreach ( $rows as $r )
{
    $ok = !empty( $r['pass'] ) && $r['renderedBy'] === 'react-ssr';
    if ( !$ok )
        $failed++;
    $path = (string)parse_url( $r['url'], PHP_URL_PATH );
    printf( "%s %-60s PHP %s Node %s %-10s body %6.2f %%  head %6.2f %%\n", $ok ? 'PASS' : 'FAIL', $path, $r['statusMedia'], $r['statusReact'],
            $r['renderedBy'], $r['body']['similarity'], $r['head']['similarity'] );
    if ( !$ok && !empty( $r['onlyMedia'] ) )
        foreach ( array_slice( $r['onlyMedia'], 0, 8 ) as $token )
            echo "       only in media: ", substr( $token, 0, 200 ), "\n";
    $table .= sprintf( "| %s | %s | %s | %s | %.2f %% | %.2f %% | %s |\n", $path, $r['statusMedia'], $r['statusReact'], $r['renderedBy'],
                       $r['body']['similarity'], $r['head']['similarity'], $ok ? 'pass' : '**fail**' );
}
if ( $summary !== '' )
    file_put_contents( $summary, $table . "\n", FILE_APPEND );
echo $failed ? "FAIL $failed of " . count( $rows ) . " pages\n" : "PASS all " . count( $rows ) . " pages\n";
exit( $failed ? 1 : 0 );
