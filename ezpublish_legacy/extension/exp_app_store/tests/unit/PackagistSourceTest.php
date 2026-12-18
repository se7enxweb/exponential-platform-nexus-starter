<?php
/**
 * expAppStorePackagistSource with Packagist.org's answers replaced by fixtures: the vendor catalogue (list.json plus
 * the search pages), a search, one package in detail, the Composer v2 metadata with its minified entries, and the
 * cache that answers when the network does not.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package tests
 */

class PackagistSourceTest extends PHPUnit\Framework\TestCase
{
    private $dir;
    private $calls = array();
    private $offline = false;

    protected function setUp(): void
    {
        $this->dir = sys_get_temp_dir() . '/appstore-test-' . bin2hex( random_bytes( 4 ) );
        mkdir( $this->dir, 0775, true );
        expAppStore::$settings = expAppStoreTestSettings( array( 'Cache' => array( 'Directory' => $this->dir ) ) );
        expAppStore::setMode( 'dynamic' );
        $test = $this;
        expAppStoreHttp::$transport = function ( $url ) use ( $test ) { return $test->answer( $url ); };
    }

    protected function tearDown(): void
    {
        expAppStoreHttp::$transport = null;
        expAppStore::$settings = null;
        expAppStore::setMode( null );
        exec( 'rm -rf ' . escapeshellarg( $this->dir ) );
    }

    public function answer( $url )
    {
        $this->calls[] = $url;
        if ( $this->offline )
        {
            return false;
        }
        if ( strpos( $url, '/packages/list.json?vendor=acme' ) !== false )
        {
            return json_encode( array( 'packages' => array(
                'acme/shield' => array( 'type' => 'ezpublish-legacy-extension', 'repository' => 'https://github.com/acme/shield', 'abandoned' => false ),
                'acme/gallery' => array( 'type' => 'exponential-extension', 'repository' => 'https://github.com/acme/gallery', 'abandoned' => false ),
                'acme/lib' => array( 'type' => 'library', 'repository' => 'https://github.com/acme/lib', 'abandoned' => false ),
                'acme/bundle' => array( 'type' => 'symfony-bundle', 'repository' => 'https://github.com/acme/bundle', 'abandoned' => false ),
            ) ) );
        }
        if ( strpos( $url, '/search.json?q=acme&per_page=100&page=1' ) !== false )
        {
            return json_encode( array( 'results' => array(
                array( 'name' => 'acme/shield', 'description' => 'A request shield', 'downloads' => 500, 'favers' => 3 ),
                array( 'name' => 'acme/lib', 'description' => 'A library', 'downloads' => 9000, 'favers' => 1 ),
                array( 'name' => 'acme/gallery', 'description' => 'An image gallery', 'downloads' => 700, 'favers' => 2 ),
                array( 'name' => 'other/acme-thing', 'description' => 'Not the vendor', 'downloads' => 1 ),
            ), 'total' => 3 ) );
        }
        if ( strpos( $url, '/search.json?q=shield' ) !== false && strpos( $url, 'type=exponential-extension' ) !== false )
        {
            return json_encode( array( 'results' => array( array( 'name' => 'acme/shield-gallery', 'description' => 'A gallery behind a shield', 'downloads' => 40 ) ), 'total' => 1 ) );
        }
        if ( strpos( $url, '/search.json?q=shield' ) !== false )
        {
            return json_encode( array( 'results' => array( array( 'name' => 'acme/shield', 'description' => 'A request shield', 'downloads' => 500 ) ), 'total' => 1 ) );
        }
        if ( strpos( $url, '/packages/acme/shield.json' ) !== false )
        {
            return json_encode( array( 'package' => array(
                'name' => 'acme/shield', 'description' => 'A request shield', 'type' => 'ezpublish-legacy-extension',
                'repository' => 'https://github.com/acme/shield', 'time' => '2026-01-01T00:00:00+00:00',
                'downloads' => array( 'total' => 500, 'monthly' => 50, 'daily' => 2 ), 'favers' => 3, 'github_stars' => 7,
                'versions' => array(
                    'dev-main' => array( 'version' => 'dev-main', 'time' => '2026-11-30T00:00:00+00:00', 'require' => array( 'php' => '>=8.0' ) ),
                    'v1.0.9' => array( 'version' => 'v1.0.9', 'time' => '2026-10-01T00:00:00+00:00', 'require' => array( 'php' => '>=7.4' ) ),
                    'v1.0.10' => array( 'version' => 'v1.0.10', 'time' => '2026-11-01T00:00:00+00:00', 'require' => array( 'php' => '>=7.4' ),
                                        'license' => array( 'GPL-2.0-or-later' ), 'keywords' => array( 'security' ),
                                        'extra' => array( 'installer-name' => 'shield' ) ),
                ),
            ) ) );
        }
        if ( strpos( $url, '/p2/acme/shield.json' ) !== false )
        {
            return json_encode( array( 'minified' => 'composer/2.0', 'packages' => array( 'acme/shield' => array(
                array( 'name' => 'acme/shield', 'version' => 'v1.0.10', 'time' => '2026-11-01T00:00:00+00:00', 'description' => 'A request shield',
                       'type' => 'ezpublish-legacy-extension', 'license' => array( 'GPL-2.0-or-later' ), 'keywords' => array( 'security' ),
                       'extra' => array( 'installer-name' => 'shield' ),
                       'require' => array( 'php' => '>=7.4' ), 'source' => array( 'url' => 'https://github.com/acme/shield.git', 'reference' => 'abc', 'type' => 'git' ) ),
                array( 'version' => 'v1.0.9', 'time' => '2026-10-01T00:00:00+00:00', 'description' => '__unset' ),
                array( 'version' => '2.0.0-beta1', 'time' => '2026-11-20T00:00:00+00:00' ),
            ) ) ) );
        }
        // a package registered a moment ago: Packagist's CDN still holds its detail from before the first crawl (no
        // type, no version) while p2 already has the release; acme/fresh has no detail at all yet
        if ( strpos( $url, '/packages/acme/new.json' ) !== false )
        {
            return json_encode( array( 'package' => array( 'name' => 'acme/new', 'description' => '', 'type' => null,
                'repository' => 'https://github.com/acme/new', 'time' => '2026-12-04T10:04:52+00:00', 'versions' => array(),
                'downloads' => array( 'total' => 0, 'monthly' => 0, 'daily' => 0 ), 'favers' => 0 ) ) );
        }
        if ( strpos( $url, '/p2/acme/new.json' ) !== false || strpos( $url, '/p2/acme/fresh.json' ) !== false )
        {
            $n = strpos( $url, 'fresh' ) !== false ? 'acme/fresh' : 'acme/new';
            return json_encode( array( 'minified' => 'composer/2.0', 'packages' => array( $n => array(
                array( 'name' => $n, 'version' => '1.2', 'time' => '2026-12-04T10:04:00+00:00', 'description' => 'A new app',
                       'type' => 'exponential-extension', 'license' => array( 'GPL-2.0' ),
                       'source' => array( 'url' => 'https://github.com/' . $n . '.git', 'reference' => 'def', 'type' => 'git' ) ),
                array( 'version' => '1.1', 'time' => '2026-12-03T10:00:00+00:00', 'type' => 'ezpublish-legacy-extension' ),
            ) ) ) );
        }
        return false;
    }

