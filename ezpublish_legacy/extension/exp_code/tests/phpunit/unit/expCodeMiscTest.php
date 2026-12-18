<?php
/**
 * The commit message, the settings files, the drafts schema and the lint gate.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

use PHPUnit\Framework\TestCase;

class expCodeMiscTest extends TestCase
{
    public function testCommitMessage()
    {
        $p = array( 'Updated:', 'Added:' );
        $this->assertSame( 'Added: The footer', expCodeGit::message( 'Added:', ' The  footer ', 'a.tpl', $p ) );
        $this->assertSame( 'Updated: The file a.tpl, published from Exponential Code', expCodeGit::message( 'Bogus:', '', 'a.tpl', $p ) );
        $this->assertSame( 'Updated: Exponential header', expCodeGit::message( 'Updated:', 'eZ Publish header', 'a.tpl', $p ) );
    }

    public function testSettingsJsonWithComments()
    {
        $v = expCodeUserSettings::parse( "// mine\n{ \"editor.fontSize\": 15, /* x */ \"a\": \"http://b\", }\n" );
        $this->assertSame( array( 'editor.fontSize' => 15, 'a' => 'http://b' ), $v );
        $this->expectException( expCodeException::class );
        expCodeUserSettings::parse( '{ nope' );
    }

    public function testRepositoryOf()
    {
        $dir = sys_get_temp_dir() . '/expcode-git-' . bin2hex( random_bytes( 4 ) );
        mkdir( $dir . '/.git', 0777, true );
        mkdir( $dir . '/a/b', 0777, true );
        $repo = expCodeGit::repositoryOf( $dir . '/a/b/c.tpl', $dir );
        $this->assertSame( $dir, $repo['top'] );
        $this->assertSame( 'a/b/c.tpl', $repo['path'] );
        // never a repository above the installation
        $this->assertNull( expCodeGit::repositoryOf( $dir . '/a/b/c.tpl', $dir . '/a' ) );
        $this->assertNull( expCodeGit::repositoryOf( '/etc/passwd', $dir ) );
        rmdir( $dir . '/a/b' );
        rmdir( $dir . '/a' );
        rmdir( $dir . '/.git' );
        rmdir( $dir );
    }

    public function testSchemaDefinitionAndSqlOnEveryEngine()
    {
        $def = expCodeSchema::definition();
        $this->assertArrayHasKey( 'exp_code_draft', $def );
        foreach ( array( 'mysql', 'postgresql', 'sqlite', 'oracle' ) as $engine )
        {
            $sql = expCodeSchema::sql( $engine );
            // Oracle's schema handler needs ezoracle and oci8
            if ( $engine === 'oracle' && $sql === '' && !function_exists( 'oci_connect' ) )
                continue;
            $this->assertMatchesRegularExpression( '/CREATE TABLE\s+(IF NOT EXISTS\s+)?"?exp_code_draft/i', $sql, $engine );
            $this->assertStringContainsStringIgnoringCase( 'exp_code_draft_user_path', $sql, $engine );
        }
    }

    public function testPhpLint()
    {
        $this->assertTrue( expCodePublisher::phpLint( "<?php\necho 1;\n" ) );
        $bad = expCodePublisher::phpLint( "<?php\necho 1\n\$x = ;\n" );
        $this->assertIsArray( $bad );
        $this->assertGreaterThan( 0, $bad['line'] );
    }

    public function testTemplateLint()
    {
        $this->assertSame( array(), array_filter( expCodePublisher::templateLint( "{def \$a=1}{\$a}{undef \$a}\n" ), function ( $p ) { return $p['severity'] === 'error'; } ) );
        // an end tag without its start: an error, which blocks a publish
        $problems = expCodePublisher::templateLint( "x\n{/if}\n" );
        $this->assertSame( 'error', $problems[0]['severity'] );
        $this->assertSame( 2, $problems[0]['line'] );
    }
}
