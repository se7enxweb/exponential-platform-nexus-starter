<?php
/**
 * exp_app_store: the App Store in the administration (the "App Store" tab).
 *
 *   appstore/view/<page>[/(vendor)/<v>/(package)/<p>][/(category)/<id>][/(sub)/<id>][/(q)/<words>][/(run)/<id>][/(offset)/<n>][/(mode)/static|dynamic]
 *                        [/(filter)/<f>][/(sort)/<column>/(order)/asc|desc][/(view)/grid|list]
 *   appstore/search          the search form (POST), which redirects to appstore/view/search/(q)/<words>
 *   appstore/action          install, update, remove, rollback (POST, policy appstore/install)
 *   appstore/progress/<run>  the state of a run as JSON, for the run's page while it runs
 *   appstore/buy/<store>/(vendor)/<v>/(package)/<p>     the store's checkout (POST, policy appstore/buy)
 *   appstore/bought/<store>/(vendor)/<v>/(package)/<p>  back from the checkout: the key is claimed, stored, the app installed
 *   appstore/request         a user without appstore/buy asks the site's administrators to buy an app (POST)
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

$Module = array( 'name' => 'App Store', 'variable_params' => true );

$ViewList = array();
$ViewList['view'] = array(
    'script' => 'view.php',
    'functions' => array( 'read' ),
    'default_navigation_part' => 'expappstorenavigationpart',
    'params' => array( 'Page' ),
    'unordered_params' => array( 'vendor' => 'Vendor', 'package' => 'Package', 'category' => 'Category', 'q' => 'Query',
                                 'run' => 'Run', 'offset' => 'Offset', 'mode' => 'Mode', 'scope' => 'Scope', 'filter' => 'Filter',
                                 'extension' => 'Extension', 'sort' => 'Sort', 'order' => 'Order', 'view' => 'View',
                                 'sub' => 'Subcategory' ),
);
$ViewList['search'] = array(
    'script' => 'search.php',
    'functions' => array( 'read' ),
    'default_navigation_part' => 'expappstorenavigationpart',
    'params' => array(),
);
$ViewList['action'] = array(
    'script' => 'action.php',
    'functions' => array( 'install' ),
    'default_navigation_part' => 'expappstorenavigationpart',
    'params' => array(),
);
$ViewList['progress'] = array(
    'script' => 'progress.php',
    'functions' => array( 'read' ),
    'default_navigation_part' => 'expappstorenavigationpart',
    'params' => array( 'Run' ),
    'unordered_params' => array( 'from' => 'From' ),
);

$FunctionList = array();
// See the store, the library, the updates and the history.
$FunctionList['read'] = array();
// Install, update, remove and roll back apps on every node of the site.
$FunctionList['install'] = array();
// Buy an app from a store's App Market (appstore.ini [Market] Stores) and claim its license key on return.
$FunctionList['buy'] = array();

$ViewList['buy'] = array(
    'script' => 'buy.php',
    'functions' => array( 'buy' ),
    'default_navigation_part' => 'expappstorenavigationpart',
    'params' => array( 'Store' ),
    'unordered_params' => array( 'vendor' => 'Vendor', 'package' => 'Package' ),
);
$ViewList['bought'] = array(
    'script' => 'bought.php',
    'functions' => array( 'buy' ),
    'default_navigation_part' => 'expappstorenavigationpart',
    'params' => array( 'Store' ),
    'unordered_params' => array( 'vendor' => 'Vendor', 'package' => 'Package', 'claim' => 'Claim' ),
);
$ViewList['request'] = array(
    'script' => 'request.php',
    'functions' => array( 'read' ),
    'default_navigation_part' => 'expappstorenavigationpart',
    'params' => array(),
);
