<?php
/**
 * The admin styling rules for the extension's own files: no <style> or style="" in its templates, only --a4-* tokens
 * in its module stylesheet (no colour, radius or spacing of its own, no custom property declared), and the script
 * never names a product it must not ("VS Code").
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

use PHPUnit\Framework\TestCase;

class expCodeDesignRulesTest extends TestCase
{
    private static function ext()
    {
        return dirname( __DIR__, 3 );
    }

    public function testTemplatesCarryNoInlineCss()
    {
        foreach ( glob( self::ext() . '/design/*/templates/*/*.tpl' ) as $file )
        {
            $src = preg_replace( '/\{\*.*?\*\}/s', '', file_get_contents( $file ) );
            $this->assertSame( 0, preg_match_all( '/<style\b/i', $src ) + preg_match_all( '/(?<![\w.\-])style\s*=\s*["\'{]/i', $src ), $file );
        }
    }

    public function testModuleStylesheetUsesOnlyTokens()
    {
        $css = preg_replace( '#/\*.*?\*/#s', '', file_get_contents( self::ext() . '/design/standard/stylesheets/modules/code.css' ) );
        $css = preg_replace( '/@(media|supports|container)[^{]*\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/s', '$2', $css );
        preg_match_all( '/([^{}]+)\{([^{}]*)\}/s', $css, $rules, PREG_SET_ORDER );
        $problems = array();
        foreach ( $rules as $rule )
        {
            $selector = trim( preg_replace( '/\s+/', ' ', $rule[1] ) );
            if ( strpos( $selector, '.a4-' ) === false )
                $problems[] = "$selector names no .a4- class";
            foreach ( explode( ';', $rule[2] ) as $decl )
            {
                if ( strpos( $decl, ':' ) === false )
                    continue;
                list( $p, $v ) = array_map( 'trim', explode( ':', $decl, 2 ) );
                $plain = preg_replace( '/var\(\s*--[\w-]+\s*(,[^)]*)?\)/', 'var()', strtolower( $v ) );
                if ( strpos( $p, '--' ) === 0 )
                    $problems[] = "$selector declares $p";
                if ( preg_match( '/#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color-mix)\(/', $plain ) )
                    $problems[] = "$selector { $p: $v } colour literal";
                if ( strpos( $p, 'radius' ) !== false && !preg_match( '/^((var\(\)|0|50%|inherit)\s*)+$/', $plain ) )
                    $problems[] = "$selector { $p: $v } radius";
                if ( preg_match( '/^(margin|padding|gap|row-gap|column-gap)(-|$)/', $p )
                     && preg_match( '/\d/', preg_replace( '/var\(\)|calc\([^)]*\)|\b(0|1px|2px|-1px|-2px|auto|inherit|0 auto)\b/', '', $plain ) ) )
                    $problems[] = "$selector { $p: $v } spacing";
                if ( $p === 'font-family' && $plain !== 'inherit' && $plain !== 'var()' )
                    $problems[] = "$selector { $p: $v } font";
                if ( ( $p === 'font-size' || $p === 'font' ) && preg_match( '/\d+(\.\d+)?px/', $plain ) )
                    $problems[] = "$selector { $p: $v } pixel font size";
            }
        }
        $this->assertSame( array(), $problems );
    }

    public function testNoForeignProductNameInTheInterface()
    {
        foreach ( array_merge( glob( self::ext() . '/design/standard/javascript/exp_code/*.js' ), array( self::ext() . '/classes/expcodestrings.php' ) ) as $file )
            $this->assertDoesNotMatchRegularExpression( '/VS ?Code|Visual Studio/i', file_get_contents( $file ), $file );
    }

    public function testScriptParses()
    {
        $node = trim( (string)shell_exec( 'command -v node 2>/dev/null' ) );
        if ( $node === '' )
            $this->markTestSkipped( 'node is not installed' );
        foreach ( glob( self::ext() . '/design/standard/javascript/exp_code/*.js' ) as $file )
        {
            exec( escapeshellarg( $node ) . ' --check ' . escapeshellarg( $file ) . ' 2>&1', $out, $code );
            $this->assertSame( 0, $code, implode( "\n", $out ) );
        }
    }
}
