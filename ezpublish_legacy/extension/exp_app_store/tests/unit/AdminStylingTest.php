<?php
/**
 * The App Store's pages follow the administration's styling rules (doc/bc/6.0/admin4-styling.md), checked on the
 * files alone:
 *
 * - no <style> block, no style="" attribute and no inline <script> body in any template (the behaviour is
 *   javascript/appstore.js, required with ezscript_require);
 * - the module stylesheet design/standard/stylesheets/modules/appstore.css is listed in design.ini
 *   [StylesheetSettings] BackendCSSFileList (the packer bundles it), every rule names an .a4-appstore- class, and
 *   colours, radii, spacing and fonts come from the --a4-* tokens only: inside an installation with the kernel's
 *   rule (tests/tests/design/AdminStylingRulesTest.php), else with the same checks here;
 * - the App Store tab is one [TopAdminMenu] Tabs[] entry, which every admin design draws.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package tests
 */

class AdminStylingTest extends PHPUnit\Framework\TestCase
{
    const MODULE_CSS = 'design/standard/stylesheets/modules/appstore.css';

    private static $ext;
    private static $root;

    public static function setUpBeforeClass(): void
    {
        self::$ext = dirname( __DIR__, 2 );
        self::$root = getenv( 'EXPONENTIAL_ROOT' ) ?: dirname( self::$ext, 2 );
    }

    private static function templates()
    {
        $files = array();
        $it = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( self::$ext . '/design', FilesystemIterator::SKIP_DOTS ) );
        foreach ( $it as $file )
        {
            if ( substr( $file->getFilename(), -4 ) === '.tpl' )
            {
                $files[] = $file->getPathname();
            }
        }
        sort( $files );
        return $files;
    }

    public function testTemplatesHaveNoInlineCssOrScript()
    {
        $templates = self::templates();
        $this->assertGreaterThan( 10, count( $templates ) );
        foreach ( $templates as $file )
        {
            $source = preg_replace( '/\{\*.*?\*\}/s', '', (string)file_get_contents( $file ) );
            $name = substr( $file, strlen( self::$ext ) + 1 );
            $this->assertSame( 0, preg_match_all( '/<style\b/i', $source ), "$name has a <style> block" );
            $this->assertSame( 0, preg_match_all( '/(?<![\w.\-])style\s*=\s*["\'{]/i', $source ), "$name has a style attribute" );
            $this->assertSame( 0, preg_match_all( '#<script\b(?![^>]*\bsrc=)[^>]*>\s*\S#i', $source ), "$name has an inline script" );
            $this->assertSame( 0, preg_match_all( '/\son[a-z]+\s*=\s*["\']/i', $source ), "$name has an inline event handler" );
        }
    }

    public function testStylesheetIsBundledAndUsesOnlyTokens()
    {
        $design = (string)file_get_contents( self::$ext . '/settings/design.ini.append.php' );
        $this->assertStringContainsString( 'BackendCSSFileList[]=modules/appstore.css', $design );
        $css = (string)file_get_contents( self::$ext . '/' . self::MODULE_CSS );
        $kernelRule = self::$root . '/tests/tests/design/AdminStylingRulesTest.php';
        if ( is_file( $kernelRule ) && !class_exists( 'AdminStylingRulesTest', false ) )
        {
            require_once $kernelRule;
        }
        $checked = 0;
        foreach ( self::declarations( $css ) as $d )
        {
            list( $selector, $property, $value ) = $d;
            $this->assertMatchesRegularExpression( '/\.a4-appstore/', $selector, "$selector names no .a4-appstore- class" );
            $problem = class_exists( 'AdminStylingRulesTest', false )
                ? AdminStylingRulesTest::moduleDeclarationProblem( $selector, $property, $value )
                : self::problem( $property, $value );
            $this->assertNull( $problem, "$selector { $property: $value }: $problem" );
            $checked++;
        }
        $this->assertGreaterThan( 100, $checked );
    }

    public function testTheTabIsOneMenuEntry()
    {
        $menu = (string)file_get_contents( self::$ext . '/settings/menu.ini.append.php' );
        $this->assertStringContainsString( "[TopAdminMenu]\nTabs[]=appstore", $menu );
        $this->assertStringContainsString( 'PolicyList[]=appstore/read', $menu );
    }

    /** The declarations of a stylesheet: array( selector, property, value ), @media opened, comments left out */
    private static function declarations( $css )
    {
        $css = preg_replace( '#/\*.*?\*/#s', '', $css );
        $css = preg_replace( '/@(media|supports|container)[^{]*\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/s', '$2', $css );
        $list = array();
        preg_match_all( '/([^{}]+)\{([^{}]*)\}/s', $css, $rules, PREG_SET_ORDER );
        foreach ( $rules as $rule )
        {
            foreach ( explode( ';', $rule[2] ) as $declaration )
            {
                if ( strpos( $declaration, ':' ) !== false )
                {
                    list( $property, $value ) = explode( ':', $declaration, 2 );
                    $list[] = array( trim( preg_replace( '/\s+/', ' ', $rule[1] ) ), strtolower( trim( $property ) ), trim( $value ) );
                }
            }
        }
        return $list;
    }

    /** The kernel's module stylesheet rule, for a checkout without the kernel */
    private static function problem( $property, $value )
    {
        $plain = preg_replace( '/var\(\s*--[\w-]+\s*\)/', 'var()', strtolower( $value ) );
        if ( strpos( $property, '--' ) === 0 )
            return 'its own custom property';
        if ( preg_match( '/#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color-mix)\(/', $plain ) )
            return 'a colour literal';
        if ( preg_match( '/(^|[\s,(])(white|black|red|green|blue|orange|gray|grey)($|[\s,)])/', $plain ) )
            return 'a named colour';
        if ( strpos( $property, 'radius' ) !== false && !preg_match( '/^((var\(\)|0|50%|inherit)\s*)+$/', $plain ) )
            return 'a radius of its own';
        if ( preg_match( '/^(margin|padding|gap|row-gap|column-gap)(-|$)/', $property )
             && preg_match( '/\d/', preg_replace( '/var\(\)|calc\([^)]*\)|\b(0|1px|2px|-1px|-2px|auto|inherit|0 auto)\b/', '', $plain ) ) )
            return 'a spacing length of its own';
        if ( $property === 'font-family' && $plain !== 'inherit' && $plain !== 'var()' )
            return 'a font of its own';
        if ( ( $property === 'font-size' || $property === 'font' ) && preg_match( '/\d+(\.\d+)?px/', $plain ) )
            return 'a pixel font size';
        return null;
    }
}
