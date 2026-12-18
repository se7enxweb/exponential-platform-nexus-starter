<?php
/**
 * expAppStoreRun::validate(): what a run may be asked to do, before anything runs on a node.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package tests
 */

class RunSpecTest extends PHPUnit\Framework\TestCase
{
    protected function setUp(): void
    {
        expAppStore::$settings = expAppStoreTestSettings();
    }

    protected function tearDown(): void
    {
        expAppStore::$settings = null;
    }

    public function testComposerInstall()
    {
        $spec = expAppStoreRun::validate( array( 'action' => 'install', 'package' => 'acme/shield', 'version' => 'v1.0.10' ) );
        $this->assertIsArray( $spec );
        $this->assertSame( 'composer', $spec['method'] );
        $this->assertSame( 'refuse', $spec['local_changes'] );
    }

    public function testGitInstallFillsTheDirectoryAndTheKey()
    {
        $spec = expAppStoreRun::validate( array( 'action' => 'install', 'package' => 'acme/shield', 'version' => 'v1.0.10', 'method' => 'git',
                                                 'repository' => 'git@gitlab.example.com:acme/shield.git', 'local_changes' => 'stash' ) );
        $this->assertIsArray( $spec );
        $this->assertSame( 'shield', $spec['extension'] );
        $this->assertSame( 'gitlab_deploy_key', $spec['key_secret'], 'the secret of [Install] KeySecret[<host>]: its name, never its value' );
        $this->assertSame( 'stash', $spec['local_changes'] );
    }

    public function testRefused()
    {
        $this->assertIsString( expAppStoreRun::validate( array( 'action' => 'uninstall', 'package' => 'acme/shield', 'version' => '1.0.0' ) ) );
        $this->assertIsString( expAppStoreRun::validate( array( 'action' => 'install', 'package' => 'acme/shield; id', 'version' => '1.0.0' ) ) );
        $this->assertIsString( expAppStoreRun::validate( array( 'action' => 'install', 'package' => 'acme/shield', 'version' => '--prefer-source' ) ) );
        $this->assertIsString( expAppStoreRun::validate( array( 'action' => 'install', 'package' => 'acme/shield', 'version' => '1.0.0', 'method' => 'xne' ) ) );
        $this->assertIsString( expAppStoreRun::validate( array( 'action' => 'install', 'package' => 'acme/shield', 'version' => '1.0.0', 'method' => 'git',
                                                                'repository' => 'ext::sh -c id' ) ) );
        $this->assertIsString( expAppStoreRun::validate( array( 'action' => 'install', 'package' => 'acme/shield', 'version' => '1.0.0', 'method' => 'git',
                                                                'repository' => 'https://github.com/acme/shield', 'extension' => '../kernel' ) ) );
        $this->assertIsString( expAppStoreRun::validate( array( 'action' => 'install', 'package' => 'acme/shield', 'version' => '1.0.0', 'local_changes' => 'discard' ) ) );
        $this->assertTrue( expAppStoreRun::isId( expAppStoreRun::newId() ) );
        $this->assertFalse( expAppStoreRun::isId( '../../x' ) );
    }
}
