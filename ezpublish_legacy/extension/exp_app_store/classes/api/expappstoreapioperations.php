<?php
/**
 * The feature set appstore (doc/app-store-api.md) of the Exponential API contract: the App Store's catalogue for front
 * ends and agents, the purchases and license keys of the paying user, and the install runs for site administrators.
 *
 *   GET /api/content/v1/appstore/categories                  appstoreCategories     the categories with their number of apps
 *   GET /api/content/v1/appstore/apps                        appstoreCatalogue      the catalogue: search, category, status, paid
 *   GET /api/content/v1/appstore/apps/{vendor}/{package}     appstoreApp            one app: versions, PHP compatibility, license, offers
 *   GET /api/content/v1/appstore/purchases                   appstorePurchases      the apps the requester bought on this site
 *   GET /api/content/v1/appstore/licenses                    appstoreLicenses       the requester's license keys, masked
 *   GET /api/content/v1/appstore/runs                        appstoreInstallStatus  install, update, remove and rollback runs (appstore/install)
 *
 * The catalogue and an app's page pass the display rules ([DisplayRules]) exactly as the App Store's own pages do: an
 * app the rules hide answers 404. What this site has installed is answered only to holders of appstore/read. A
 * purchase and its key belong to the user who claimed it at checkout; holders of appstore/install see every one. A
 * license key is never answered in full (it went into the secret store at the checkout, once); buying stays in the
 * administration (appstore/buy) and is not part of the API.
 *
 * Only on an Exponential kernel with the operation catalogue (the interface expApiOperationProvider); elsewhere this
 * file defines nothing. Off until a siteaccess sets rest.ini [ApiOperationSettings] EnabledSetList[]=appstore.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

if ( interface_exists( 'expApiOperationProvider' ) )
{

class expAppStoreApiOperations implements expApiOperationProvider
{
    const STATUSES = array( 'supported', 'approved', 'community' );

    public function set()
    {
        return 'appstore';
    }

    public function description()
    {
        return 'The App Store: catalogue, app detail, the purchases and license keys of the buyer, install runs.';
    }

    public function version()
    {
        return '1';
    }

    public function isAvailable()
    {
        return class_exists( 'expAppStoreCatalog' ) && class_exists( 'expAppStoreSources' );
    }

    public function schemas()
    {
        $string = array( 'type' => 'string' );
        $nullableString = array( 'type' => array( 'string', 'null' ) );
        $int = array( 'type' => 'integer' );
        $bool = array( 'type' => 'boolean' );
        $strings = array( 'type' => 'array', 'items' => $string );
        $app = array(
            'name' => array( 'type' => 'string', 'description' => 'vendor/package' ),
            'title' => $string, 'description' => $string, 'type' => array( 'type' => 'string', 'description' => 'The Composer type.' ),
            'category' => $string, 'subcategory' => $string,
            'status' => array( 'type' => 'string', 'description' => 'The official status: supported, approved, community, deprecated or empty.' ),
            'statusLabel' => $string, 'replacedBy' => $string,
            'latest' => array( 'type' => 'string', 'description' => 'The newest stable release, empty when unknown.' ),
            'latestTime' => $nullableString,
            'downloads' => $int, 'monthly' => $int, 'favers' => $int, 'abandoned' => $bool,
            'repository' => $string, 'url' => $string, 'source' => $string,
            'paid' => $bool, 'priceText' => $string,
            'installed' => array( 'type' => array( 'string', 'null' ), 'description' => 'The version this site has; null when not installed or not answered (appstore/read only).' ),
            'hasUpdate' => $bool,
        );
        return array(
            'AppstoreCategory' => array( 'type' => 'object', 'required' => array( 'id', 'label', 'count' ),
                                         'properties' => array( 'id' => $string, 'label' => $string, 'count' => $int ) ),
            'AppstoreCategories' => array( 'type' => 'object', 'required' => array( 'items' ),
                                           'properties' => array( 'items' => array( 'type' => 'array', 'items' => array( '$ref' => '#/components/schemas/AppstoreCategory' ) ) ) ),
            'AppstoreApp' => array( 'type' => 'object', 'required' => array_keys( $app ), 'properties' => $app ),
            'AppstoreApps' => array( 'type' => 'object', 'required' => array( 'total', 'offset', 'limit', 'items' ),
                                     'properties' => array( 'total' => $int, 'offset' => $int, 'limit' => $int,
                                                            'items' => array( 'type' => 'array', 'items' => array( '$ref' => '#/components/schemas/AppstoreApp' ) ) ) ),
            'AppstoreVersion' => array( 'type' => 'object', 'required' => array( 'version', 'time', 'php', 'phpCompatible', 'license' ),
                                        'properties' => array( 'version' => $string, 'time' => $nullableString,
                                                               'php' => array( 'type' => 'string', 'description' => 'The PHP constraint of the release.' ),
                                                               'phpCompatible' => array( 'type' => array( 'boolean', 'null' ), 'description' => 'This site\'s PHP satisfies it; null when it cannot be read.' ),
                                                               'license' => $strings ) ),
            'AppstoreOffer' => array( 'type' => 'object', 'required' => array( 'store', 'title', 'priceText', 'paid', 'recurring', 'onSale', 'pageUrl' ),
                                      'properties' => array( 'store' => $string, 'title' => $string, 'priceText' => $string, 'paid' => $bool,
                                                             'recurring' => $bool, 'onSale' => $bool, 'pageUrl' => $string ) ),
            'AppstoreAppDetail' => array( 'type' => 'object', 'required' => array_merge( array_keys( $app ), array( 'homepage', 'license', 'php', 'versions', 'offers', 'licensed' ) ),
                                          'properties' => $app + array(
                                              'homepage' => $string, 'license' => $strings, 'php' => $string,
                                              'versions' => array( 'type' => 'array', 'description' => 'Stable releases, newest first (at most 20).',
                                                                   'items' => array( '$ref' => '#/components/schemas/AppstoreVersion' ) ),
                                              'offers' => array( 'type' => 'array', 'items' => array( '$ref' => '#/components/schemas/AppstoreOffer' ) ),
                                              'licensed' => array( 'type' => 'boolean', 'description' => 'This site holds a license key for it.' ) ) ),
            'AppstorePurchase' => array( 'type' => 'object', 'required' => array( 'package', 'title', 'store', 'registry', 'claimed', 'mine', 'installed' ),
                                         'properties' => array( 'package' => $string, 'title' => $string, 'store' => $string, 'registry' => $string,
                                                                'claimed' => $nullableString, 'mine' => array( 'type' => 'boolean', 'description' => 'The requester claimed it.' ),
                                                                'installed' => array( 'type' => array( 'string', 'null' ), 'description' => 'The version this site has.' ) ) ),
            'AppstorePurchases' => array( 'type' => 'object', 'required' => array( 'items' ),
                                          'properties' => array( 'items' => array( 'type' => 'array', 'items' => array( '$ref' => '#/components/schemas/AppstorePurchase' ) ) ) ),
            'AppstoreLicense' => array( 'type' => 'object', 'required' => array( 'package', 'store', 'registry', 'key', 'present' ),
                                        'properties' => array( 'package' => $string, 'store' => $string, 'registry' => $string,
                                                               'key' => array( 'type' => 'string', 'description' => 'The key, masked: only its last four characters.' ),
                                                               'present' => array( 'type' => 'boolean', 'description' => 'The key is in the secret store.' ) ) ),
            'AppstoreLicenses' => array( 'type' => 'object', 'required' => array( 'items' ),
                                         'properties' => array( 'items' => array( 'type' => 'array', 'items' => array( '$ref' => '#/components/schemas/AppstoreLicense' ) ) ) ),
            'AppstoreRun' => array( 'type' => 'object', 'required' => array( 'id', 'action', 'package', 'version', 'method', 'status', 'user', 'created', 'started', 'finished', 'progress' ),
                                    'properties' => array( 'id' => $string, 'action' => $string, 'package' => $string, 'version' => $string, 'method' => $string,
                                                           'status' => $string, 'user' => array( 'type' => 'string', 'description' => 'The login of who started it.' ),
                                                           'created' => $nullableString, 'started' => $nullableString, 'finished' => $nullableString,
                                                           'progress' => array( 'type' => 'object', 'required' => array( 'done', 'total', 'message' ),
                                                                                'properties' => array( 'done' => $int, 'total' => $int, 'message' => $string ) ) ) ),
            'AppstoreRuns' => array( 'type' => 'object', 'required' => array( 'items' ),
                                     'properties' => array( 'items' => array( 'type' => 'array', 'items' => array( '$ref' => '#/components/schemas/AppstoreRun' ) ) ) ),
        );
    }

    public function operations()
    {
        $part = array( 'type' => 'string', 'pattern' => '^[a-z0-9]([_.\-]?[a-z0-9]+)*$' );
        $none = array( 'type' => 'object', 'additionalProperties' => false, 'properties' => array() );
        return array(
            array( 'id' => 'appstore.categories', 'http' => array( 'GET', '/categories' ), 'summary' => 'The App Store\'s categories with the number of apps the display rules show.',
                   'input' => $none, 'output' => array( '$ref' => '#/components/schemas/AppstoreCategories' ), 'policy' => 'public',
                   'handler' => array( __CLASS__, 'categories' ) ),
            array( 'id' => 'appstore.catalogue', 'http' => array( 'GET', '/apps' ),
                   'summary' => 'The catalogue as the App Store shows it: Supported before Approved, then the most downloaded; by words, category, official status and price.',
                   'input' => array( 'type' => 'object', 'additionalProperties' => false, 'properties' => array(
                       'q' => array( 'type' => 'string', 'maxLength' => 200, 'description' => 'Words in the name, title, description or keywords.' ),
                       'category' => array( 'type' => 'string', 'pattern' => '^[a-z0-9_\-]{1,64}$' ),
                       'status' => array( 'type' => 'string', 'enum' => self::STATUSES ),
                       'paid' => array( 'type' => 'boolean', 'description' => 'true: only paid apps; false: only free ones.' ),
                       'limit' => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 100, 'default' => 24 ),
                       'offset' => array( 'type' => 'integer', 'minimum' => 0, 'default' => 0 ) ) ),
                   'output' => array( '$ref' => '#/components/schemas/AppstoreApps' ), 'policy' => 'public', 'handler' => array( __CLASS__, 'catalogue' ) ),
            array( 'id' => 'appstore.app', 'http' => array( 'GET', '/apps/{vendor}/{package}' ),
                   'summary' => 'One app: its stable releases with their PHP compatibility here, its license and the stores that sell it.',
                   'input' => array( 'type' => 'object', 'additionalProperties' => false, 'required' => array( 'vendor', 'package' ),
                                     'properties' => array( 'vendor' => $part, 'package' => $part ) ),
                   'output' => array( '$ref' => '#/components/schemas/AppstoreAppDetail' ), 'policy' => 'public', 'handler' => array( __CLASS__, 'app' ) ),
            array( 'id' => 'appstore.purchases', 'http' => array( 'GET', '/purchases' ),
                   'summary' => 'The apps the requester bought for this site (every purchase with appstore/install).',
                   'input' => $none, 'output' => array( '$ref' => '#/components/schemas/AppstorePurchases' ), 'policy' => 'user', 'internal' => true,
                   'handler' => array( __CLASS__, 'purchases' ) ),
            array( 'id' => 'appstore.licenses', 'http' => array( 'GET', '/licenses' ),
                   'summary' => 'The license keys of the requester\'s purchases, masked (every one with appstore/install); a key is never answered in full.',
                   'input' => $none, 'output' => array( '$ref' => '#/components/schemas/AppstoreLicenses' ), 'policy' => 'user', 'internal' => true,
                   'handler' => array( __CLASS__, 'licenses' ) ),
            array( 'id' => 'appstore.installStatus', 'http' => array( 'GET', '/runs' ),
                   'summary' => 'The install, update, remove and rollback runs of this site, newest first, with their progress.',
                   'input' => array( 'type' => 'object', 'additionalProperties' => false, 'properties' => array(
                       'package' => array( 'type' => 'string', 'pattern' => '^[a-z0-9]([_.\-]?[a-z0-9]+)*/[a-z0-9]([_.\-]{0,2}[a-z0-9]+)*$' ),
                       'run' => array( 'type' => 'string', 'pattern' => '^[0-9]{8}-[0-9]{6}-[a-f0-9]{8}$', 'description' => 'One run by its id.' ),
                       'limit' => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 100, 'default' => 20 ) ) ),
                   'output' => array( '$ref' => '#/components/schemas/AppstoreRuns' ), 'policy' => array( 'appstore', 'install' ), 'internal' => true,
                   'handler' => array( __CLASS__, 'installStatus' ) ),
        );
    }

    // ------------------------------------------------------------------ pure parts

    /**
     * An app summary as answered (pure).
     *
     * @param array $app a catalogue summary (expAppStoreSource::summary(), marked and annotated)
     * @param bool $site the requester may see what this site has installed (appstore/read)
     * @return array AppstoreApp
     */
    public static function appAnswer( array $app, $site )
    {
        $str = function ( $key ) use ( $app ) { return isset( $app[$key] ) ? (string)$app[$key] : ''; };
        $num = function ( $key ) use ( $app ) { return isset( $app[$key] ) ? (int)$app[$key] : 0; };
        $installed = $site && isset( $app['installed'] ) && (string)$app['installed'] !== '' ? (string)$app['installed'] : null;
        return array(
            'name' => $str( 'name' ), 'title' => $str( 'title' ), 'description' => $str( 'description' ), 'type' => $str( 'type' ),
            'category' => $str( 'category' ), 'subcategory' => $str( 'subcategory' ),
            'status' => $str( 'status' ), 'statusLabel' => $str( 'status_label' ), 'replacedBy' => $str( 'replaced_by' ),
            'latest' => $str( 'latest' ), 'latestTime' => $num( 'latest_time' ) > 0 ? gmdate( 'c', $num( 'latest_time' ) ) : null,
            'downloads' => $num( 'downloads' ), 'monthly' => $num( 'monthly' ), 'favers' => $num( 'favers' ), 'abandoned' => !empty( $app['abandoned'] ),
            'repository' => $str( 'repository' ), 'url' => $str( 'url' ), 'source' => $str( 'source_name' ) !== '' ? $str( 'source_name' ) : $str( 'source' ),
            'paid' => !empty( $app['paid'] ), 'priceText' => $str( 'price_text' ),
            'installed' => $installed, 'hasUpdate' => $installed !== null && !empty( $app['has_update'] ),
        );
    }

    /**
     * Whether a catalogue summary passes the filters of appstore.catalogue (pure).
     */
    public static function matches( array $app, array $input )
    {
        if ( !empty( $app['abandoned'] ) )
            return false;
        if ( isset( $input['category'] ) && (string)( $app['category'] ?? '' ) !== (string)$input['category'] )
            return false;
        if ( isset( $input['status'] ) && (string)( $app['status'] ?? '' ) !== (string)$input['status'] )
            return false;
        if ( isset( $input['paid'] ) && !empty( $app['paid'] ) !== (bool)$input['paid'] )
            return false;
        if ( isset( $input['q'] ) && trim( (string)$input['q'] ) !== '' )
        {
            $text = strtolower( ( $app['name'] ?? '' ) . ' ' . ( $app['title'] ?? '' ) . ' ' . ( $app['description'] ?? '' ) . ' ' . implode( ' ', (array)( $app['keywords'] ?? array() ) ) );
            foreach ( preg_split( '/\s+/', strtolower( trim( (string)$input['q'] ) ), -1, PREG_SPLIT_NO_EMPTY ) as $word )
                if ( strpos( $text, $word ) === false )
                    return false;
        }
        return true;
    }

    /**
     * The purchases a requester sees (pure): their own, or every one with appstore/install.
     *
     * @param array $registries expAppStoreMarket::registries(): package => registry, store, time, user_id
     * @return array package => row, with mine
     */
    public static function visiblePurchases( array $registries, $userId, $mayInstall )
    {
        $out = array();
        foreach ( $registries as $package => $row )
        {
            if ( !is_array( $row ) )
                continue;
            $mine = (int)$userId > 0 && isset( $row['user_id'] ) && (int)$row['user_id'] === (int)$userId;
            if ( $mine || $mayInstall )
                $out[(string)$package] = $row + array( 'mine' => $mine );
        }
        ksort( $out );
        return $out;
    }

    /**
     * A license key masked (pure): only its last four characters, and those only for a key of at least 12.
     */
    public static function mask( $key )
    {
        $key = (string)$key;
        if ( $key === '' )
            return '';
        return str_repeat( '*', 8 ) . ( strlen( $key ) >= 12 ? substr( $key, -4 ) : '' );
    }

    /**
     * A run as answered (pure): never its specification (repository addresses, key secret names) or its log.
     */
    public static function runAnswer( array $run )
    {
        $time = function ( $v ) { return (int)$v > 0 ? gmdate( 'c', (int)$v ) : null; };
        $progress = isset( $run['progress'] ) && is_array( $run['progress'] ) ? $run['progress'] : array();
        return array( 'id' => (string)( $run['id'] ?? '' ), 'action' => (string)( $run['action'] ?? '' ), 'package' => (string)( $run['package'] ?? '' ),
                      'version' => (string)( $run['version'] ?? '' ), 'method' => (string)( $run['method'] ?? '' ), 'status' => (string)( $run['status'] ?? '' ),
                      'user' => (string)( $run['user'] ?? '' ),
                      'created' => $time( $run['created'] ?? 0 ), 'started' => $time( $run['started'] ?? 0 ), 'finished' => $time( $run['finished'] ?? 0 ),
                      'progress' => array( 'done' => (int)( $progress['done'] ?? 0 ), 'total' => (int)( $progress['total'] ?? 0 ), 'message' => (string)( $progress['message'] ?? '' ) ) );
    }

    // ------------------------------------------------------------------ handlers

    protected static function holds( eZUser $user, $function )
    {
        $access = $user->hasAccessTo( 'appstore', $function );
        return isset( $access['accessWord'] ) && $access['accessWord'] !== 'no';
    }

    protected static function seesSite( expApiOperationCall $call )
    {
        return !$call->public && self::holds( $call->user, 'read' );
    }

    public static function categories( array $input, expApiOperationCall $call )
    {
        $call->addTags( array( 'exp-appstore' ) );
        $items = array();
        foreach ( expAppStoreCatalog::categories() as $category )
            $items[] = array( 'id' => (string)$category['id'], 'label' => (string)$category['label'], 'count' => (int)$category['count'] );
        return array( 'items' => $items );
    }

    public static function catalogue( array $input, expApiOperationCall $call )
    {
        $call->addTags( array( 'exp-appstore' ) );
        $limit = isset( $input['limit'] ) ? (int)$input['limit'] : 24;
        $offset = isset( $input['offset'] ) ? (int)$input['offset'] : 0;
        $apps = array_values( array_filter( expAppStoreCatalog::visible(), function ( $app ) use ( $input ) { return self::matches( $app, $input ); } ) );
        usort( $apps, array( 'expAppStoreCatalog', 'compareListed' ) );
        $site = self::seesSite( $call );
        $page = array_slice( $apps, $offset, $limit );
        if ( $site )
            $page = expAppStoreCatalog::markAll( $page );
        $items = array();
        foreach ( $page as $app )
            $items[] = self::appAnswer( $app, $site );
        return array( 'total' => count( $apps ), 'offset' => $offset, 'limit' => $limit, 'items' => $items );
    }

    public static function app( array $input, expApiOperationCall $call )
    {
        $call->addTags( array( 'exp-appstore' ) );
        $name = strtolower( $input['vendor'] . '/' . $input['package'] );
        if ( !expAppStore::isPackageName( $name ) )
            throw new expApiProblem( 404, "There is no app $name." );
        $app = expAppStoreCatalog::extraDetail( $name );
        if ( $app && ( strpos( (string)$app['source'], 'market:' ) !== 0 || expAppStoreMarket::license( $name ) ) )
            $app = null;
        if ( !$app )
            $app = expAppStoreSources::app( $name );
        $site = self::seesSite( $call );
        $installed = $site ? expAppStoreCatalog::installed() : array();
        $decision = $app ? expAppStoreDisplayRules::decide( $app ) : null;
        // as the App Store's page: an app the display rules hide has none, unless this site has it (for appstore/read)
        if ( !$app || ( !$decision['shown'] && !isset( $installed[$name] ) ) )
            throw new expApiProblem( 404, "There is no app $name in this App Store." );
        $app = expAppStoreDisplayRules::annotate( $site ? expAppStoreCatalog::mark( $app ) : $app, $decision );
        $answer = self::appAnswer( $app, $site );
        $versions = array();
        foreach ( array_slice( isset( $app['stable_versions'] ) ? (array)$app['stable_versions'] : array(), 0, 20 ) as $v )
        {
            $php = isset( $v['php'] ) ? (string)$v['php'] : '';
            $versions[] = array( 'version' => (string)$v['version'], 'time' => !empty( $v['time'] ) ? gmdate( 'c', (int)$v['time'] ) : null, 'php' => $php,
                                 'phpCompatible' => expAppStoreConstraint::satisfies( PHP_VERSION, $php ),
                                 'license' => array_values( array_map( 'strval', isset( $v['license'] ) ? (array)$v['license'] : array() ) ) );
        }
        $offers = array();
        foreach ( class_exists( 'expAppStoreMarket' ) ? expAppStoreMarket::offers( $name ) : array() as $offer )
        {
            $o = isset( $offer['app'] ) ? (array)$offer['app'] : array();
            $offers[] = array( 'store' => (string)$offer['store'], 'title' => (string)( $o['title'] ?? '' ), 'priceText' => (string)( $o['price_text'] ?? '' ),
                               'paid' => !empty( $o['paid'] ), 'recurring' => !empty( $o['recurring'] ), 'onSale' => !empty( $o['on_sale'] ),
                               'pageUrl' => preg_match( '#^https://#', (string)( $offer['page_url'] ?? '' ) ) ? (string)$offer['page_url'] : '' );
        }
        return $answer + array( 'homepage' => isset( $app['homepage'] ) ? (string)$app['homepage'] : '',
                                'license' => array_values( array_map( 'strval', isset( $app['license'] ) ? (array)$app['license'] : array() ) ),
                                'php' => isset( $app['php'] ) ? (string)$app['php'] : '', 'versions' => $versions, 'offers' => $offers,
                                'licensed' => $site && class_exists( 'expAppStoreMarket' ) && expAppStoreMarket::license( $name ) !== null );
    }

    protected static function ownPurchases( expApiOperationCall $call )
    {
        return self::visiblePurchases( expAppStoreMarket::registries(), (int)$call->user->attribute( 'contentobject_id' ), self::holds( $call->user, 'install' ) );
    }

    public static function purchases( array $input, expApiOperationCall $call )
    {
        $installed = expAppStoreCatalog::installed();
        $items = array();
        foreach ( self::ownPurchases( $call ) as $package => $row )
        {
            $items[] = array( 'package' => $package, 'title' => expAppStore::title( $package ), 'store' => (string)( $row['store'] ?? '' ),
                              'registry' => (string)( $row['registry'] ?? '' ), 'claimed' => !empty( $row['time'] ) ? gmdate( 'c', (int)$row['time'] ) : null,
                              'mine' => (bool)$row['mine'], 'installed' => isset( $installed[$package] ) ? (string)$installed[$package]['version'] : null );
        }
        return array( 'items' => $items );
    }

    public static function licenses( array $input, expApiOperationCall $call )
    {
        $items = array();
        foreach ( self::ownPurchases( $call ) as $package => $row )
        {
            $secret = expAppStoreMarket::secretName( $package );
            $present = class_exists( 'expSecrets' ) && expSecrets::has( $secret );
            $items[] = array( 'package' => $package, 'store' => (string)( $row['store'] ?? '' ), 'registry' => (string)( $row['registry'] ?? '' ),
                              'key' => $present ? self::mask( (string)expSecrets::get( $secret ) ) : '', 'present' => $present );
        }
        return array( 'items' => $items );
    }

    public static function installStatus( array $input, expApiOperationCall $call )
    {
        if ( isset( $input['run'] ) )
        {
            $run = expAppStoreRun::fetch( (string)$input['run'] );
            if ( !$run )
                throw new expApiProblem( 404, 'There is no run ' . $input['run'] . '.' );
            return array( 'items' => array( self::runAnswer( $run->data ) ) );
        }
        $items = array();
        foreach ( expAppStoreRun::fetchList( isset( $input['limit'] ) ? (int)$input['limit'] : 20, isset( $input['package'] ) ? (string)$input['package'] : '' ) as $run )
            $items[] = self::runAnswer( $run );
        return array( 'items' => $items );
    }
}

}

?>
