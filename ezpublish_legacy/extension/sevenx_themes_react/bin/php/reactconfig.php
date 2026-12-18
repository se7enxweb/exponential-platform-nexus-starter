#!/usr/bin/env php
<?php
/**
 * @description Write the site settings the react_media SSR service reads (menus, site info) from a siteaccess's INI
 * @alias exp:react:config
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x. All rights reserved.
 * @license MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later
 * @package sevenx_themes_react
 */

require 'autoload.php';

$cli = eZCLI::instance();
$script = eZScript::instance( array( 'description' => "Write extension/sevenx_themes_react/ssr/site.config.json from the settings of a siteaccess\n" .
                                                      "(menu.ini [SiteInfo] menus and remote ids, site.ini site name, language and front page), so the\n" .
                                                      "SSR service renders the menus media renders. Run it after install and after a menu change, then\n" .
                                                      "restart the service.\n\n" .
                                                      "./console exp:react:config --siteaccess=site            write it\n" .
                                                      "./console exp:react:config --siteaccess=site --dry-run  print it",
                                     'use-session' => false, 'use-modules' => false, 'use-extensions' => true ) );
$script->startup();
$options = $script->getOptions( '[dry-run][file:]', '', array( 'dry-run' => 'print the JSON, write nothing',
                                                                'file' => 'where to write (default: the extension\'s ssr/site.config.json)' ) );
$script->initialize();

$site = eZINI::instance( 'site.ini' );
$menu = eZINI::instance( 'menu.ini' );
$ints = function ( $list ) { return array_values( array_map( 'intval', array_unique( (array)$list ) ) ); };
$pair = function ( $ids, $display ) {
    $out = array();
    foreach ( $ids as $i => $id )
        $out[] = array( 'nodeId' => $id, 'displayId' => isset( $display[$i] ) && $display[$i] ? $display[$i] : $id );
    return $out;
};
$get = function ( eZINI $ini, $block, $name, $default = null ) { return $ini->hasVariable( $block, $name ) ? $ini->variable( $block, $name ) : $default; };

$index = (string)$get( $site, 'SiteSettings', 'IndexPage', '' );
$home = (int)preg_replace( '#.*/#', '', $index );
if ( $home < 1 )
    $home = (int)eZINI::instance( 'content.ini' )->variable( 'NodeSettings', 'RootNode' );
$meta = (array)$get( $site, 'SiteSettings', 'MetaDataArray', array() );
$locale = (string)$get( $site, 'RegionalSettings', 'Locale', 'eng-US' );
$lang = eZLocale::instance( $locale )->httpLocaleCode();

// The sites media's enhanced_link() and site_url() link into (sevenx_themes_media's operators, site.ini
// RelatedSiteAccessList): each with its prefix, locale and home node, as the operators read them.
$relatedSites = array();
if ( class_exists( 'sevenxThemesMediaOperators' ) && method_exists( 'sevenxThemesMediaOperators', 'siteMap' ) )
{
    $siteMap = new ReflectionMethod( 'sevenxThemesMediaOperators', 'siteMap' );
    $siteMap->setAccessible( true );
    foreach ( (array)$siteMap->invoke( new sevenxThemesMediaOperators() ) as $name => $entry )
    {
        $homeNode = eZContentObjectTreeNode::fetch( (int)$entry['home'] );
        if ( !$homeNode )
            continue;
        $relatedSites[] = array( 'siteaccess' => (string)$name, 'prefix' => (string)$entry['prefix'], 'locale' => (string)$entry['locale'],
                                 'homePath' => '/' . trim( (string)$homeNode->attribute( 'path_string' ), '/' ) . '/',
                                 'homeAlias' => trim( (string)$homeNode->attribute( 'url_alias' ), '/' ) );
    }
}

