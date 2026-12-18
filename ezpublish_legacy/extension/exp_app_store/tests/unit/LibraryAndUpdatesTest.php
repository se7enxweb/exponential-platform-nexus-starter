<?php
/**
 * expAppStoreLibrary on an installation made in a temporary directory (composer.json, composer.lock, installed.json,
 * an extension installed by Composer, a git working copy at a tag, a plain copy), and expAppStoreUpdates on its rows.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package tests
 */

class LibraryAndUpdatesTest extends PHPUnit\Framework\TestCase
{
    private $root;

    protected function setUp(): void
    {
        expAppStore::$settings = expAppStoreTestSettings();
        $this->root = sys_get_temp_dir() . '/appstore-lib-' . bin2hex( random_bytes( 4 ) );
        foreach ( array( 'vendor/composer', 'vendor/acme/lib', 'extension/shield', 'extension/handmade', 'extension/fromgit/.git/refs/heads' ) as $dir )
        {
            mkdir( $this->root . '/' . $dir, 0775, true );
        }
        file_put_contents( $this->root . '/composer.json', json_encode( array( 'require' => array( 'acme/shield' => '~1.0.9', 'php' => '>=7.4' ) ) ) );
        file_put_contents( $this->root . '/composer.lock', json_encode( array(
            'packages' => array(
                array( 'name' => 'acme/shield', 'version' => 'v1.0.9', 'type' => 'ezpublish-legacy-extension', 'description' => 'A request shield' ),
                array( 'name' => 'acme/lib', 'version' => '2.1.0', 'type' => 'library' ),
                array( 'name' => 'symfony/yaml', 'version' => 'v7.4.0', 'type' => 'library' ),
            ),
            'packages-dev' => array(),
        ) ) );
        file_put_contents( $this->root . '/vendor/composer/installed.json', json_encode( array( 'packages' => array(
            array( 'name' => 'acme/shield', 'install-path' => '../../extension/shield' ),
            array( 'name' => 'acme/lib', 'install-path' => '../acme/lib' ),
        ) ) ) );
        mkdir( $this->root . '/extension/old.rolled-back-20261201-000000-abcdef12', 0775, true );
        file_put_contents( $this->root . '/extension/handmade/ezinfo.php', "<?php\nclass handmadeInfo { static function info() { return array( 'Version' => \"3.2.1\" ); } }\n" );
        $sha = str_repeat( 'a', 40 );
        file_put_contents( $this->root . '/extension/fromgit/.git/HEAD', $sha . "\n" );
        file_put_contents( $this->root . '/extension/fromgit/.git/packed-refs', "# pack-refs with: peeled fully-peeled sorted\n"
            . str_repeat( 'b', 40 ) . " refs/tags/v0.9.0\n^" . $sha . "\n" );
        file_put_contents( $this->root . '/extension/fromgit/.git/config', "[remote \"origin\"]\n\turl = https://user:token@github.com/acme/fromgit.git\n" );
        file_put_contents( $this->root . '/extension/fromgit/composer.json', json_encode( array( 'name' => 'acme/fromgit', 'description' => 'Cloned' ) ) );
    }

    protected function tearDown(): void
    {
        expAppStore::$settings = null;
        exec( 'rm -rf ' . escapeshellarg( $this->root ) );
    }

    public function testRows()
    {
        $library = new expAppStoreLibrary( $this->root, array( 'shield', 'fromgit' ) );
        $rows = $library->rows();
        $this->assertSame( 'shield', $rows['acme/shield']['extension'] );
        $this->assertTrue( $rows['acme/shield']['active'] );
        $this->assertTrue( $rows['acme/shield']['direct'] );
        $this->assertSame( '~1.0.9', $rows['acme/shield']['constraint'] );
        $this->assertSame( '', $rows['acme/lib']['extension'] );
        $this->assertFalse( $rows['acme/lib']['direct'] );

        // a git working copy: the tag of its commit (peeled), the address without its credentials
        $this->assertSame( 'git', $rows['acme/fromgit']['method'] );
        $this->assertSame( 'v0.9.0', $rows['acme/fromgit']['version'] );
        $this->assertSame( 'https://github.com/acme/fromgit.git', $rows['acme/fromgit']['source_url'] );
        // a plain copy: the version its ezinfo.php states
        $this->assertSame( 'files', $rows['extension:handmade']['method'] );
        $this->assertSame( '3.2.1', $rows['extension:handmade']['version'] );
        $this->assertFalse( $rows['extension:handmade']['active'] );

        // a clone the App Store installed is the package it installed, whatever its composer.json says
        $mapped = new expAppStoreLibrary( $this->root, array(), array( 'fromgit' => 'acme/fromgit-fork' ) );
        $this->assertArrayHasKey( 'acme/fromgit-fork', $mapped->rows() );
        $this->assertArrayNotHasKey( 'acme/fromgit', $mapped->rows() );

        $summary = expAppStoreLibrary::summary( $rows );
        $this->assertSame( 5, $summary['total'] );
        $this->assertSame( 3, $summary['extensions'] );
        $this->assertSame( 2, $summary['active'] );
    }

    public function testUpdates()
    {
        $library = new expAppStoreLibrary( $this->root, array() );
        $latest = array( 'acme/shield' => 'v1.0.10', 'acme/lib' => '2.1.0', 'acme/fromgit' => 'v1.0.0' );
        $result = expAppStoreUpdates::compare( $library->rows(), function ( $name ) use ( $latest )
        {
            return isset( $latest[$name] ) ? array( 'version' => $latest[$name], 'time' => 1 ) : null;
        }, array( 'acme' ) );
        $rows = $result['rows'];
        $this->assertSame( 'update', $rows['acme/shield']['state'] );
        $this->assertSame( 'v1.0.10', $rows['acme/shield']['latest'] );
        $this->assertSame( 'current', $rows['acme/lib']['state'] );
        $this->assertSame( 'update', $rows['acme/fromgit']['state'] );
        $this->assertArrayNotHasKey( 'symfony/yaml', $rows, 'a dependency of another vendor is not an app' );
        $this->assertArrayNotHasKey( 'extension:handmade', $rows );
        $this->assertSame( array( 'update' => 2, 'current' => 1, 'branch' => 0, 'unknown' => 0 ), $result['counts'] );
        $this->assertSame( 'acme/fromgit', array_keys( $rows )[0], 'updates first' );
    }
}