    private function source()
    {
        return new expAppStorePackagistSource( 'packagist', array( 'Type' => 'packagist', 'Name' => 'Packagist.org', 'URL' => 'https://packagist.example',
            'RepoURL' => 'https://repo.packagist.example', 'Vendors' => array( 'acme' ), 'Types' => array( 'ezpublish-legacy-extension', 'library' ) ) );
    }

    public function testCatalogueOfAVendor()
    {
        $apps = $this->source()->catalogue();
        $names = array_map( function ( $a ) { return $a['name']; }, $apps );
        // the bundle's type is not listed; the other vendor's package is not the vendor's; most downloaded first;
        // acme/gallery is listed although Types[] names only ezpublish-legacy-extension: the two extension types are one
        $this->assertSame( array( 'acme/lib', 'acme/gallery', 'acme/shield' ), $names );
        $this->assertSame( 'exponential-extension', $apps[1]['type'] );
        $this->assertSame( 'extensions', $apps[1]['category'] );
        $this->assertSame( 'A request shield', $apps[2]['description'] );
        $this->assertSame( 'security', $apps[2]['category'] );
        $this->assertSame( 'https://packagist.example/packages/acme/shield', $apps[2]['url'] );
        $this->assertSame( '9k', $apps[0]['downloads_text'] );
    }

    public function testDetailPicksTheNewestStableRelease()
    {
        $app = $this->source()->app( 'acme/shield' );
        $this->assertSame( 'v1.0.10', $app['latest'] );
        $this->assertSame( 7, $app['stars'] );
        $this->assertSame( 50, $app['monthly'] );
        $this->assertSame( 'shield', $app['installer_name'] );
        $this->assertSame( array( 'GPL-2.0-or-later' ), $app['license'] );
        $this->assertSame( array( 'v1.0.10', 'v1.0.9' ), array_map( function ( $v ) { return $v['version']; }, $app['stable_versions'] ) );
        $this->assertNull( $this->source()->app( '../../etc' ) );
    }

