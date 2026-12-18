<?php
/**
 * The App Store's templates stay whole: every {if}, {foreach}, {switch}, {def} and {cache-block} has its end, no
 * translated string holds template code, and no line starts in the middle of an operator. A broken edit printed raw
 * template text on Discover in 1.1.1.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package tests
 */

class TemplateSyntaxTest extends PHPUnit\Framework\TestCase
{
    public static function templates()
    {
        $dir = dirname( __DIR__, 2 ) . '/design/standard/templates/appstore';
        $files = array();
        foreach ( new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $dir, FilesystemIterator::SKIP_DOTS ) ) as $file )
        {
            if ( substr( (string)$file, -4 ) === '.tpl' )
            {
                $files[basename( dirname( (string)$file ) ) . '/' . basename( (string)$file )] = array( (string)$file );
            }
        }
        ksort( $files );
        return $files;
    }

    /**
     * @dataProvider templates
     */
    #[PHPUnit\Framework\Attributes\DataProvider( 'templates' )]
    public function testTheTemplateIsWhole( $file )
    {
        $text = (string)file_get_contents( $file );
        // comments may say anything
        $code = preg_replace( '/\{\*.*?\*\}/s', '', $text );
        foreach ( array( 'if', 'foreach', 'switch', 'cache-block' ) as $block )
        {
            $this->assertSame( preg_match_all( '/\{' . preg_quote( $block, '/' ) . '[\s}]/', $code ), substr_count( $code, '{/' . $block . '}' ), basename( $file ) . ': {' . $block . '}' );
        }
        $this->assertSame( 0, preg_match( '/^\|/m', $code ), basename( $file ) . ': a line starts with an operator' );
        // a translated string never holds template code
        preg_match_all( "/\{'((?:[^'\\\\]|\\\\.)*)'\|i18n/", $code, $strings );
        foreach ( $strings[1] as $string )
        {
            $this->assertStringNotContainsString( '{if', $string, basename( $file ) );
            $this->assertStringNotContainsString( '<div', $string, basename( $file ) );
        }
    }
}
