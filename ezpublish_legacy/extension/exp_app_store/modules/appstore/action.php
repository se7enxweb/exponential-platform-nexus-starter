<?php
/**
 * Install, update, remove or roll back an app (POST, policy appstore/install): the form of an app's page, of Updates or of
 * a run's page. The run is written, started (a job of expqueue, or within this request), and the browser goes to
 * the run's page, which follows its progress.
 *
 * Posted: AppStoreAction (install, update, remove, rollback), Package, Version, Method, LocalChanges, Run (rollback), RemoveConfirmed (remove: 1, from the confirmation page).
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

$Module = $Params['Module'];
$http = eZHTTPTool::instance();
$post = function ( $name ) use ( $http ) { return $http->hasPostVariable( $name ) ? trim( (string)$http->postVariable( $name ) ) : ''; };
$action = $post( 'AppStoreAction' );
if ( !in_array( $action, expAppStoreRun::ACTIONS, true ) || $_SERVER['REQUEST_METHOD'] !== 'POST' )
{
    return $Module->redirectTo( '/appstore/view/discover' );
}

if ( $action === 'rollback' )
{
    $spec = array( 'action' => 'rollback', 'of' => $post( 'Run' ) );
}
elseif ( $action === 'remove' )
{
    // only from the confirmation page (appstore/view/remove), which posts RemoveConfirmed
    if ( $post( 'RemoveConfirmed' ) !== '1' )
    {
        return $Module->redirectTo( '/appstore/view/library' );
    }
    $spec = expAppStoreInstaller::complete( array( 'action' => 'remove',
        'package' => strpos( $post( 'Package' ), 'extension:' ) === 0 ? $post( 'Package' ) : strtolower( $post( 'Package' ) ) ) );
}
else
{
    // Install or Update from a list sends no version: the newest stable release the app's source names
    $version = $post( 'Version' );
    if ( $version === '' && in_array( $action, array( 'install', 'update' ), true ) && expAppStore::isPackageName( strtolower( $post( 'Package' ) ) ) )
    {
        $listed = expAppStoreSources::app( strtolower( $post( 'Package' ) ) );
        $version = $listed && isset( $listed['latest'] ) ? (string)$listed['latest'] : '';
    }
    $spec = expAppStoreInstaller::complete( array(
        'action'        => $action,
        'package'       => strtolower( $post( 'Package' ) ),
        'version'       => $version,
        'method'        => $post( 'Method' ),
        'local_changes' => $post( 'LocalChanges' ),
    ) );
}
$back = $post( 'RedirectURI' );
if ( $back === '' || $back[0] !== '/' || strpos( $back, '//' ) === 0 )
{
    $back = '/appstore/view/discover';
}
if ( !is_array( $spec ) )
{
    $http->setSessionVariable( 'AppStoreError', $spec );
    return $Module->redirectTo( $back );
}
$run = expAppStoreRun::create( $spec );
if ( !$run instanceof expAppStoreRun )
{
    $http->setSessionVariable( 'AppStoreError', $run );
    return $Module->redirectTo( $back );
}
eZDebug::writeNotice( 'App Store run ' . $run->data['id'] . ': ' . $run->data['label'] . ' by ' . $run->data['user'], 'exp_app_store' );
$run->start();
return $Module->redirectTo( '/appstore/view/history-detail/(run)/' . $run->data['id'] );
