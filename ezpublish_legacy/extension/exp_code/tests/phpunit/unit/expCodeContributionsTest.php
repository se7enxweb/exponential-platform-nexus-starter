<?php
/**
 * Contribution points, log entries, Phpactor's answers in the workbench's shapes, forge review events.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

use PHPUnit\Framework\TestCase;

class expCodeContributionsTest extends TestCase
{
    private $root;

    protected function setUp(): void
    {
        $this->root = sys_get_temp_dir() . '/expcode-contrib-' . getmypid() . '-' . mt_rand();
        mkdir( $this->root . '/extension/exp_code/design/standard/javascript/demo', 0777, true );
        mkdir( $this->root . '/extension/exp_code/settings', 0777, true );
        file_put_contents( $this->root . '/extension/exp_code/design/standard/javascript/demo/code.js', 'ExpCode.register({});' );
        file_put_contents( $this->root . '/extension/exp_code/settings/snippets.json', json_encode( array(
            array( 'language' => 'tpl', 'label' => 'def', 'body' => '{def $${1:x} = ${2}}' ),
            array( 'language' => 'tpl', 'label' => 'broken' ),
        ) ) );
    }

    protected function tearDown(): void
    {
        foreach ( array( '/extension/exp_code/design/standard/javascript/demo/code.js', '/extension/exp_code/settings/snippets.json', '/var/log/error.log' ) as $f )
            if ( is_file( $this->root . $f ) )
                unlink( $this->root . $f );
        foreach ( array( '/extension/exp_code/design/standard/javascript/demo', '/extension/exp_code/design/standard/javascript', '/extension/exp_code/design/standard',
                         '/extension/exp_code/design', '/extension/exp_code/settings', '/extension/exp_code', '/extension', '/var/log', '/var', '' ) as $d )
            if ( is_dir( $this->root . $d ) )
                rmdir( $this->root . $d );
    }

    public function testScriptsAndSnippets()
    {
        $active = eZExtension::activeExtensions();
        if ( $active && !in_array( 'exp_code', $active, true ) )
            $this->markTestSkipped( 'exp_code is not active here' );
        $c = expCodeContributions::collect( $this->root, array(
            'scripts' => array( 'extension/exp_code/design/standard/javascript/demo/code.js', 'extension/exp_code/design/standard/javascript/../../../../etc/x.js',
                                '/etc/passwd', 'extension/exp_code/settings/code.js', 'extension/exp_code/design/standard/javascript/demo/missing.js', '' ),
            'snippetFiles' => array( 'extension/exp_code/settings/snippets.json', 'extension/exp_code/../x.json' ) ), '/www' );
        $this->assertSame( array( '/www/extension/exp_code/design/standard/javascript/demo/code.js' ), $c['scripts'] );
        $this->assertCount( 1, $c['snippets'], 'a snippet without a body is left out' );
        $this->assertSame( 'def', $c['snippets'][0]['label'] );
        $this->assertSame( 'exp_code', $c['snippets'][0]['detail'] );
        $this->assertCount( 5, $c['problems'] );
    }

    public function testLogEntries()
    {
        mkdir( $this->root . '/var/log', 0777, true );
        file_put_contents( $this->root . '/var/log/error.log', implode( "\n", array(
            '[ Nov 29 2026 10:00:01 ] [127.0.0.1] eZTemplate @ design/admin4/templates/visual/templateview.tpl:12[5]:',
            'Unknown template variable \'x\'',
            '[ Nov 29 2026 10:00:02 ] [127.0.0.1] PHP Warning: Undefined variable $y in ' . $this->root . '/kernel/content/view.php on line 40',
            '[ Nov 29 2026 10:00:03 ] [127.0.0.1] PHP Warning: in /etc/passwd on line 1',
            '[ Nov 29 2026 10:00:04 ] [127.0.0.1] eZTemplate @ var/cache/template/x.tpl:3',
            '[ Nov 29 2026 10:00:05 ] [127.0.0.1] eZTemplate @ ../../etc/shadow.tpl:3',
        ) ) . "\n" );
        $e = expCodeLogs::entries( $this->root, 10, array( 'error.log' => $this->root . '/var/log/error.log' ) );
        $this->assertCount( 2, $e, 'files outside the installation, under var/ and with .. are left out' );
        $this->assertSame( 'kernel/content/view.php', $e[0]['path'], 'the newest first' );
        $this->assertSame( 40, $e[0]['line'] );
        $this->assertSame( 'design/admin4/templates/visual/templateview.tpl', $e[1]['path'] );
        $this->assertSame( 12, $e[1]['line'] );
        $this->assertSame( 'Nov 29 2026 10:00:01', $e[1]['time'] );
    }

    public function testPhpactorShapes()
    {
        $items = expCodePhpactor::shape( 'completion', array( 'isIncomplete' => true, 'items' => array(
            array( 'label' => 'hello', 'kind' => 2, 'insertText' => 'hello' ),
            array( 'label' => 'world', 'textEdit' => array( 'newText' => 'world()' ) ) ) ), '/srv/site' );
        $this->assertSame( 'hello', $items['items'][0]['insertText'] );
        $this->assertSame( 'world()', $items['items'][1]['insertText'] );
        $this->assertSame( 1, $items['items'][1]['kind'] );
        $this->assertSame( array( 'contents' => '### A' ), expCodePhpactor::shape( 'hover', array( 'contents' => array( 'kind' => 'markdown', 'value' => '### A' ) ), '/srv/site' ) );
        $this->assertSame( array( 'contents' => "a\n\nb" ), expCodePhpactor::shape( 'hover', array( 'contents' => array( 'a', array( 'value' => 'b' ) ) ), '/srv/site' ) );
        $this->assertSame( array( 'location' => array( 'path' => 'kernel/a.php', 'line' => 8 ) ),
            expCodePhpactor::shape( 'definition', array( array( 'uri' => 'file:///srv/site/kernel/a.php', 'range' => array( 'start' => array( 'line' => 7 ) ) ) ), '/srv/site' ) );
        $this->assertNull( expCodePhpactor::shape( 'definition', array( 'uri' => 'file:///usr/share/php/b.php' ), '/srv/site' )['location']['path'],
            'a definition outside the installation is not opened' );
        $this->assertSame( array( 'location' => null ), expCodePhpactor::shape( 'definition', null, '/srv/site' ) );
    }

    public function testReviewEvents()
    {
        foreach ( array( 'github', 'gitea', 'gitlab' ) as $type )
        {
            $forge = expCodeForge::make( array( 'type' => $type, 'api' => 'http://127.0.0.1:9', 'host' => 'x', 'secret' => '', 'id' => 't' ), 'a/b', null );
            try
            {
                $forge->review( 1, 'merge', '' );
                $this->fail( $type . ' took an unknown review event' );
            }
            catch ( expCodeException $e )
            {
                $this->assertSame( 'Unknown review.', $e->getMessage() );
            }
        }
    }
}
