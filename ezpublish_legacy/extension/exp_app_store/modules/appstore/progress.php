<?php
/**
 * The state of one run as JSON (status, progress, the results of the nodes, the log from a byte offset), which the
 * run's page asks for every two seconds while the run is queued or running.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

require_once __DIR__ . '/../../classes/classes.php';
// a persistent worker (Velocity) keeps the classes' memos from request to request: each request starts afresh
if ( method_exists( 'expAppStoreHttp', 'resetMemo' ) ) // a worker started before this version has the older class
{
    expAppStoreHttp::resetMemo();
}
expAppStoreSources::reset();
expAppStoreCatalog::reset();

$run = expAppStoreRun::fetch( (string)$Params['Run'] );
$from = isset( $Params['From'] ) ? max( 0, (int)$Params['From'] ) : 0;
if ( !$run )
{
    header( 'HTTP/1.1 404 Not Found' );
    $answer = array( 'error' => 'No such run' );
}
else
{
    $log = $run->log();
    $answer = array(
        'id'       => $run->data['id'],
        'status'   => $run->data['status'],
        'progress' => $run->data['progress'],
        'results'  => $run->data['results'],
        'log'      => (string)substr( $log, $from ),
        'next'     => strlen( $log ),
    );
}
header( 'Content-Type: application/json; charset=utf-8' );
header( 'Cache-Control: no-store' );
echo json_encode( $answer, JSON_UNESCAPED_SLASHES );
eZExecution::cleanExit();
