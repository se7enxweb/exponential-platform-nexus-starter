<?php
/**
 * An app page for every app the store lists: an approved paid app that no source lists (a store sells it, its registry
 * answers 401 without a key) gets its detail from the store's answer, and a source's refusal (401, 403, 404, 410) is
 * cached for the TTL instead of being asked again on every view.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package tests
 */

class DetailAndNotFoundTest extends PHPUnit\Framework\TestCase
{
    private $dir;
    private $calls = 0;

    protected function setUp(): void
    {
        $this->dir = sys_get_temp_dir() . '/appstore-detail-test-' . bin2hex( random_bytes( 4 ) );
        mkdir( $this->dir, 0700, true );
        expAppStore::$settings = expAppStoreTestSettings( array(
            'Cache' => array( 'Directory' => $this->dir, 'TTL' => array( 'package' => 3600, 'market' => 3600 ) ),
            'Sources' => array( 'SourceList' => array() ),
            'Market' => array( 'Enabled' => 'enabled', 'Stores' => array( 'exponential' => 'https://appstore.exponential.earth' ) ),
            'DisplayRules' => array( 'Enabled' => 'enabled', 'RequireApproval' => 'enabled', 'ApprovedPackages' => array( 'se7enxweb/expmcp' ),
                                     'ExclusionMode' => 'separate', 'HideKernelRequirements' => 'disabled' ),
        ) );
        expAppStoreDisplayRules::$installed = array();
        expAppStoreDisplayRules::$root = $this->dir;
        expAppStoreDisplayRules::reset();
        expAppStoreSources::reset();
        expAppStoreMarket::reset();
        expAppStoreHttp::resetMemo();
    }

    protected function tearDown(): void
    {
        expAppStoreHttp::$transport = null;
        expAppStoreMarket::$transport = null;
        expAppStore::$settings = null;
        expAppStoreDisplayRules::$installed = null;
        expAppStoreDisplayRules::$root = null;
        exec( 'rm -rf ' . escapeshellarg( $this->dir ) );
    }

    public function testEveryListedAppHasADetail()
    {
        expAppStoreMarket::$transport = function ( $method, $url, $body )
        {
            return array( 200, json_encode( array( 'ok' => true, 'store' => 'exponential', 'store_url' => 'https://appstore.exponential.earth',
                'app' => array( 'id' => 1, 'package' => 'se7enxweb/expmcp', 'type' => 'exponential-extension', 'title' => 'EXP MCP',
                                'summary' => 'AI agents and Exponential', 'paid' => true, 'price_text' => 'USD 99.00 a year' ),
                'page_url' => 'https://appstore.exponential.earth/market/app/1' ) ) );
        };
        $listed = expAppStoreDisplayRules::filter( expAppStoreCatalog::approvedExtras( array() ) );
        $this->assertSame( array( 'se7enxweb/expmcp' ), array_keys( $listed ) );
        foreach ( array_keys( $listed ) as $name )
        {
            $detail = expAppStoreCatalog::extraDetail( $name );
            $this->assertIsArray( $detail, $name );
            $this->assertTrue( expAppStoreDisplayRules::isShown( $detail ), $name );
            foreach ( array( 'versions', 'stable_versions', 'license', 'authors', 'support', 'requires' ) as $key )
            {
                $this->assertIsArray( $detail[$key], $key );
            }
            $this->assertSame( 'EXP MCP', $detail['title'] );
            $this->assertSame( 'https://appstore.exponential.earth/market/app/1', $detail['homepage'] );
        }
        $this->assertNull( expAppStoreCatalog::extraDetail( 'se7enxweb/not-listed' ) );
    }

    public function testARefusalIsCachedForTheTtl()
    {
        expAppStoreHttp::$transport = function ( $url ) { $this->calls++; return 401; };
        $this->assertNull( expAppStoreHttp::json( 'https://packages.example.com/p2/se7enxweb/expmcp.json', 'package' ) );
        $this->assertSame( 401, expAppStoreHttp::$status );
        expAppStoreHttp::resetMemo();
        $this->assertNull( expAppStoreHttp::json( 'https://packages.example.com/p2/se7enxweb/expmcp.json', 'package' ) );
        $this->assertSame( 1, $this->calls, 'the refusal is not asked again within the TTL' );
        // a failure that is not a refusal (no answer) is not cached
        expAppStoreHttp::$transport = function ( $url ) { $this->calls++; return false; };
        expAppStoreHttp::json( 'https://packages.example.com/p2/v/other.json', 'package' );
        expAppStoreHttp::resetMemo();
        expAppStoreHttp::json( 'https://packages.example.com/p2/v/other.json', 'package' );
        $this->assertSame( 3, $this->calls );
    }
}
