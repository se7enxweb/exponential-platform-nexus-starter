<?php
/**
 * The preview token, the token parser of the token panel, the upstream changes of an overridden template.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

use PHPUnit\Framework\TestCase;

class expCodePreviewAssetsTest extends TestCase
{
    public function testPreviewToken()
    {
        $key = str_repeat( 'k', 64 );
        $ua = 'Mozilla/5.0 test';
        $t = expCodePreview::token( 14, 'site', 'ger-DE', 2, 1000, $key, $ua );
        $this->assertSame( array( 'user' => 14, 'siteAccess' => 'site', 'language' => 'ger-DE', 'node' => 2, 'expires' => 1000 + expCodePreview::TTL ),
                           expCodePreview::verify( $t, 1001, $key, $ua ) );
        $this->assertNull( expCodePreview::verify( $t, 1001, $key, 'curl/8' ), 'another browser' );
        $this->assertNull( expCodePreview::verify( $t, 1000 + expCodePreview::TTL + 1, $key, $ua ), 'expired' );
        $this->assertNull( expCodePreview::verify( $t, 1001, str_repeat( 'x', 64 ), $ua ), 'another key' );
        $parts = explode( '.', $t );
        $parts[0] = '1';
        $this->assertNull( expCodePreview::verify( implode( '.', $parts ), 1001, $key, $ua ), 'another user' );
        $this->assertNull( expCodePreview::verify( 'garbage', 1001, $key, $ua ) );
    }

    public function testTokensOfAStylesheet()
    {
        $css = ":root,\nhtml {\n  --a4-ink: #1e293b;\n  --a4-surface: #fff; /* white */\n  --a4-space-1: 4px;\n}\n.x { --a4-ink: red; }\n"
             . ":where(html[data-a4-theme=\"dark\"]) {\n  --a4-ink: #e2e8f0;\n  --a4-surface: #0f172a;\n}\n";
        $t = expCodeAssets::tokens( $css );
        $this->assertSame( '#1e293b', $t['--a4-ink']['light'] );
        $this->assertSame( '#e2e8f0', $t['--a4-ink']['dark'] );
        $this->assertSame( 3, $t['--a4-ink']['lightLine'] );
        $this->assertSame( 9, $t['--a4-ink']['darkLine'] );
        $this->assertSame( '#0f172a', $t['--a4-surface']['dark'] );
        $this->assertNull( $t['--a4-space-1']['dark'] );
    }

    public function testUpstreamChangesSinceTheOverride()
    {
        $dir = sys_get_temp_dir() . '/expcode-up-' . bin2hex( random_bytes( 4 ) );
        mkdir( $dir . '/design/base/templates', 0777, true );
        mkdir( $dir . '/design/site/override/templates', 0777, true );
        $env = array( 'GIT_AUTHOR_NAME' => 't', 'GIT_AUTHOR_EMAIL' => 't@localhost', 'GIT_COMMITTER_NAME' => 't', 'GIT_COMMITTER_EMAIL' => 't@localhost' );
        expCodeGit::run( $dir, array( 'init', '-q' ) );
        file_put_contents( $dir . '/design/base/templates/full.tpl', "base 1\n" );
        expCodeGit::run( $dir, array( 'add', '.' ) );
        expCodeGit::run( $dir, array( 'commit', '-q', '-m', 'Added: base' ), $env + array( 'GIT_AUTHOR_DATE' => '2020-01-01T00:00:00Z', 'GIT_COMMITTER_DATE' => '2020-01-01T00:00:00Z' ) );
        file_put_contents( $dir . '/design/site/override/templates/full.tpl', "override\n" );
        expCodeGit::run( $dir, array( 'add', '.' ) );
        expCodeGit::run( $dir, array( 'commit', '-q', '-m', 'Added: override' ), $env + array( 'GIT_AUTHOR_DATE' => '2021-01-01T00:00:00Z', 'GIT_COMMITTER_DATE' => '2021-01-01T00:00:00Z' ) );
        file_put_contents( $dir . '/design/base/templates/full.tpl', "base 2\n" );
        expCodeGit::run( $dir, array( 'commit', '-q', '-am', 'Updated: base' ), $env + array( 'GIT_AUTHOR_DATE' => '2022-01-01T00:00:00Z', 'GIT_COMMITTER_DATE' => '2022-01-01T00:00:00Z' ) );
        $ws = new expCodeWorkspace( $dir, array() );
        $u = expCodeAssets::upstream( $ws, 'design/site/override/templates/full.tpl', 'design/base/templates/full.tpl' );
        $this->assertSame( 'git', $u['how'] );
        $this->assertStringStartsWith( '2021-01-01', $u['since'] );
        $this->assertTrue( $u['baseChanged'] );
        $this->assertSame( array( 'Updated: base' ), array_column( $u['commits'], 'subject' ) );
        $this->assertStringContainsString( '+base 2', $u['diff'] );
        // the test's own fixture folder
        $it = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $dir, FilesystemIterator::SKIP_DOTS ), RecursiveIteratorIterator::CHILD_FIRST );
        foreach ( $it as $f )
            $f->isDir() && !$f->isLink() ? rmdir( $f->getPathname() ) : unlink( $f->getPathname() );
        rmdir( $dir );
    }
}
