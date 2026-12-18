<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

use PHPUnit\Framework\TestCase;

class expCodeTplAnalyzerTest extends TestCase
{
    private function errors( $text )
    {
        $a = new expCodeTplAnalyzer( null, null );
        return array_values( array_filter( $a->analyze( $text )['problems'], function ( $p ) { return $p['severity'] === 'error'; } ) );
    }

    public function testBalancedTemplateHasNoErrors()
    {
        $tpl = "{def \$a=1}\n{if \$a}\n  {foreach \$list as \$k => \$v}{\$v|wash}{delimiter}, {/delimiter}{/foreach}\n{elseif \$b}\n{else}\n{/if}\n"
             . "{* {if} inside a comment *}\n{literal}{if}{/literal}\n<style>a { color: red }</style>\n{switch match=\$a}{case match=1}x{/case}{case}y{/case}{/switch}\n";
        $this->assertSame( array(), $this->errors( $tpl ) );
    }

    public function testUnclosedBlock()
    {
        $e = $this->errors( "x\n{if true()}\ny\n" );
        $this->assertCount( 1, $e );
        $this->assertSame( 2, $e[0]['line'] );
        $this->assertStringContainsString( 'never closed', $e[0]['message'] );
    }

    public function testMismatchedAndStrayEndTags()
    {
        $e = $this->errors( "{foreach \$a as \$b}\n{if \$b}\n{/foreach}\n{/if}\n" );
        $this->assertSame( array( 2, 4 ), array_column( $e, 'line' ) );
        $this->assertStringContainsString( 'not closed before {/foreach}', $e[0]['message'] );
        $this->assertStringContainsString( 'without a start tag', $e[1]['message'] );
    }

    public function testIntermediateOutsideItsBlock()
    {
        $e = $this->errors( "{foreach \$a as \$b}{else}{/foreach}\n" );
        $this->assertCount( 1, $e );
        $this->assertStringContainsString( '{else} belongs inside', $e[0]['message'] );
    }

    public function testUnknownFunctionIsAWarning()
    {
        $a = new expCodeTplAnalyzer( array( 'if' ), array( 'if', 'def', 'include' ) );
        $p = $a->analyze( "{nosuch a=1}{def \$x=1}" )['problems'];
        $this->assertCount( 1, $p );
        $this->assertSame( 'warning', $p[0]['severity'] );
    }

    public function testOutlineVariablesIncludes()
    {
        $a = new expCodeTplAnalyzer();
        $r = $a->analyze( "{def \$title=1 \$x=2}\n{foreach \$list as \$item}\n{include uri='design:parts/a.tpl'}\n{/foreach}\n" );
        $this->assertSame( array( 'title', 'x', 'item' ), array_keys( $r['variables'] ) );
        $this->assertSame( 'design:parts/a.tpl', $r['includes'][0]['uri'] );
        $this->assertSame( 3, $r['includes'][0]['line'] );
        $foreach = array_values( array_filter( $r['symbols'], function ( $s ) { return $s['name'] === 'foreach'; } ) )[0];
        $this->assertSame( 2, $foreach['line'] );
        $this->assertSame( 4, $foreach['endLine'] );
    }

    public function testReindent()
    {
        $a = new expCodeTplAnalyzer();
        $in = "{if \$a}\n{foreach \$l as \$i}\n<p>{\$i}</p>\n{/foreach}\n{else}\n{def \$x=1}\n{/if}\n";
        $want = "{if \$a}\n    {foreach \$l as \$i}\n<p>{\$i}</p>\n    {/foreach}\n{else}\n    {def \$x=1}\n{/if}\n";
        $this->assertSame( $want, $a->reindent( $in ) );
    }
}
