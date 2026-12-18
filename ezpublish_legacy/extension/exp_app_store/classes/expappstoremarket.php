<?php
/**
 * File containing the expAppStoreMarket class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * Buying an app from the site's admin (spec: paid apps 18-20, 28). The stores are the App Markets of appstore.ini
 * [Market] Stores[<id>]=<https URL> (exp_app_market on appstore.se7enx.com and appstore.exponential.earth):
 * - offers(): what each store sells of a package (GET <store>/market/api/app/(vendor)/<v>/(package)/<p>), cached;
 * - buyURL(): the store's checkout, with this site's return address (appstore/bought/<store>/(vendor)/<v>/(package)/<p>);
 * - claim(): back from the checkout, the claim token is exchanged at the same store (POST market/api/claim) for the
 *   license key, which goes into the secret store (expSecrets) as appstore_license_<vendor>_<name>, never a file;
 * - license(): the secret name and the registry of a package this site holds a key for, so every licensed Composer
 *   install and update (expAppStoreApply) hands the key to Composer through COMPOSER_AUTH, for that run only.
 * The claim token and the key are sent only to a store of the list, over https.
 */
class expAppStoreMarket
{
    /** @var callable|null a replacement for the network, for the tests: function( $method, $url, $body ) => array( status, body ) */
    public static $transport = null;

    /** @var array package => offers, for this request */
    protected static $memo = array();

    public static function reset()
    {
        self::$memo = array();
    }

    /** @return bool whether buying from the admin is switched on and a store is configured */
    public static function enabled()
    {
        return expAppStore::setting( 'Market', 'Enabled', 'enabled' ) === 'enabled' && self::stores();
    }

    /** @return array store id => https base URL */
    public static function stores()
    {
        $out = array();
        foreach ( (array)expAppStore::setting( 'Market', 'Stores', array() ) as $id => $url )
        {
            $url = rtrim( (string)$url, '/' );
            if ( preg_match( '/^[a-z0-9_-]{1,32}$/', (string)$id ) && preg_match( '#^https://[A-Za-z0-9.-]+(:\d+)?(/[A-Za-z0-9._~/-]*)?$#', $url ) )
            {
                $out[(string)$id] = $url;
            }
        }
        return $out;
    }

    /** @return string the secret name that holds this site's license key of a package */
    public static function secretName( $package )
    {
        return 'appstore_license_' . trim( preg_replace( '/[^a-z0-9]+/', '_', strtolower( (string)$package ) ), '_' );
    }

    /**
     * What the stores sell of a package, in the order of [Market] Stores.
     * @return array list of array( store, store_url, app (id, title, price_text, paid, recurring, warranty_days,
     *               support_channel, support_hours, upgrade_policy, guarantees, on_sale), page_url, buy_url, registry )
     */
    public static function offers( $package )
    {
        $package = strtolower( (string)$package );
        if ( !expAppStore::isPackageName( $package ) || !self::enabled() )
        {
            return array();
        }
        if ( isset( self::$memo[$package] ) )
        {
            return self::$memo[$package];
        }
        list( $vendor, $name ) = explode( '/', $package, 2 );
        $offers = array();
        foreach ( self::stores() as $id => $url )
        {
            $answer = self::cachedGet( $url . '/market/api/app/(vendor)/' . rawurlencode( $vendor ) . '/(package)/' . rawurlencode( $name ) );
            if ( is_array( $answer ) && !empty( $answer['ok'] ) && isset( $answer['app']['id'] )
                 && strtolower( (string)$answer['app']['package'] ) === $package )
            {
                $offers[] = array( 'store' => $id, 'store_url' => $url ) + $answer;
            }
        }
        return self::$memo[$package] = $offers;
    }