    public function testDetailTakesTypeAndVersionsFromP2WhenTheCachedDetailIsStale()
    {
        // the cached /packages/<name>.json of a new package has no type and no version; p2 has the release
        $app = $this->source()->app( 'acme/new' );
        $this->assertSame( 'exponential-extension', $app['type'], 'the newest release\'s type, not the stale detail\'s' );
        $this->assertSame( '1.2', $app['latest'] );
        $this->assertSame( array( '1.2', '1.1' ), array_map( function ( $v ) { return $v['version']; }, $app['stable_versions'] ) );
        $this->assertSame( 'A new app', $app['description'] );
        $this->assertSame( array( 'GPL-2.0' ), $app['license'] );
        $this->assertSame( 'https://github.com/acme/new', $app['repository'] );

        // no detail at all yet: the page is built from p2 alone
        $fresh = $this->source()->app( 'acme/fresh' );
        $this->assertSame( 'exponential-extension', $fresh['type'] );
        $this->assertSame( 'https://github.com/acme/fresh', $fresh['repository'] );
        $this->assertNull( $this->source()->app( 'acme/nothing' ), 'neither answer: no app' );
    }

    public function testDetailKeepsTheDevBranchesOfTheDetail()
    {
        $versions = array_map( function ( $v ) { return $v['version']; }, $this->source()->app( 'acme/shield' )['versions'] );
        $this->assertContains( 'dev-main', $versions );
        $this->assertContains( '2.0.0-beta1', $versions, 'the tagged versions are p2\'s' );
    }

    public function testMinifiedMetadata()
    {
        $versions = $this->source()->versions( 'acme/shield' );
        $this->assertCount( 3, $versions );
        $this->assertSame( 'A request shield', $versions[0]['description'] );
        $this->assertSame( '', $versions[1]['description'], '__unset removes the key' );
        $this->assertSame( 'https://github.com/acme/shield.git', $versions[1]['source_url'], 'the rest is inherited' );
        $this->assertSame( 'v1.0.10', $this->source()->latestVersion( 'acme/shield' )['version'] );
    }

    public function testSearchAndTheCacheWhenOffline()
    {
        $result = $this->source()->search( 'shield', 1, 10, false, 'library' );
        $this->assertSame( 1, $result['total'] );
        $this->assertStringContainsString( 'type=library', end( $this->calls ) );

        $count = count( $this->calls );
        $this->source()->search( 'shield', 1, 10, false, 'library' );
        $this->assertCount( $count, $this->calls, 'a fresh cache answers without the network' );

        $this->offline = true;
        $result = $this->source()->search( 'shield', 1, 10, true, 'library' );
        $this->assertSame( 1, $result['total'], 'the network failed: the older answer is used' );
        $this->assertTrue( expAppStoreHttp::$stale );
    }

    public function testAnExtensionSearchFindsBothExtensionTypes()
    {
        foreach ( array( 'exponential-extension', 'ezpublish-legacy-extension' ) as $type )
        {
            $result = $this->source()->search( 'shield', 1, 10, false, $type );
            $names = array_map( function ( $a ) { return $a['name']; }, $result['results'] );
            sort( $names );
            $this->assertSame( array( 'acme/shield', 'acme/shield-gallery' ), $names, $type );
            $this->assertSame( 2, $result['total'], $type );
            $this->assertNull( $result['error'], $type );
        }
        $asked = implode( ' ', $this->calls );
        $this->assertStringContainsString( 'type=exponential-extension', $asked );
        $this->assertStringContainsString( 'type=ezpublish-legacy-extension', $asked );
    }

    public function testTheExtensionDirectoryKeys()
    {
        $this->assertSame( 'a', expAppStorePackagistSource::installerName( array( 'installer-name' => 'a', 'exponential-extension-name' => 'b' ) ) );
        $this->assertSame( 'b', expAppStorePackagistSource::installerName( array( 'exponential-extension-name' => 'b', 'ezpublish-legacy-extension-name' => 'c' ) ) );
        $this->assertSame( 'c', expAppStorePackagistSource::installerName( array( 'ezpublish-legacy-extension-name' => 'c' ) ) );
        $this->assertSame( '', expAppStorePackagistSource::installerName( array() ) );
    }

    public function testOnlyHttpsIsFetched()
    {
        expAppStoreHttp::$transport = null;
        $this->assertFalse( expAppStoreHttp::get( 'http://packagist.org/x.json' ) );
        $this->assertFalse( expAppStoreHttp::get( 'file:///etc/passwd' ) );
    }

    public function testGitHubSlug()
    {
        $this->assertSame( 'se7enxweb/git_manager', expAppStoreGitHub::slug( 'https://github.com/se7enxweb/git_manager' ) );
        $this->assertSame( 'se7enxweb/git_manager', expAppStoreGitHub::slug( 'git@github.com:se7enxweb/git_manager.git' ) );
        $this->assertSame( '', expAppStoreGitHub::slug( 'https://gitlab.com/a/b' ) );
    }
}
