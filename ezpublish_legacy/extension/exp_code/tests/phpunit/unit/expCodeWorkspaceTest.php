<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

use PHPUnit\Framework\TestCase;

class expCodeWorkspaceTest extends TestCase
{
    private static $dir;

    public static function setUpBeforeClass(): void
    {
        self::$dir = sys_get_temp_dir() . '/expcode-ws-' . bin2hex( random_bytes( 4 ) );
        foreach ( array( 'design/admin4/templates/node', 'extension/foo/design/standard/templates', 'vendor/x', 'var/cache', 'settings', 'kernel/.git' ) as $d )
            mkdir( self::$dir . '/' . $d, 0777, true );
        file_put_contents( self::$dir . '/design/admin4/templates/node/full.tpl', '{$node.name}' );
        file_put_contents( self::$dir . '/extension/foo/design/standard/templates/line.tpl', 'x' );
        file_put_contents( self::$dir . '/settings/site.ini', '[a]' );
        file_put_contents( self::$dir . '/vendor/x/a.php', '<?php' );
    }

    public static function tearDownAfterClass(): void
    {
        $it = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( self::$dir, FilesystemIterator::SKIP_DOTS ), RecursiveIteratorIterator::CHILD_FIRST );
        foreach ( $it as $f )
            $f->isDir() ? rmdir( $f->getPathname() ) : unlink( $f->getPathname() );
        rmdir( self::$dir );
    }

    private function ws()
    {
        return new expCodeWorkspace( self::$dir, array( 'roots' => array( array( 'id' => 'design', 'label' => 'Designs', 'path' => 'design' ),
                                                                         array( 'id' => 'installation', 'label' => 'Installation', 'path' => '' ) ) ) );
    }

    public function testNormalizeKeepsInside()
    {
        $this->assertSame( 'design/a.tpl', expCodeWorkspace::normalize( './design/a.tpl' ) );
        $this->assertSame( 'design/a.tpl', expCodeWorkspace::normalize( '/design/a.tpl/' ) );
        $this->assertSame( '', expCodeWorkspace::normalize( '.' ) );
    }

    public function testNormalizeRefusesEscapes()
    {
        foreach ( array( '../etc/passwd', 'design/../../x', "a\0b", 'a\\b', 'a//b', "a\nb" ) as $path )
        {
            try
            {
                expCodeWorkspace::normalize( $path );
                $this->fail( 'accepted ' . json_encode( $path ) );
            }
            catch ( expCodeException $e )
            {
                $this->assertSame( 400, $e->status() );
            }
        }
    }

    public function testExcludedFolders()
    {
        $ws = $this->ws();
        $this->assertTrue( $ws->isExcluded( 'vendor/x/a.php' ) );
        $this->assertTrue( $ws->isExcluded( 'var/cache' ) );
        $this->assertTrue( $ws->isExcluded( 'kernel/.git/config' ) );
        $this->assertFalse( $ws->isExcluded( 'design/admin4/templates/node/full.tpl' ) );
        $this->expectException( expCodeException::class );
        $ws->absolute( 'vendor/x/a.php' );
    }

    public function testListDirLeavesOutExcluded()
    {
        $names = array_column( $this->ws()->listDir( '' ), 'name' );
        $this->assertContains( 'design', $names );
        $this->assertNotContains( 'vendor', $names );
        $this->assertNotContains( 'var', $names );
    }

    public function testRootsAddExtensionsWithDesigns()
    {
        $ids = array_column( $this->ws()->roots(), 'id' );
        $this->assertSame( array( 'design', 'installation', 'ext:foo' ), $ids );
    }

    public function testDesignScope()
    {
        $ws = $this->ws();
        $this->assertTrue( $ws->isDesignFile( 'design/admin4/templates/node/full.tpl' ) );
        $this->assertTrue( $ws->isDesignFile( 'extension/foo/design/standard/templates/line.tpl' ) );
        $this->assertFalse( $ws->isDesignFile( 'settings/site.ini' ) );
        $this->assertFalse( $ws->isDesignFile( 'extension/foo/classes/a.php' ) );
    }

    public function testFindFiles()
    {
        $this->assertSame( array( 'design/admin4/templates/node/full.tpl' ), $this->ws()->findFiles( 'full tpl' ) );
        $this->assertSame( array(), $this->ws()->findFiles( 'a.php' ) );
    }

    public function testLanguages()
    {
        $this->assertSame( 'exptpl', expCodeWorkspace::language( 'a/b.tpl' ) );
        $this->assertSame( 'ini', expCodeWorkspace::language( 'settings/site.ini.append.php' ) );
        $this->assertSame( 'ini', expCodeWorkspace::language( '.env' ) );
        $this->assertSame( 'php', expCodeWorkspace::language( 'a.php' ) );
        $this->assertSame( 'plaintext', expCodeWorkspace::language( 'README' ) );
    }

    public function testSizeClasses()
    {
        $ws = $this->ws();
        $this->assertSame( 'normal', $ws->sizeClass( 100 ) );
        $this->assertSame( 'large', $ws->sizeClass( 3 * 1024 * 1024 ) );
        $this->assertSame( 'huge', $ws->sizeClass( 30 * 1024 * 1024 ) );
    }
}