    /**
     * An app summary (the shape of expAppStoreSource::summary()) for a package no source lists but a store sells:
     * from the first store's answer (title, summary, the package's Composer type from the store's registry, price).
     * null when no store sells it.
     */
    public static function catalogueEntry( $package )
    {
        $offers = self::offers( $package );
        if ( !$offers )
        {
            return null;
        }
        $offer = $offers[0];
        $app = (array)$offer['app'];
        $name = strtolower( (string)$package );
        $description = isset( $app['summary'] ) ? trim( (string)$app['summary'] ) : '';
        $type = isset( $app['type'] ) ? (string)$app['type'] : '';
        return array(
            'name'        => $name,
            'vendor'      => substr( $name, 0, (int)strpos( $name, '/' ) ),
            'title'       => isset( $app['title'] ) && $app['title'] !== '' ? (string)$app['title'] : expAppStore::title( $name ),
            'description' => $description,
            'type'        => $type,
            'repository'  => '',
            'url'         => isset( $offer['page_url'] ) ? (string)$offer['page_url'] : '',
            'downloads'   => 0,
            'monthly'     => 0,
            'favers'      => 0,
            'abandoned'   => false,
            'source'      => 'market:' . $offer['store'],
            'source_name' => parse_url( (string)$offer['store_url'], PHP_URL_HOST ) ?: (string)$offer['store'],
            'keywords'    => array(),
            'category'    => expAppStore::category( $name, $description, array(), $type ),
            'subcategory' => expAppStore::subcategory( $name ),
            'tint'        => expAppStore::tint( $name ),
            'latest'      => '',
            'latest_time' => 0,
            'downloads_text' => expAppStore::compact( 0 ),
            'status'      => '',
            'replaced_by' => '',
            'paid'        => !empty( $app['paid'] ),
            'price_text'  => isset( $app['price_text'] ) ? (string)$app['price_text'] : '',
        );
    }

    /**
     * The store's checkout for one of its apps, with the address this site is sent back to after payment.
     * @return string|null
     */
    public static function buyURL( $storeId, $package )
    {
        foreach ( self::offers( $package ) as $offer )
        {
            if ( $offer['store'] === $storeId && !empty( $offer['app']['on_sale'] ) && preg_match( '#^https://#', (string)$offer['buy_url'] ) )
            {
                list( $vendor, $name ) = explode( '/', strtolower( $package ), 2 );
                // the store puts the claim token where {claim} stands (a view parameter; the App Store's views take no GET)
                $return = self::siteURL( 'appstore/bought/' . $storeId . '/(vendor)/' . $vendor . '/(package)/' . $name ) . '/(claim)/{claim}';
                return $offer['buy_url'] . '/(return)/' . rtrim( strtr( base64_encode( $return ), '+/', '-_' ), '=' );
            }
        }
        return null;
    }

    /**
     * Exchanges a claim token at the store for the license key and keeps it in the secret store.
     * @return array|string array( package, secret, registry, title, license ) or why not
     */
    public static function claim( $storeId, $token, $package )
    {
        $stores = self::stores();
        if ( !isset( $stores[$storeId] ) )
        {
            return 'Not a store of this site: ' . $storeId;
        }
        if ( !preg_match( '/^[A-Za-z0-9_-]{16,128}$/', (string)$token ) )
        {
            return 'Not a claim token';
        }
        if ( !class_exists( 'expSecrets' ) )
        {
            return 'This installation has no secret store (expSecrets) for the license key';
        }
        list( $status, $body ) = self::request( 'POST', $stores[$storeId] . '/market/api/claim', json_encode( array( 'claim' => (string)$token ) ) );
        $answer = json_decode( (string)$body, true );
        if ( $status !== 200 || !is_array( $answer ) || empty( $answer['ok'] ) || empty( $answer['key'] ) )
        {
            return 'The store did not hand out the key' . ( is_array( $answer ) && !empty( $answer['error'] ) ? ': ' . $answer['error'] : ' (HTTP ' . $status . ')' );
        }
        $claimed = strtolower( (string)$answer['package'] );
        if ( $claimed !== strtolower( (string)$package ) || !expAppStore::isPackageName( $claimed ) )
        {
            return 'The store sold another package than the one this page asked for: ' . $claimed;
        }
        $registry = strtolower( (string)( $answer['registry'] ?? '' ) );
        if ( !preg_match( '/^[a-z0-9.-]+(:\d+)?$/', $registry ) )
        {
            return 'The store named no registry for the key';
        }
        $secret = self::secretName( $claimed );
        expSecrets::set( $secret, (string)$answer['key'], 'appstore', 'License key of ' . $claimed . ' (store ' . $storeId . ', registry ' . $registry . ')' );
        self::rememberRegistry( $claimed, $registry, $storeId );
        // a bundle: the same key opens the other packages too; each gets its secret, so each installs and updates
        $bundle = array();
        foreach ( (array)( $answer['bundle'] ?? array() ) as $other )
        {
            $other = strtolower( (string)$other );
            if ( expAppStore::isPackageName( $other ) && $other !== $claimed )
            {
                expSecrets::set( self::secretName( $other ), (string)$answer['key'], 'appstore', 'License key of ' . $other . ' (bundle ' . $claimed . ', store ' . $storeId . ', registry ' . $registry . ')' );
                self::rememberRegistry( $other, $registry, $storeId );
                $bundle[] = $other;
            }
        }
        return array( 'package' => $claimed, 'secret' => $secret, 'registry' => $registry, 'title' => (string)( $answer['title'] ?? $claimed ), 'bundle' => $bundle,
                      'license' => (array)( $answer['license'] ?? array() ) );
    }

