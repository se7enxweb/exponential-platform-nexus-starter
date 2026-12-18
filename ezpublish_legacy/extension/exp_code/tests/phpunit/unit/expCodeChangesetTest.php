<?php
/**
 * Publishing several files all or nothing, reverting a publish (a created file removed again), the journal, the
 * named changesets, search and replace.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

use PHPUnit\Framework\TestCase;

class expCodeChangesetTest extends TestCase
{
    private static $dir;

    protected function setUp(): void
    {
        self::$dir = sys_get_temp_dir() . '/expcode-cs-' . bin2hex( random_bytes( 4 ) );
        mkdir( self::$dir . '/design/x/templates', 0777, true );
        file_put_contents( self::$dir . '/design/x/templates/a.tpl', "a1\n" );
        file_put_contents( self::$dir . '/design/x/templates/b.tpl', "b1 {\$x|wash}\n" );
    }

    protected function tearDown(): void
    {
        $it = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( self::$dir, FilesystemIterator::SKIP_DOTS ), RecursiveIteratorIterator::CHILD_FIRST );
        foreach ( $it as $f )
            $f->isDir() ? rmdir( $f->getPathname() ) : unlink( $f->getPathname() );
        rmdir( self::$dir );
    }

    private function publisher()
    {
        return new expCodePublisher( new expCodeWorkspace( self::$dir, array() ), new expCodeSecrets( array(), '' ) );
    }

    private function hash( $rel )
    {
        return hash_file( 'sha256', self::$dir . '/' . $rel );
    }

    public function testAllOrNothing()
    {
        $p = $this->publisher();
        try
        {
            $p->publishMany( array(
                array( 'path' => 'design/x/templates/a.tpl', 'content' => "a2\n", 'baseHash' => $this->hash( 'design/x/templates/a.tpl' ) ),
                array( 'path' => 'design/x/templates/b.tpl', 'content' => "{if true()}\n", 'baseHash' => $this->hash( 'design/x/templates/b.tpl' ) ),
            ), array(), 'Broken' );
            $this->fail( 'published a template with an error' );
        }
        catch ( expCodeException $e )
        {
            $this->assertSame( 422, $e->status() );
        }
        $this->assertSame( "a1\n", file_get_contents( self::$dir . '/design/x/templates/a.tpl' ), 'nothing was written' );
        try
        {
            $this->publisher()->publishMany( array(
                array( 'path' => 'design/x/templates/a.tpl', 'content' => "a2\n", 'baseHash' => $this->hash( 'design/x/templates/a.tpl' ) ),
                array( 'path' => 'design/x/templates/b.tpl', 'content' => "b2\n", 'baseHash' => 'stale' ),
            ) );
            $this->fail( 'published over a changed file' );
        }
        catch ( expCodeException $e )
        {
            $this->assertSame( 409, $e->status() );
            $this->assertSame( 'design/x/templates/b.tpl', $e->payload()['path'] );
        }
        $this->assertSame( "a1\n", file_get_contents( self::$dir . '/design/x/templates/a.tpl' ) );
    }

    public function testPublishAndRevertAChangeset()
    {
        $p = $this->publisher();
        $entry = $p->publishMany( array(
            array( 'path' => 'design/x/templates/a.tpl', 'content' => "a2\n", 'baseHash' => $this->hash( 'design/x/templates/a.tpl' ) ),
            array( 'path' => 'design/x/templates/new/c.tpl', 'content' => "c1\n", 'baseHash' => '' ),
        ), array(), 'Header redesign' );
        $this->assertSame( "a2\n", file_get_contents( self::$dir . '/design/x/templates/a.tpl' ) );
        $this->assertFileExists( self::$dir . '/design/x/templates/new/c.tpl' );
        $loaded = expCodeJournal::load( $entry['id'] );
        $this->assertSame( 'Header redesign', $loaded['name'] );
        $this->assertSame( array( true, false ), array_column( $loaded['files'], 'existed' ) );
        $this->assertNotEmpty( expCodeJournal::backupsOf( 'design/x/templates/a.tpl' ) );

        // a file changed after the publish stops the revert unless forced
        file_put_contents( self::$dir . '/design/x/templates/a.tpl', "a3\n" );
        try
        {
            $this->publisher()->revert( $loaded );
            $this->fail( 'reverted over a later change' );
        }
        catch ( expCodeException $e )
        {
            $this->assertSame( 409, $e->status() );
        }
        $this->publisher()->revert( $loaded, array(), true );
        $this->assertSame( "a1\n", file_get_contents( self::$dir . '/design/x/templates/a.tpl' ) );
        $this->assertFileDoesNotExist( self::$dir . '/design/x/templates/new/c.tpl' );
        $this->assertNotEmpty( expCodeJournal::load( $entry['id'] )['reverted'] );
        $this->expectException( expCodeException::class );
        $this->publisher()->revert( expCodeJournal::load( $entry['id'] ) );
    }

    public function testChangesetAssignment()
    {
        $user = 990000 + random_int( 1, 9999 );
        expCodeJournal::assign( $user, 'design/x/templates/a.tpl', 'One' );
        expCodeJournal::assign( $user, 'design/x/templates/b.tpl', 'One' );
        $sets = expCodeJournal::assign( $user, 'design/x/templates/a.tpl', 'Two' );
        $this->assertSame( array( 'One' => array( 'design/x/templates/b.tpl' ), 'Two' => array( 'design/x/templates/a.tpl' ) ), $sets );
        $sets = expCodeJournal::assign( $user, 'design/x/templates/a.tpl', '' );
        $this->assertArrayNotHasKey( 'Two', $sets );
        expCodeJournal::saveChangesets( $user, array() );
        $this->expectException( expCodeException::class );
        expCodeJournal::assign( $user, 'design/x/templates/a.tpl', "bad\nname" );
    }

    public function testSearchAndReplace()
    {
        file_put_contents( self::$dir . '/design/x/templates/s.ini', "[A]\nPassword=wash-secret\nName=wash\n" );
        $s = new expCodeSearch( new expCodeWorkspace( self::$dir, array( 'roots' => array( array( 'id' => 'i', 'label' => 'I', 'path' => '' ) ) ) ),
                                new expCodeSecrets( array(), '' ), function () { return true; } );
        $r = $s->search( array( 'query' => 'wash', 'include' => '*.tpl' ) );
        $this->assertSame( 1, $r['total'] );
        $this->assertSame( 'design/x/templates/b.tpl', $r['files'][0]['path'] );
        $this->assertSame( 8, $r['files'][0]['matches'][0]['column'] );
        $r = $s->search( array( 'query' => 'secret', 'include' => '*.ini' ) );
        $this->assertSame( 0, $r['total'], 'a masked secret is never found' );
        $r = $s->search( array( 'query' => 'w(a)sh', 'regex' => true, 'case' => true ) );
        $this->assertSame( 2, $r['total'] );
        $this->assertSame( array( 'text' => "b1 {\$x|w-a-sh}\n", 'count' => 1 ),
                           expCodeSearch::replaceIn( "b1 {\$x|wash}\n", expCodeSearch::pattern( 'w(a)sh', true, true, false ), 'w-$1-sh', true ) );
        $this->assertSame( array( 'text' => "b1 {\$x|wosh}\n", 'count' => 1 ),
                           expCodeSearch::replaceIn( "b1 {\$x|wash}\n", expCodeSearch::pattern( 'wash', false, true, false ), 'wosh', false ) );
        $masked = "Password=" . expCodeSecrets::MASK . "\n";
        $this->assertSame( 0, expCodeSearch::replaceIn( $masked, expCodeSearch::pattern( '•+', true, true, false ), 'x', true )['count'] );
        $this->assertTrue( expCodeSearch::globMatch( 'design/**', 'design/x/templates/a.tpl' ) );
        $this->assertTrue( expCodeSearch::globMatch( '*.css, *.tpl', 'design/x/templates/a.tpl' ) );
        $this->assertFalse( expCodeSearch::globMatch( '*.css', 'design/x/templates/a.tpl' ) );
        $this->expectException( expCodeException::class );
        expCodeSearch::pattern( '(unclosed', true, true, false );
    }
}
