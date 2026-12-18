<?php
/**
 * Apps for phones, desktops and the browser (source type apps): the feed becomes apps of type
 * exponential-client-app with their platform links, the display rules list them while AllowClientApps is on, and
 * the installer never installs one.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package tests
 */

class ClientAppsSourceTest extends PHPUnit\Framework\TestCase
{
    private $dir;

    protected function setUp(): void
    {
        $this->dir = sys_get_temp_dir() . '/appstore-clientapps-test-' . bin2hex( random_bytes( 4 ) );
        mkdir( $this->dir, 0700, true );
        expAppStore::$settings = expAppStoreTestSettings( array(
            'Cache' => array( 'Directory' => $this->dir ),
            'Sources' => array( 'SourceList' => array( 'apps' ) ),
            'SourceTypes' => array( 'Types' => array( 'apps' => 'expAppStoreClientAppsSource' ) ),
            'Source_apps' => array( 'Type' => 'apps', 'Name' => 'Exponential apps', 'Feed' => 'share/client-apps.json' ),
            'DisplayRules' => array( 'Enabled' => 'enabled', 'RequireApproval' => 'enabled', 'ApprovedPackages' => array( 'se7enxweb/exponential-app' ),
                                     'ExclusionMode' => 'separate', 'HideKernelRequirements' => 'disabled' ),
        ) );
        expAppStoreDisplayRules::$installed = array();
        expAppStoreDisplayRules::$root = $this->dir;
        expAppStoreDisplayRules::reset();
        expAppStoreSources::reset();
    }

    protected function tearDown(): void
    {
        expAppStore::$settings = null;
        expAppStoreDisplayRules::$installed = null;
        expAppStoreDisplayRules::$root = null;
        expAppStoreSources::reset();
        exec( 'rm -rf ' . escapeshellarg( $this->dir ) );
    }

    private function source()
    {
        return new expAppStoreClientAppsSource( 'apps', array( 'Type' => 'apps', 'Name' => 'Exponential apps', 'Feed' => 'share/client-apps.json' ) );
    }

    public function testTheShippedFeedListsTheExponentialApp()
    {
        $apps = $this->source()->catalogue();
        $this->assertCount( 1, $apps );
        $app = $apps[0];
        $this->assertSame( 'se7enxweb/exponential-app', $app['name'] );
        $this->assertSame( 'Exponential App', $app['title'] );
        $this->assertSame( 'exponential-client-app', $app['type'] );
        $this->assertTrue( $app['client_app'] );
        $this->assertSame( 'supported', $app['status'] );
        $this->assertSame( array( 'android', 'macos', 'windows', 'linux', 'web' ), array_column( $app['platforms'], 'id' ) );
        foreach ( $app['platforms'] as $p )
        {
            $this->assertStringStartsWith( 'https://', $p['url'] );
        }
    }

    public function testDetailHasNoVersionsToInstall()
    {
        $app = $this->source()->app( 'se7enxweb/exponential-app' );
        $this->assertSame( array(), $app['versions'] );
        $this->assertSame( array( 'GPL-2.0-or-later' ), $app['license'] );
        $this->assertNull( $this->source()->app( 'se7enxweb/unknown' ) );
    }

    public function testPlatformsAreOrderedAndFiltered()
    {
        $rows = expAppStoreClientAppsSource::platforms( array(
            array( 'id' => 'web', 'url' => 'https://w.example', 'kind' => 'web' ),
            array( 'id' => 'ios', 'url' => 'https://apps.apple.com/app/x', 'kind' => 'store' ),
            array( 'id' => 'android', 'url' => 'http://insecure.example/a.apk' ),
            array( 'id' => 'symbian', 'url' => 'https://old.example' ),
            array( 'id' => 'linux', 'url' => 'https://l.example', 'kind' => 'bogus' ),
        ) );
        $this->assertSame( array( 'ios', 'linux', 'web' ), array_column( $rows, 'id' ) );
        $this->assertSame( 'download', $rows[1]['kind'] );
    }

    public function testSearchFindsItByWordsAndType()
    {
        $this->assertSame( 1, $this->source()->search( 'android' )['total'] );
        $this->assertSame( 0, $this->source()->search( 'android', 1, 24, false, 'exponential-extension' )['total'] );
        $this->assertSame( 0, $this->source()->search( 'nothing-like-this' )['total'] );
    }

    public function testDisplayRulesListClientAppsUnlessSwitchedOff()
    {
        $app = $this->source()->catalogue()[0];
        $this->assertTrue( expAppStoreDisplayRules::decide( $app )['shown'] );
        expAppStore::$settings['DisplayRules']['AllowClientApps'] = 'disabled';
        $decision = expAppStoreDisplayRules::decide( $app );
        $this->assertFalse( $decision['shown'] );
        $this->assertSame( 'type', $decision['rule'] );
    }

    public function testTheInstallerRefusesAClientApp()
    {
        $result = expAppStoreInstaller::complete( array( 'action' => 'install', 'package' => 'se7enxweb/exponential-app' ) );
        $this->assertIsString( $result );
        $this->assertStringContainsString( 'never installed', $result );
    }
}
