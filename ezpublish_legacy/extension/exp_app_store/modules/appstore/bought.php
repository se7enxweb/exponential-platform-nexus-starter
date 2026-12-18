<?php
/**
 * Back from a store's checkout (policy appstore/buy): appstore/bought/<store>/(vendor)/<v>/(package)/<p>/(claim)/<token>.
 * The token is exchanged at that store (and only there) for the license key, which goes into the secret store
 * (expSecrets, appstore_license_<vendor>_<name>); then the app installs itself on every node with a licensed Composer
 * run (the key reaches Composer through COMPOSER_AUTH for that run only). Without appstore/install the key is kept
 * and the page says that an administrator installs it.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

require_once __DIR__ . '/../../classes/classes.php';
if ( method_exists( 'expAppStoreHttp', 'resetMemo' ) )
{
    expAppStoreHttp::resetMemo();
}
expAppStoreSources::reset();
expAppStoreCatalog::reset();
expAppStoreMarket::reset();

$Module = $Params['Module'];
$http = eZHTTPTool::instance();
$package = strtolower( (string)$Params['Vendor'] . '/' . (string)$Params['Package'] );
if ( !expAppStore::isPackageName( $package ) )
{
    return $Module->redirectTo( '/appstore/view/library' );
}
$back = '/appstore/view/app-detail/(vendor)/' . rawurlencode( (string)$Params['Vendor'] ) . '/(package)/' . rawurlencode( (string)$Params['Package'] );
$claimed = expAppStoreMarket::claim( (string)$Params['Store'], (string)$Params['Claim'], $package );
if ( !is_array( $claimed ) )
{
    $http->setSessionVariable( 'AppStoreError', 'The purchase of ' . $package . ' could not be completed here: ' . $claimed
        . '. The license is in your account on the store; an administrator can add its key under Setup > Secrets as '
        . expAppStoreMarket::secretName( $package ) . '.' );
    return $Module->redirectTo( $back );
}
eZDebug::writeNotice( 'App Store: license key of ' . $package . ' claimed from ' . $Params['Store'] . ' and stored as ' . $claimed['secret'], 'exp_app_store' );
if ( !expAppStore::canInstall() )
{
    $http->setSessionVariable( 'AppStoreNotice', 'Bought: the license key of ' . $package . ' is stored. Installing needs the policy appstore/install: an administrator installs it from this page.' );
    return $Module->redirectTo( $back );
}
// the newest release the registry offers to this key, installed with Composer (a licensed run)
$spec = expAppStoreInstaller::complete( array( 'action' => 'install', 'package' => $package, 'version' => '', 'method' => 'composer' ) );
if ( !is_array( $spec ) )
{
    $http->setSessionVariable( 'AppStoreError', 'Bought and the key stored, but the install could not start: ' . $spec );
    return $Module->redirectTo( $back );
}
$run = expAppStoreRun::create( $spec );
if ( !$run instanceof expAppStoreRun )
{
    $http->setSessionVariable( 'AppStoreError', 'Bought and the key stored, but the install could not start: ' . $run );
    return $Module->redirectTo( $back );
}
$run->start();
return $Module->redirectTo( '/appstore/view/history-detail/(run)/' . $run->data['id'] );
