<?php
/**
 * expAppStore's helpers: names, versions, titles, counts and categories.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package tests
 */

class HelpersTest extends PHPUnit\Framework\TestCase
{
    protected function setUp(): void
    {
        expAppStore::$settings = expAppStoreTestSettings();
    }

    protected function tearDown(): void
    {
        expAppStore::$settings = null;
    }

    public function testNamesAndVersions()
    {
        $this->assertTrue( expAppStore::isPackageName( 'se7enxweb/exp_app_store' ) );
        $this->assertTrue( expAppStore::isPackageName( 'symfony/polyfill-php80' ) );
        $this->assertFalse( expAppStore::isPackageName( 'Se7enx/X' ) );
        $this->assertFalse( expAppStore::isPackageName( '../etc/passwd' ) );
        $this->assertFalse( expAppStore::isPackageName( 'a/b; rm -rf' ) );
        $this->assertTrue( expAppStore::isVersion( 'v1.2.3' ) );
        $this->assertTrue( expAppStore::isVersion( '0.0.4.10' ) );
        $this->assertFalse( expAppStore::isVersion( '--prefer-source' ) );
        $this->assertFalse( expAppStore::isVersion( 'dev-main' ) );
    }

    public function testNewestStableCountsEveryPosition()
    {
        // 0.0.4.10 is newer than 0.0.4.9 (a name sort gets this wrong)
        $this->assertSame( 'v0.0.4.10', expAppStore::newestStable( array( 'v0.0.4.9', 'v0.0.4.10', 'v0.0.4.8', 'dev-main', 'v0.0.5.0-beta1' ) ) );
        $this->assertSame( '', expAppStore::newestStable( array( 'dev-main', '1.x-dev' ) ) );
        $this->assertTrue( expAppStore::isNewer( 'v2.0.30', '2.0.29' ) );
        $this->assertFalse( expAppStore::isNewer( 'v2.0.29', 'v2.0.29' ) );
        $this->assertFalse( expAppStore::isNewer( 'v2.0.30', 'dev-master' ) );
        $this->assertFalse( expAppStore::isNewer( '3.0.0-RC1', '2.0.0' ) );
    }

    public function testTitlesCountsAndTints()
    {
        $this->assertSame( 'Exp Request Shield', expAppStore::title( 'se7enxweb/exp_request_shield' ) );
        $this->assertSame( 'Git Manager', expAppStore::title( 'se7enxweb/git_manager' ) );
        $this->assertSame( '950', expAppStore::compact( 950 ) );
        $this->assertSame( '30.1k', expAppStore::compact( 30093 ) );
        $this->assertSame( '2k', expAppStore::compact( 2000 ) );
        $this->assertSame( '1.2M', expAppStore::compact( 1234567 ) );
        $tint = expAppStore::tint( 'se7enxweb/git_manager' );
        $this->assertSame( $tint, expAppStore::tint( 'se7enxweb/git_manager' ) );
        $this->assertGreaterThanOrEqual( 1, $tint );
        $this->assertLessThanOrEqual( 8, $tint );
    }

    public function testCategories()
    {
        $this->assertSame( 'security', expAppStore::category( 'se7enxweb/exp_request_shield', 'A web application firewall', array(), 'ezpublish-legacy-extension' ) );
        $this->assertSame( 'operations', expAppStore::category( 'se7enxweb/git_manager', 'Git for the admin', array(), 'ezpublish-legacy-extension' ) );
        $this->assertSame( 'extensions', expAppStore::category( 'acme/thing', 'Nothing special', array(), 'ezpublish-legacy-extension' ) );
        $this->assertSame( 'libraries', expAppStore::category( 'acme/lib', 'Nothing special', array(), 'library' ) );
        // the settings name only ezpublish-legacy-extension: the new type name maps the same
        $this->assertSame( 'extensions', expAppStore::category( 'acme/thing', 'Nothing special', array(), 'exponential-extension' ) );
        $this->assertSame( 'security', expAppStore::category( 'acme/x', '', array( 'captcha' ), 'library' ) );
    }

    public function testPlacementByNameWinsOverKeywords()
    {
        expAppStore::$settings = expAppStoreTestSettings( array( 'Categories' => array(
            'SubcategoryList' => array( 'login' => 'Login and accounts', 'tools' => 'Admin tools', 'lost' => 'Lost' ),
            'SubcategoryOf' => array( 'login' => 'security', 'tools' => 'operations', 'lost' => 'nowhere' ),
            'Packages' => array( 'acme/gate' => 'login', 'acme/whole' => 'operations', 'acme/lost' => 'lost', 'acme/typo' => 'nothing' ),
        ) ) );
        // a subcategory names its category; the keywords (git) do not count for a placed app
        $this->assertSame( 'security', expAppStore::category( 'acme/gate', 'git for everyone', array(), 'exponential-extension' ) );
        $this->assertSame( array( 'security', 'login' ), expAppStore::placement( 'ACME/Gate' ) );
        $this->assertSame( 'login', expAppStore::subcategory( 'acme/gate' ) );
        // a category id places the app without a subcategory
        $this->assertSame( array( 'operations', '' ), expAppStore::placement( 'acme/whole' ) );
        // a subcategory of an unknown category, or an unknown id: the keywords decide as before
        $this->assertSame( array( '', '' ), expAppStore::placement( 'acme/lost' ) );
        $this->assertSame( 'operations', expAppStore::category( 'acme/typo', 'git tools', array(), 'exponential-extension' ) );
        $this->assertSame( '', expAppStore::subcategory( 'acme/other' ) );
        $this->assertSame( array( 'login' => 'Login and accounts' ), expAppStore::subcategories( 'security' ) );
        $this->assertCount( 3, expAppStore::subcategories() );
        // the catalogue's cache key moves with the placement
        $before = serialize( expAppStore::categoryConfiguration() );
        expAppStore::$settings['Categories']['Packages']['acme/new'] = 'tools';
        $this->assertNotSame( $before, serialize( expAppStore::categoryConfiguration() ) );
    }

    public function testBothExtensionTypeNamesAreOneType()
    {
        $this->assertTrue( expAppStore::isExtensionType( 'exponential-extension' ) );
        $this->assertTrue( expAppStore::isExtensionType( 'ezpublish-legacy-extension' ) );
        $this->assertFalse( expAppStore::isExtensionType( 'ezpublish-legacy' ) );
        $this->assertFalse( expAppStore::isExtensionType( 'library' ) );
        $this->assertSame( array( 'exponential-extension', 'ezpublish-legacy-extension' ), expAppStore::typeAliases( 'ezpublish-legacy-extension' ) );
        $this->assertSame( array( 'exponential-extension', 'ezpublish-legacy-extension' ), expAppStore::typeAliases( 'exponential-extension' ) );
        $this->assertSame( array( 'library' ), expAppStore::typeAliases( 'library' ) );
    }
}
