<?php
/**
 * Forge remotes, the code-server proxy's sessions, the installer's checksum refusal.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

use PHPUnit\Framework\TestCase;

class expCodeForgeTest extends TestCase
{
    public function testRemotes()
    {
        $this->assertSame( array( 'host' => 'github.com', 'project' => 'se7enxweb/exp_code' ), expCodeForge::parseRemote( 'https://github.com/se7enxweb/exp_code.git' ) );
        $this->assertSame( array( 'host' => 'gitlab.com', 'project' => 'group/sub/repo' ), expCodeForge::parseRemote( 'git@gitlab.com:group/sub/repo.git' ) );
        $this->assertSame( array( 'host' => 'gitea.example.com', 'project' => 'a/b' ), expCodeForge::parseRemote( 'ssh://git@gitea.example.com:2222/a/b' ) );
        $this->assertSame( array( 'host' => 'github.com', 'project' => 'o/r' ), expCodeForge::parseRemote( 'https://token@github.com/o/r' ) );
        $this->assertNull( expCodeForge::parseRemote( '/srv/repo.git' ) );
        $this->assertInstanceOf( 'expCodeForgeGitLab', expCodeForge::make( array( 'type' => 'gitlab', 'api' => 'https://x', 'host' => 'x', 'secret' => 's', 'id' => 'g' ), 'a/b', null ) );
        $this->expectException( expCodeException::class );
        expCodeForge::make( array( 'type' => 'svn', 'api' => 'https://x', 'host' => 'x', 'secret' => 's', 'id' => 'g' ), 'a/b', null );
    }

    public function testProxySessions()
    {
        $p = new expCodeProxy( '127.0.0.1:0', '127.0.0.1:1', 600, true, function () {} );
        $v = $p->newSession( array( 'user' => 14, 'login' => 'admin' ) );
        $this->assertSame( 14, expCodeProxy::session( $v )['data']['user'] );
        $this->assertNull( expCodeProxy::session( str_repeat( 'a', 64 ) ) );
        $this->assertNull( expCodeProxy::session( '../../x' ) );
    }

    public function testInstallerRefusesAWrongChecksum()
    {
        $fake = tempnam( sys_get_temp_dir(), 'expcode' );
        file_put_contents( $fake, 'not phpactor' );
        $state = expCodeInstaller::state();
        if ( $state['phpactor']['path'] )
            $this->markTestSkipped( 'phpactor is installed here' );
        try
        {
            expCodeInstaller::install( 'phpactor', $fake, true );
            $this->fail( 'installed a file with another checksum' );
        }
        catch ( RuntimeException $e )
        {
            $this->assertStringContainsString( 'checksum mismatch', $e->getMessage() );
        }
        unlink( $fake );
        $this->assertNull( expCodeInstaller::state()['phpactor']['path'] );
        $dry = expCodeInstaller::install( 'code-server', null, false );
        $this->assertStringContainsString( '771bf6038658034d7caf509fcc44af50f0b8bdac5e738177b6cf9c4181dd3382', implode( ' ', $dry ) );
    }
}