    /**
     * The license this site holds for a package: its secret name and its registry host.
     * @return array|null array( secret, registry )
     */
    public static function license( $package )
    {
        $package = strtolower( (string)$package );
        if ( !expAppStore::isPackageName( $package ) || !class_exists( 'expSecrets' ) )
        {
            return null;
        }
        $secret = self::secretName( $package );
        if ( !expSecrets::has( $secret ) )
        {
            return null;
        }
        $known = self::registries();
        $registry = isset( $known[$package] ) ? (string)$known[$package]['registry'] : '';
        if ( $registry === '' )
        {
            foreach ( self::offers( $package ) as $offer )
            {
                if ( !empty( $offer['registry'] ) )
                {
                    $registry = strtolower( (string)$offer['registry'] );
                    break;
                }
            }
        }
        return $registry !== '' ? array( 'secret' => $secret, 'registry' => $registry ) : null;
    }

    /**
     * A private app no source lists without a key: its detail from the registry of the license this site holds,
     * read with that key (a Composer repository source with TokenSecret = the license's secret).
     * @return array|null
     */
    public static function licensedApp( $package, $refresh = false )
    {
        $license = self::license( $package );
        if ( !$license )
        {
            return null;
        }
        $source = new expAppStoreComposerRepositorySource( 'licensed', array( 'Type' => 'composer', 'Name' => $license['registry'],
                                                                              'URL' => 'https://' . $license['registry'], 'TokenSecret' => $license['secret'] ) );
        $app = $source->app( strtolower( (string)$package ), $refresh );
        if ( $app !== null )
        {
            $app['stale'] = $source->isStale();
            $app['licensed'] = true;
        }
        return $app;
    }

    /**
     * Composer's auth for one licensed run: the JSON of COMPOSER_AUTH (http-basic for the registry, token:<key>).
     * @return string|null
     */
    public static function composerAuth( $secret, $registry )
    {
        if ( !class_exists( 'expSecrets' ) || !preg_match( '/^[A-Za-z0-9_.:-]{1,128}$/', (string)$secret ) )
        {
            return null;
        }
        $key = (string)expSecrets::get( $secret );
        if ( $key === '' )
        {
            return null;
        }
        $host = preg_replace( '/:\d+$/', '', (string)$registry );
        return json_encode( array( 'http-basic' => array( $host => array( 'username' => 'token', 'password' => $key ) ) ), JSON_UNESCAPED_SLASHES );
    }

    /** @return string the absolute address of a view of this siteaccess (the admin the buyer works in) */
    public static function siteURL( $path )
    {
        $path = ltrim( (string)$path, '/' );
        eZURI::transformURI( $path, false, 'full' );
        return $path;
    }