// The modules PHP serves for this siteaccess: every module directory (module.php) of the module repositories the
// kernel searches (module.ini ModuleRepositories and the extensions' module directories). The API's view.resolve may
// not know some of them (a module of an access extension); the SSR leaves addresses in them to PHP.
$phpModules = array();
foreach ( (array)eZModule::activeModuleRepositories() as $repository )
{
    foreach ( (array)@scandir( $repository ) as $dir )
    {
        if ( $dir !== '.' && $dir !== '..' && is_file( $repository . '/' . $dir . '/module.php' ) )
            $phpModules[$dir] = true;
    }
}
$phpModules = array_keys( $phpModules );
sort( $phpModules );

$config = array(
    'comment' => 'Written by exp:react:config from the settings of siteaccess ' . $GLOBALS['eZCurrentAccess']['name'] . '; run it again after a menu change.',
    'siteName' => (string)$get( $site, 'SiteSettings', 'SiteName', '' ),
    'siteDescription' => isset( $meta['description'] ) ? (string)$meta['description'] : (string)$get( $site, 'SiteSettings', 'SiteDescription', '' ),
    'language' => $lang ?: 'en-US',
    'mainMenu' => $pair( $ints( $get( $menu, 'SiteInfo', 'MainMenuID', array() ) ), $ints( $get( $menu, 'SiteInfo', 'NexusMainMenuID', array() ) ) ),
    'footerMenu' => $pair( $ints( $get( $menu, 'SiteInfo', 'FooterMenuID', array() ) ), $ints( $get( $menu, 'SiteInfo', 'NexusFooterMenuID', array() ) ) ),
    'siteInfoRemoteId' => (string)$get( $menu, 'SiteInfo', 'RemoteID', 'media-o-site-info' ),
    'footerLinksRemoteId' => (string)$get( $menu, 'SiteInfo', 'FooterLinksRemoteID', 'media-o-footer-links' ),
    'homeNodeId' => $home,
    'cookiePolicyNodeId' => (int)$get( $menu, 'SiteInfo', 'CookiePolicyID', 0 ),
    'privacyPolicyNodeId' => (int)$get( $menu, 'SiteInfo', 'PrivacyPolicyID', 0 ),
    // shop.ini [BasketSettings] BasketViewName: the header's cart link goes to /shop/<name>
    'basketViewName' => method_exists( 'eZBasket', 'viewName' ) ? eZBasket::viewName() : 'basket',
    // the footer line as the siteaccess translates it (react_media's translation names React)
    'exponentialVersion' => (string)eZPublishSDK::version(),
    'siteaccesses' => array_values( array_map( 'strval', (array)$get( $site, 'SiteAccessSettings', 'AvailableSiteAccessList', array() ) ) ),
    'relatedSites' => $relatedSites,
    'phpModules' => $phpModules,
    'footerNotice' => ezpI18n::tr( 'design/media/pagelayout', 'This demo site is built on Exponential 6.0.15+ and Exponential Layouts.' ),
);
$file = $options['file'] ?: __DIR__ . '/../../ssr/site.config.json';
// keys the settings do not produce (holdAliases, enabledTypes, enabledModules) are kept from the file as it is
$current = is_file( $file ) ? json_decode( (string)file_get_contents( $file ), true ) : null;
foreach ( array( 'holdAliases', 'enabledTypes', 'enabledModules' ) as $kept )
    if ( is_array( $current ) && isset( $current[$kept] ) && is_array( $current[$kept] ) )
        $config[$kept] = $current[$kept];
$json = json_encode( $config, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . "\n";
if ( $options['dry-run'] )
{
    $cli->output( $json );
    $script->shutdown( 0 );
}
if ( @file_put_contents( $file, $json ) === false )
{
    $cli->error( "FAIL: cannot write $file" );
    $script->shutdown( 1 );
}
$cli->output( "PASS: wrote $file (main menu " . count( $config['mainMenu'] ) . ', footer menu ' . count( $config['footerMenu'] ) . " items, home node $home); restart the SSR service" );
$script->shutdown( 0 );
