<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

use PHPUnit\Framework\TestCase;

class expCodeSecretsTest extends TestCase
{
    private function secrets()
    {
        return new expCodeSecrets( array( '#^settings/override/#', '#^config\.php$#', '#^\.env(\..+)?$#' ), '' );
    }

    public function testSecretFiles()
    {
        $s = $this->secrets();
        $this->assertTrue( $s->isSecretFile( 'settings/override/site.ini.append.php' ) );
        $this->assertTrue( $s->isSecretFile( '.env.local' ) );
        $this->assertFalse( $s->isSecretFile( 'design/admin4/templates/a.tpl' ) );
    }

    public function testMasksIniEnvAndPhp()
    {
        $s = $this->secrets();
        $ini = "[DatabaseSettings]\nUser=alpha\nPassword=top-secret\nServer=localhost\n";
        $m = $s->mask( $ini, 'settings/override/site.ini.append.php' );
        $this->assertSame( 1, $m['count'] );
        $this->assertStringNotContainsString( 'top-secret', $m['text'] );
        $this->assertStringContainsString( 'Password=' . expCodeSecrets::MASK, $m['text'] );
        $this->assertStringContainsString( 'User=alpha', $m['text'] );

        $env = "APP_SECRET=\"abc\"\nexport DB_PASSWORD=xyz\nAPP_ENV=prod\n";
        $m = $s->mask( $env, '.env' );
        $this->assertSame( 2, $m['count'] );
        $this->assertStringContainsString( 'APP_SECRET="' . expCodeSecrets::MASK . '"', $m['text'] );
        $this->assertStringContainsString( 'APP_ENV=prod', $m['text'] );

        $php = "<?php\ndefine( 'EXP_API_KEY', 'k-123' );\n\$c = array( 'password' => 'p\\'w', 'user' => 'u' );\n";
        $m = $s->mask( $php, 'config.php' );
        $this->assertSame( 2, $m['count'] );
        $this->assertStringNotContainsString( 'k-123', $m['text'] );
        $this->assertStringNotContainsString( "p\\'w", $m['text'] );
        $this->assertStringContainsString( "'user' => 'u'", $m['text'] );
    }

    public function testMasksPhpConstantsVariablesAndProperties()
    {
        $s = $this->secrets();
        $php = "<?php\nclass C {\n    const DB_PASSWORD = 'c-1';\n    public const string API_KEY = \"c-2\";\n    private \$token = 'c-3';\n"
             . "    const VERSION = '6.0';\n    function f() { \$this->clientSecret = 'c-4'; \$name = 'n'; \$dbPassword = 'c-5'; }\n}\n";
        $m = $s->mask( $php, 'config.php' );
        $this->assertSame( 5, $m['count'] );
        foreach ( array( 'c-1', 'c-2', 'c-3', 'c-4', 'c-5' ) as $v )
            $this->assertStringNotContainsString( $v, $m['text'] );
        $this->assertStringContainsString( "const VERSION = '6.0'", $m['text'] );
        $this->assertStringContainsString( "\$name = 'n'", $m['text'] );
        // Phpactor's hover text of a class constant (masked by the API with a .php name)
        $hover = "### C :: DB_PASSWORD\n\n```php\n<?php public const DB_PASSWORD = \"c-1\";\n```";
        $this->assertStringNotContainsString( 'c-1', $s->mask( $hover, 'hover.php' )['text'] );
        // the values come back on publish, in order, also two on one line
        $this->assertSame( $php, $s->unmask( $m['text'], $php, 'config.php' ) );
    }

    public function testTemplatesAreNotScanned()
    {
        $this->assertSame( 0, $this->secrets()->mask( "Password=x", 'design/a.tpl' )['count'] );
    }

    public function testUnmaskPutsTheValuesBack()
    {
        $s = $this->secrets();
        $original = "Password=one\nOther=1\nPassword=two\n";
        $masked = $s->mask( $original, 'settings/override/x.ini' )['text'];
        $edited = str_replace( 'Other=1', 'Other=2', $masked );
        $this->assertSame( "Password=one\nOther=2\nPassword=two\n", $s->unmask( $edited, $original, 'settings/override/x.ini' ) );
        // a value typed over the mask is kept
        $typed = str_replace( "Password=" . expCodeSecrets::MASK . "\nOther", "Password=new\nOther", $masked );
        $this->assertSame( "Password=new\nOther=1\nPassword=one\n", $s->unmask( $typed, $original, 'settings/override/x.ini' ) );
    }

    public function testUnmaskRefusesAMaskWithoutOriginal()
    {
        $this->expectException( expCodeException::class );
        $this->secrets()->unmask( "Token=" . expCodeSecrets::MASK . "\n", "Other=1\n", 'settings/override/x.ini' );
    }

    public function testReveal()
    {
        $s = $this->secrets();
        $this->assertSame( array( 'key' => 'Password', 'value' => 'pw' ), $s->reveal( "User=u\nPassword=pw\n", 'a.ini', 2 ) );
        $this->expectException( expCodeException::class );
        $s->reveal( "User=u\n", 'a.ini', 1 );
    }
}
