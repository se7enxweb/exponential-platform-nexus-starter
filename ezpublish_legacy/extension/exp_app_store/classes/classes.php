<?php
/**
 * Loads the App Store's classes when the autoload array does not know them yet: an extension installed or updated
 * while a web server keeps PHP alive (Velocity, a persistent worker) would otherwise answer "class not found" until
 * the autoloads are regenerated and the server restarted. The module views and the command line include it.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

foreach ( array(
    'expAppStore'                         => 'expappstore.php',
    'expAppStoreHttp'                     => 'expappstorehttp.php',
    'expAppStoreSource'                   => 'expappstoresource.php',
    'expAppStorePackagistSource'          => 'expappstorepackagistsource.php',
    'expAppStoreComposerRepositorySource' => 'expappstorecomposerrepositorysource.php',
    'expAppStoreClientAppsSource'         => 'expappstoreclientappssource.php',
    'expAppStoreGitHub'                   => 'expappstoregithub.php',
    'expAppStoreSources'                  => 'expappstoresources.php',
    'expAppStoreLibrary'                  => 'expappstorelibrary.php',
    'expAppStoreUpdates'                  => 'expappstoreupdates.php',
    'expAppStoreCatalog'                  => 'expappstorecatalog.php',
    'expAppStoreNodes'                    => 'expappstorenodes.php',
    'expAppStoreRun'                      => 'expappstorerun.php',
    'expAppStoreApply'                    => 'expappstoreapply.php',
    'expAppStoreInstaller'                => 'expappstoreinstaller.php',
    'expAppStoreRefresh'                  => 'expappstorerefresh.php',
    'expAppStoreConstraint'               => 'expappstoreconstraint.php',
    'expAppStoreSort'                     => 'expappstoresort.php',
    'expAppStoreCurated'                  => 'expappstorecurated.php',
    'expAppStoreMarket'                   => 'expappstoremarket.php',
    'expAppStoreDisplayRules'             => 'expappstoredisplayrules.php',
) as $expAppStoreClass => $expAppStoreFile )
{
    if ( !class_exists( $expAppStoreClass, false ) && !class_exists( $expAppStoreClass ) )
    {
        require_once __DIR__ . '/' . $expAppStoreFile;
    }
}
if ( class_exists( 'expQueueHandlerBase' ) && !class_exists( 'expAppStoreQueueHandler' ) )
{
    require_once __DIR__ . '/expappstorequeuehandler.php';
}
unset( $expAppStoreClass, $expAppStoreFile );
