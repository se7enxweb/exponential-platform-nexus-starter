<?php
/**
 * PHPUnit bootstrap for the exp_app_store unit tests: the plain PHP classes from this checkout, appstore.ini
 * replaced by expAppStore::$settings, the network by expAppStoreHttp::$transport. Nothing of Exponential is booted.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

date_default_timezone_set( 'UTC' );
$checkout = dirname( __DIR__ );
foreach ( array( 'expappstore', 'expappstorehttp', 'expappstoresource', 'expappstorepackagistsource', 'expappstorecomposerrepositorysource', 'expappstoreclientappssource',
                 'expappstoregithub', 'expappstoresources', 'expappstorelibrary', 'expappstoreupdates', 'expappstorerun', 'expappstoreconstraint', 'expappstoreinstaller', 'expappstoreapply', 'expappstoresort', 'expappstoremarket', 'expappstoredisplayrules', 'expappstorecatalog' ) as $file )
{
    require_once $checkout . '/classes/' . $file . '.php';
}

/** appstore.ini as the tests need it */
function expAppStoreTestSettings( array $more = array() )
{
    $settings = array(
        'AppStore' => array( 'Mode' => 'dynamic' ),
        'Cache' => array( 'TTL' => array( 'search' => 3600, 'vendor' => 3600, 'package' => 3600, 'releases' => 3600 ), 'Timeout' => 5 ),
        'Categories' => array(
            'List' => array( 'security' => 'Security', 'operations' => 'Operations', 'extensions' => 'Other extensions', 'libraries' => 'Libraries' ),
            'Keywords' => array( 'security' => 'security;shield;captcha', 'operations' => 'update;git;queue' ),
            'TypeCategory' => array( 'ezpublish-legacy-extension' => 'extensions', 'library' => 'libraries' ),
        ),
        'Install' => array( 'Methods' => array( 'composer', 'git' ), 'DefaultMethod' => 'composer', 'LocalChanges' => 'refuse',
                            'KeySecret' => array( 'gitlab.example.com' => 'gitlab_deploy_key' ) ),
    );
    return array_replace_recursive( $settings, $more );
}
