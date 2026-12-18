<?php
/**
 * The feature set appstore (classes/api/expappstoreapioperations.php): complete descriptors (public catalogue,
 * internal purchases, licenses and runs), the filters of the catalogue, what this site has installed answered only
 * with appstore/read, a purchase seen only by its buyer (and appstore/install), a license key always masked, and a run
 * answered without its specification. Without the kernel: the interface of the operation catalogue is stubbed when it
 * is not there.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

use PHPUnit\Framework\TestCase;

class ApiOperationsTest extends TestCase
{
    public static function setUpBeforeClass(): void
    {
        if ( !interface_exists( 'expApiOperationProvider' ) )
            eval( 'interface expApiOperationProvider {}' );
        require_once dirname( __DIR__, 2 ) . '/classes/api/expappstoreapioperations.php';
    }

    public function testDescriptorsAreComplete()
    {
        $provider = new expAppStoreApiOperations();
        $operations = $provider->operations();
        $schemas = $provider->schemas();
        $this->assertSame( 'appstore', $provider->set() );
        $ids = array_column( $operations, 'id' );
        $this->assertSame( array( 'appstore.categories', 'appstore.catalogue', 'appstore.app', 'appstore.purchases', 'appstore.licenses', 'appstore.installStatus' ), $ids );
        $byId = array_combine( $ids, $operations );
        foreach ( array( 'appstore.categories', 'appstore.catalogue', 'appstore.app' ) as $public )
            $this->assertSame( 'public', $byId[$public]['policy'], $public );
        foreach ( array( 'appstore.purchases', 'appstore.licenses', 'appstore.installStatus' ) as $internal )
            $this->assertTrue( $byId[$internal]['internal'], "$internal is never public" );
        $this->assertSame( array( 'appstore', 'install' ), $byId['appstore.installStatus']['policy'] );
        foreach ( $operations as $operation )
        {
            $this->assertSame( 'GET', $operation['http'][0], 'the API only reads; buying and installing stay in the administration' );
            $this->assertTrue( is_callable( $operation['handler'] ), $operation['id'] );
        }
        $refs = array();
        array_walk_recursive( $operations, function ( $v, $k ) use ( &$refs ) { if ( $k === '$ref' ) $refs[] = $v; } );
        array_walk_recursive( $schemas, function ( $v, $k ) use ( &$refs ) { if ( $k === '$ref' ) $refs[] = $v; } );
        foreach ( array_unique( $refs ) as $ref )
            $this->assertArrayHasKey( substr( $ref, strlen( '#/components/schemas/' ) ), $schemas );
        foreach ( $schemas as $name => $schema )
        {
            $this->assertStringStartsWith( 'Appstore', $name );
            foreach ( isset( $schema['required'] ) ? $schema['required'] : array() as $required )
                $this->assertArrayHasKey( $required, $schema['properties'], "$name.$required" );
        }
    }

    protected function app()
    {
        return array( 'name' => 'se7enxweb/exp_request_shield', 'vendor' => 'se7enxweb', 'title' => 'Exp Request Shield', 'description' => 'A firewall for requests',
                      'type' => 'exponential-extension', 'category' => 'security', 'subcategory' => '', 'status' => 'supported', 'status_label' => 'Supported',
                      'replaced_by' => '', 'latest' => '1.2.0', 'latest_time' => 100, 'downloads' => 42, 'monthly' => 7, 'favers' => 1, 'abandoned' => false,
                      'repository' => 'https://github.com/se7enxweb/exp_request_shield', 'url' => 'https://packagist.org/packages/se7enxweb/exp_request_shield',
                      'source' => 'packagist', 'source_name' => 'Packagist', 'keywords' => array( 'waf' ), 'installed' => '1.1.0', 'has_update' => true );
    }

    public function testInstalledOnlyForAppstoreRead()
    {
        $site = expAppStoreApiOperations::appAnswer( $this->app(), true );
        $public = expAppStoreApiOperations::appAnswer( $this->app(), false );
        $this->assertSame( '1.1.0', $site['installed'] );
        $this->assertTrue( $site['hasUpdate'] );
        $this->assertNull( $public['installed'], 'a public request does not learn what the site runs' );
        $this->assertFalse( $public['hasUpdate'] );
        $this->assertSame( 'Packagist', $public['source'] );
        $this->assertSame( gmdate( 'c', 100 ), $public['latestTime'] );
        $provider = new expAppStoreApiOperations();
        $this->assertSame( $provider->schemas()['AppstoreApp']['required'], array_keys( $public ), 'the answer has exactly the fields of the schema' );
    }

    public function testCatalogueFilters()
    {
        $app = $this->app();
        $this->assertTrue( expAppStoreApiOperations::matches( $app, array() ) );
        $this->assertTrue( expAppStoreApiOperations::matches( $app, array( 'q' => 'Firewall WAF', 'category' => 'security', 'status' => 'supported', 'paid' => false ) ) );
        $this->assertFalse( expAppStoreApiOperations::matches( $app, array( 'q' => 'newsletter' ) ) );
        $this->assertFalse( expAppStoreApiOperations::matches( $app, array( 'status' => 'approved' ) ) );
        $this->assertFalse( expAppStoreApiOperations::matches( $app, array( 'paid' => true ) ) );
        $this->assertFalse( expAppStoreApiOperations::matches( array( 'abandoned' => true ) + $app, array() ), 'abandoned apps are not listed' );
    }

    public function testPurchasesBelongToTheirBuyer()
    {
        $registries = array( 'acme/paid' => array( 'registry' => 'r.example', 'store' => 'se7enx', 'time' => 1, 'user_id' => 14 ),
                             'acme/old' => array( 'registry' => 'r.example', 'store' => 'se7enx', 'time' => 1 ),
                             'acme/other' => array( 'registry' => 'r.example', 'store' => 'se7enx', 'time' => 1, 'user_id' => 15 ) );
        $this->assertSame( array( 'acme/paid' ), array_keys( expAppStoreApiOperations::visiblePurchases( $registries, 14, false ) ) );
        $this->assertSame( array(), expAppStoreApiOperations::visiblePurchases( $registries, 0, false ), 'nobody is no buyer' );
        $all = expAppStoreApiOperations::visiblePurchases( $registries, 14, true );
        $this->assertSame( array( 'acme/old', 'acme/other', 'acme/paid' ), array_keys( $all ) );
        $this->assertTrue( $all['acme/paid']['mine'] );
        $this->assertFalse( $all['acme/old']['mine'] );
    }

    public function testKeysAreMasked()
    {
        $this->assertSame( '********WXYZ', expAppStoreApiOperations::mask( 'secret-key-ABCDWXYZ' ) );
        $this->assertSame( '********', expAppStoreApiOperations::mask( 'short' ) );
        $this->assertSame( '', expAppStoreApiOperations::mask( '' ) );
    }

    public function testARunHasNoSpecification()
    {
        $run = array( 'id' => '20261205-010203-abcdef12', 'action' => 'install', 'package' => 'acme/paid', 'version' => '1.0.0', 'method' => 'git',
                      'spec' => array( 'repository' => 'git@REPOSITORY', 'key_secret' => 'KEYSECRET' ), 'status' => 'done', 'user' => 'admin',
                      'created' => 10, 'started' => 11, 'finished' => 0, 'results' => array( 'node' => 'RESULTS' ), 'progress' => array( 'done' => 1, 'total' => 1, 'message' => 'Done' ) );
        $answer = expAppStoreApiOperations::runAnswer( $run );
        $json = json_encode( $answer );
        foreach ( array( 'REPOSITORY', 'KEYSECRET', 'RESULTS' ) as $hidden )
            $this->assertStringNotContainsString( $hidden, $json );
        $this->assertNull( $answer['finished'] );
        $this->assertSame( array( 'done' => 1, 'total' => 1, 'message' => 'Done' ), $answer['progress'] );
    }
}