    /** @return string the composer.json repository name of a registry: registry-<host with dashes> */
    public static function repositoryName( $registry )
    {
        return 'registry-' . trim( preg_replace( '/[^a-z0-9]+/', '-', strtolower( (string)$registry ) ), '-' );
    }

    /** @return array package => array( registry, store, time, user_id ): the registry of every key this site claimed and who claimed it (user_id 0: before 1.1.8) */
    public static function registries()
    {
        $data = expAppStore::readJson( expAppStore::runDir() . '/licenses.json' );
        return is_array( $data ) ? $data : array();
    }

    protected static function rememberRegistry( $package, $registry, $storeId )
    {
        $data = self::registries();
        // the buyer (1.1.8): the purchases and licenses of the API answer a buyer their own (doc/app-store-api.md)
        $buyer = class_exists( 'eZUser', false ) ? (int)eZUser::currentUserID() : 0;
        $data[$package] = array( 'registry' => $registry, 'store' => $storeId, 'time' => time(), 'user_id' => $buyer );
        expAppStore::writeJson( expAppStore::runDir() . '/licenses.json', $data );
    }

    /**
     * A GET of a store's JSON, kept [Cache] TTL[market] seconds, a "not sold here" too. A page request never waits for
     * a store when an answer is kept, however old ([Cache] RequestFetch, as for the sources): the refresh timer, which
     * asks the stores for every app the store lists, renews it. $refresh asks the store whatever is kept.
     */
    protected static function cachedGet( $url, $refresh = false )
    {
        $file = expAppStore::cacheDir() . '/market/' . sha1( $url ) . '.json';
        $cached = expAppStore::readJson( $file );
        $kept = is_array( $cached ) && isset( $cached['time'] );
        if ( !$refresh && $kept && time() - (int)$cached['time'] < expAppStore::ttl( 'market' ) )
        {
            return $cached['data'];
        }
        if ( !$refresh && $kept && self::$transport === null && PHP_SAPI !== 'cli'
             && (string)expAppStore::setting( 'Cache', 'RequestFetch', 'missing' ) !== 'always' )
        {
            return $cached['data'];
        }
        list( $status, $body ) = self::request( 'GET', $url, null );
        $data = json_decode( (string)$body, true );
        if ( $status === 200 || $status === 404 )
        {
            expAppStore::writeJson( $file, array( 'time' => time(), 'data' => is_array( $data ) ? $data : null ) );
            return is_array( $data ) ? $data : null;
        }
        // the store did not answer: the older answer, if any
        return is_array( $cached ) && isset( $cached['data'] ) ? $cached['data'] : null;
    }

    /** @return array( status, body ) of an https request to a store */
    protected static function request( $method, $url, $body )
    {
        if ( self::$transport !== null )
        {
            return call_user_func( self::$transport, $method, $url, $body );
        }
        if ( !preg_match( '#^https://#', (string)$url ) || !function_exists( 'curl_init' ) )
        {
            return array( 0, '' );
        }
        $curl = curl_init( $url );
        $options = array(
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_PROTOCOLS      => CURLPROTO_HTTPS,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT        => max( 2, (int)expAppStore::setting( 'Cache', 'Timeout', 12 ) ),
            CURLOPT_USERAGENT      => 'Exponential-AppStore/1.1 (+https://github.com/se7enxweb/exp_app_store)',
            CURLOPT_HTTPHEADER     => array( 'Accept: application/json', 'Content-Type: application/json' ),
        );
        if ( $method === 'POST' )
        {
            $options[CURLOPT_POST] = true;
            $options[CURLOPT_POSTFIELDS] = (string)$body;
        }
        curl_setopt_array( $curl, $options );
        $out = curl_exec( $curl );
        $status = (int)curl_getinfo( $curl, CURLINFO_RESPONSE_CODE );
        if ( PHP_VERSION_ID < 80000 )
        {
            curl_close( $curl );
        }
        return array( $status, $out === false ? '' : (string)$out );
    }
}
