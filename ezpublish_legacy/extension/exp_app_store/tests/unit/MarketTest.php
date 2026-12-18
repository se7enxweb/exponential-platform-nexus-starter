<?php
/**
 * Buying from the admin (expAppStoreMarket): the stores of [Market] Stores, the lookup of what a store sells, the
 * checkout address with the return to appstore/bought and its {claim} place, the claim of the key (only from a store
 * of the list, only for the package asked for), the secret it is kept in, and the Composer auth of a licensed run.
 * The network, the secret store, eZSys and eZURI are replaced.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

use PHPUnit\Framework\TestCase;

if ( !class_exists( 'expSecrets', false ) )
{
    class expSecrets
    {
        public static $values = array();
        public static function has( $name ) { return isset( self::$values[$name] ); }
        public static function get( $name ) { return self::$values[$name] ?? null; }
        public static function set( $name, $value, $scope = '', $description = null ) { self::$values[$name] = (string)$value; }
    }
}
if ( !class_exists( 'eZSys', false ) )
{
    class eZSys
    {
        public static $var = '';
        public static function varDirectory() { return self::$var; }
        public static function cacheDirectory() { return self::$var . '/cache'; }
    }
}
if ( !class_exists( 'eZURI', false ) )
{
    class eZURI
    {
        public static function transformURI( &$href, $ignoreIndexDir = false, $serverURL = null ) { $href = 'https://site.example/admin/' . ltrim( $href, '/' ); return true; }
    }
}

class MarketTest extends TestCase
{
    private $dir;
    private $calls = array();

    protected function setUp(): void
    {
        $this->dir = sys_get_temp_dir() . '/appstore-market-test-' . bin2hex( random_bytes( 4 ) );
        mkdir( $this->dir, 0700, true );
        eZSys::$var = $this->dir;
        expSecrets::$values = array();
        expAppStore::$settings = expAppStoreTestSettings( array(
            'Cache' => array( 'Directory' => $this->dir . '/cache', 'TTL' => array( 'market' => 3600 ) ),
            'Market' => array( 'Enabled' => 'enabled', 'Stores' => array( 'sevenx' => 'https://appstore.se7enx.com', 'bad id!' => 'https://x.example',
                                                                         'plain' => 'http://insecure.example' ) ),
        ) );
        expAppStoreMarket::reset();
        $this->calls = array();
        expAppStoreMarket::$transport = function ( $method, $url, $body )
        {
            $this->calls[] = array( $method, $url, $body );
            if ( $method === 'GET' && strpos( $url, '/market/api/app/(vendor)/se7enxweb/(package)/expmcp' ) !== false )
            {
                return array( 200, json_encode( array( 'ok' => true, 'store' => 'sevenx', 'store_url' => 'https://appstore.se7enx.com',
                    'app' => array( 'id' => 7, 'package' => 'se7enxweb/expmcp', 'title' => 'EXP MCP', 'price_text' => '$99.00 / year', 'paid' => true,
                                    'recurring' => true, 'warranty_days' => 90, 'support_channel' => 'tickets', 'support_hours' => 48,
                                    'guarantees' => array( 'A 90-day warranty: defects are fixed.' ), 'on_sale' => true ),
                    'page_url' => 'https://appstore.se7enx.com/market/app/7', 'buy_url' => 'https://appstore.se7enx.com/market/buy/7',
                    'registry' => 'packages.se7enx.com' ) ) );
            }
            if ( $method === 'POST' && $url === 'https://appstore.se7enx.com/market/api/claim' )
            {
                $in = json_decode( $body, true );
                return $in['claim'] === str_repeat( 'a', 43 )
                    ? array( 200, json_encode( array( 'ok' => true, 'package' => 'se7enxweb/expmcp', 'bundle' => array( 'se7enxweb/xne', 'bad name' ), 'title' => 'EXP MCP', 'key' => 'exp_SECRETKEY',
                                                      'registry' => 'packages.se7enx.com', 'license' => array( 'kind' => 'subscription' ) ) ) )
                    : array( 404, json_encode( array( 'ok' => false, 'error' => 'unknown claim' ) ) );
            }
            return array( 404, json_encode( array( 'ok' => false, 'error' => 'not sold here' ) ) );
        };
    }

    protected function tearDown(): void
    {
        expAppStoreMarket::$transport = null;
        expAppStore::$settings = null;
        exec( 'rm -rf ' . escapeshellarg( $this->dir ) );
    }

    public function testOnlyHttpsStoresWithAPlainIdCount()
    {
        $this->assertSame( array( 'sevenx' => 'https://appstore.se7enx.com' ), expAppStoreMarket::stores() );
        $this->assertTrue( expAppStoreMarket::enabled() );
    }

    public function testSecretNameOfAPackage()
    {
        $this->assertSame( 'appstore_license_se7enxweb_expmcp', expAppStoreMarket::secretName( 'Se7enxWeb/ExpMCP' ) );
        $this->assertSame( 'appstore_license_a_b_c', expAppStoreMarket::secretName( 'a.b/c' ) );
    }

    public function testOffersAreLookedUpAndCachedAndNotSoldIsEmpty()
    {
        $offers = expAppStoreMarket::offers( 'se7enxweb/expmcp' );
        $this->assertCount( 1, $offers );
        $this->assertSame( 'sevenx', $offers[0]['store'] );
        $this->assertSame( '$99.00 / year', $offers[0]['app']['price_text'] );
        expAppStoreMarket::reset();
        expAppStoreMarket::offers( 'se7enxweb/expmcp' );
        $this->assertCount( 1, $this->calls, 'the second lookup comes from the cache' );
        $this->assertSame( array(), expAppStoreMarket::offers( 'se7enxweb/other' ) );
        $this->assertSame( array(), expAppStoreMarket::offers( 'not a package' ) );
    }

    public function testTheBuyAddressCarriesTheReturnWithAClaimPlace()
    {
        $url = expAppStoreMarket::buyURL( 'sevenx', 'se7enxweb/expmcp' );
        $this->assertStringStartsWith( 'https://appstore.se7enx.com/market/buy/7/(return)/', $url );
        $return = base64_decode( strtr( substr( $url, strlen( 'https://appstore.se7enx.com/market/buy/7/(return)/' ) ), '-_', '+/' ) );
        $this->assertSame( 'https://site.example/admin/appstore/bought/sevenx/(vendor)/se7enxweb/(package)/expmcp/(claim)/{claim}', $return );
        $this->assertNull( expAppStoreMarket::buyURL( 'other', 'se7enxweb/expmcp' ), 'a store not in the list' );
    }

    public function testAClaimStoresTheKeyAndAWrongOneStoresNothing()
    {
        $this->assertIsString( expAppStoreMarket::claim( 'evil', str_repeat( 'a', 43 ), 'se7enxweb/expmcp' ), 'never to a store not in the list' );
        $this->assertIsString( expAppStoreMarket::claim( 'sevenx', 'short', 'se7enxweb/expmcp' ) );
        $this->assertIsString( expAppStoreMarket::claim( 'sevenx', str_repeat( 'b', 43 ), 'se7enxweb/expmcp' ) );
        $this->assertIsString( expAppStoreMarket::claim( 'sevenx', str_repeat( 'a', 43 ), 'se7enxweb/another' ), 'the package must match' );
        $this->assertSame( array(), expSecrets::$values );
        $claimed = expAppStoreMarket::claim( 'sevenx', str_repeat( 'a', 43 ), 'se7enxweb/expmcp' );
        $this->assertIsArray( $claimed );
        $this->assertSame( 'appstore_license_se7enxweb_expmcp', $claimed['secret'] );
        $this->assertSame( 'exp_SECRETKEY', expSecrets::$values['appstore_license_se7enxweb_expmcp'] );
        $this->assertSame( array( 'se7enxweb/xne' ), $claimed['bundle'] );
        $this->assertSame( 'exp_SECRETKEY', expSecrets::$values['appstore_license_se7enxweb_xne'], 'a bundle: the same key for each package' );
        $this->assertCount( 2, expSecrets::$values );
        $this->assertSame( array( 'secret' => 'appstore_license_se7enxweb_expmcp', 'registry' => 'packages.se7enx.com' ),
                           expAppStoreMarket::license( 'se7enxweb/expmcp' ) );
        $this->assertNull( expAppStoreMarket::license( 'se7enxweb/other' ) );
    }

    public function testComposerAuthOfALicensedRun()
    {
        expSecrets::$values['appstore_license_se7enxweb_expmcp'] = 'exp_SECRETKEY';
        $auth = json_decode( expAppStoreMarket::composerAuth( 'appstore_license_se7enxweb_expmcp', 'packages.se7enx.com' ), true );
        $this->assertSame( array( 'http-basic' => array( 'packages.se7enx.com' => array( 'username' => 'token', 'password' => 'exp_SECRETKEY' ) ) ), $auth );
        $this->assertNull( expAppStoreMarket::composerAuth( 'missing', 'packages.se7enx.com' ) );
        $this->assertNull( expAppStoreMarket::composerAuth( 'bad name!', 'packages.se7enx.com' ) );
        $this->assertSame( 'registry-packages-se7enx-com', expAppStoreMarket::repositoryName( 'packages.se7enx.com' ) );
    }

    public function testAnAppNoSourceListsGetsItsCatalogueEntryFromTheStore()
    {
        $entry = expAppStoreMarket::catalogueEntry( 'se7enxweb/expmcp' );
        $this->assertSame( 'se7enxweb/expmcp', $entry['name'] );
        $this->assertSame( 'EXP MCP', $entry['title'] );
        $this->assertSame( 'market:sevenx', $entry['source'] );
        $this->assertSame( 'appstore.se7enx.com', $entry['source_name'] );
        $this->assertSame( 'https://appstore.se7enx.com/market/app/7', $entry['url'] );
        $this->assertTrue( $entry['paid'] );
        // the store did not say the type: the display rules' type gate hides it
        $this->assertSame( '', $entry['type'] );
        $this->assertNull( expAppStoreMarket::catalogueEntry( 'se7enxweb/not-sold' ) );
        $summaryKeys = array( 'name', 'vendor', 'title', 'description', 'type', 'repository', 'url', 'downloads', 'monthly', 'favers', 'abandoned',
                              'source', 'source_name', 'keywords', 'category', 'tint', 'latest', 'latest_time', 'downloads_text', 'status', 'replaced_by' );
        $this->assertSame( array(), array_diff( $summaryKeys, array_keys( $entry ) ) );
    }

    public function testTheStoresTypeReachesTheEntry()
    {
        expAppStoreMarket::reset();
        expAppStoreMarket::$transport = function ( $method, $url, $body )
        {
            return array( 200, json_encode( array( 'ok' => true, 'store' => 'sevenx', 'store_url' => 'https://appstore.se7enx.com',
                'app' => array( 'id' => 7, 'package' => 'se7enxweb/expmcp', 'type' => 'exponential-extension', 'title' => 'EXP MCP', 'paid' => true ),
                'page_url' => 'https://appstore.se7enx.com/market/app/7' ) ) );
        };
        $this->assertSame( 'exponential-extension', expAppStoreMarket::catalogueEntry( 'se7enxweb/expmcp' )['type'] );
    }
}
