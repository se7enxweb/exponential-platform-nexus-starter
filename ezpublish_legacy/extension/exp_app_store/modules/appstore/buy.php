<?php
/**
 * Buy an app (POST, policy appstore/buy): the Buy button of an app's page. The browser goes to the store's checkout
 * (exp_app_market, appstore.ini [Market] Stores), which sends it back to appstore/bought with the claim token after
 * payment. Nothing is paid or stored here.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

require_once __DIR__ . '/../../classes/classes.php';
expAppStoreMarket::reset();

$Module = $Params['Module'];
$store = (string)$Params['Store'];
$package = strtolower( (string)$Params['Vendor'] . '/' . (string)$Params['Package'] );
$back = '/appstore/view/app-detail/(vendor)/' . rawurlencode( (string)$Params['Vendor'] ) . '/(package)/' . rawurlencode( (string)$Params['Package'] );
if ( $_SERVER['REQUEST_METHOD'] !== 'POST' || !expAppStore::isPackageName( $package ) )
{
    return $Module->redirectTo( expAppStore::isPackageName( $package ) ? $back : '/appstore/view/discover' );
}
$url = expAppStoreMarket::buyURL( $store, $package );
if ( $url === null )
{
    eZHTTPTool::instance()->setSessionVariable( 'AppStoreError', 'The store ' . $store . ' does not sell ' . $package . ' now.' );
    return $Module->redirectTo( $back );
}
eZDebug::writeNotice( 'App Store: ' . eZUser::currentUser()->attribute( 'login' ) . ' opens the checkout of ' . $package . ' at ' . $store, 'exp_app_store' );
eZHTTPTool::redirect( $url );
eZExecution::cleanExit();
