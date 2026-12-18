<?php
/**
 * The language services against this installation: catalog, reference pages, lint, INI schema, include resolving.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

use PHPUnit\Framework\TestCase;

class expCodeLanguageTest extends TestCase
{
    public function testCatalog()
    {
        $c = expCodeLanguage::catalog();
        $this->assertTrue( $c['functions']['if'] );
        $this->assertFalse( $c['functions']['def'] );
        $this->assertContains( 'wash', $c['operators'] );
        $this->assertArrayHasKey( 'list', $c['fetch']['content'] );
        $this->assertContains( 'parent_node_id', array_column( $c['fetch']['content']['list'], 'name' ) );
    }

    public function testReferencePages()
    {
        $md = expCodeLanguage::doc( 'operator', 'wash' );
        if ( $md === null )
            $this->markTestSkipped( 'doc/eng-us/examples is not installed' );
        $this->assertStringContainsString( '# The wash template operator', $md );
        $this->assertStringNotContainsString( 'In a shipped template', $md );
        $this->assertNull( expCodeLanguage::doc( 'operator', '../../etc/passwd' ) );
        $this->assertNotNull( expCodeLanguage::doc( 'fetch', 'content/list' ) );
    }

    public function testLintTemplate()
    {
        $p = expCodeLanguage::lint( 'design/x/templates/a.tpl', "{if true()}\nx\n", 'syntax' );
        $this->assertNotEmpty( array_filter( $p, function ( $x ) { return $x['severity'] === 'error' && strpos( $x['message'], 'never closed' ) !== false; } ) );
        $this->assertSame( array(), array_filter( expCodeLanguage::lint( 'design/x/templates/a.tpl', "{def \$a=1}{\$a|wash}{undef \$a}\n" ), function ( $x ) { return $x['severity'] === 'error'; } ) );
    }

    public function testLintIniAgainstTheKernelDefaults()
    {
        $p = expCodeLanguage::lint( 'settings/override/site.ini.append.php', "<?php /*\n[SiteSettings]\nSiteName=x\nNoSuchSettingHere=1\n*/ ?>\n" );
        $this->assertCount( 1, $p );
        $this->assertSame( 'warning', $p[0]['severity'] );
        $this->assertSame( 4, $p[0]['line'] );
    }

    public function testLintTranslation()
    {
        $ok = "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<!DOCTYPE TS>\n<TS version=\"2.0\" language=\"ger-DE\">\n<context>\n<name>x</name>\n<message>\n<source>Hello %name</source>\n<translation>Hallo</translation>\n</message>\n</context>\n</TS>\n";
        $p = expCodeLanguage::lint( 'extension/x/translations/ger-DE/translation.ts', $ok );
        $this->assertSame( array( 'warning' ), array_column( $p, 'severity' ) );
        $bad = expCodeLanguage::lint( 'extension/x/translations/ger-DE/translation.ts', "<TS><context>" );
        $this->assertSame( 'error', $bad[0]['severity'] );
    }

    public function testStylingRulesLive()
    {
        $p = expCodeLanguage::lint( 'design/admin4/templates/x.tpl', "{* style=\"\" in a comment *}\n<div style=\"color:red\"></div>\n" );
        $this->assertSame( array( 2 ), array_column( array_filter( $p, function ( $x ) { return $x['source'] === 'admin styling rules'; } ), 'line' ) );
        $this->assertSame( array(), expCodeLanguage::stylingCheck( 'design/site/templates/x.tpl', '<div style="x"></div>' ) );
    }

    public function testIniSchemaHasDocsAndDefaults()
    {
        $s = expCodeLanguage::iniSchema( 'site.ini.append.php' );
        $this->assertArrayHasKey( 'SiteSettings', $s );
        $this->assertArrayHasKey( 'SiteName', $s['SiteSettings'] );
    }

    public function testResolveUri()
    {
        $this->assertSame( 'design/standard/templates/pagelayout.tpl', expCodeLanguage::resolveUri( 'design:pagelayout.tpl' ) === null ? null : preg_replace( '#^.*?(design/[^/]+/templates/pagelayout\.tpl)$#', 'design/standard/templates/pagelayout.tpl', expCodeLanguage::resolveUri( 'design:pagelayout.tpl' ) ) );
        $this->assertNull( expCodeLanguage::resolveUri( 'design:../../config.php' ) );
        $this->assertNull( expCodeLanguage::resolveUri( 'file:/etc/passwd' ) );
    }
}
