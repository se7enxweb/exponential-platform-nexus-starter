<?php
/**
 * expRequestShield and the shipped rules, on the files alone: where the main rule file is found, the PHP build
 * loaded, the groups of log actions, the log summary and the chart geometry of the admin, and the extension's
 * default rules checked and tested with the bundled library (every example passes, enforce mode).
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_request_shield
 */

class RequestShieldTest extends PHPUnit\Framework\TestCase
{
    private static function ext()
    {
        return dirname( __DIR__, 2 );
    }

    public function testThePathsFollowTheExtension()
    {
        $this->assertSame( self::ext(), expRequestShield::extensionDir() );
        if ( !defined( 'EXP_REQUEST_SHIELD_ROOT' ) )
        {
            $this->assertSame( dirname( self::ext(), 2 ), expRequestShield::rootDir() );
            $this->assertSame( dirname( self::ext(), 2 ) . '/var/request-shield/cache', expRequestShield::cacheDir() );
        }
    }

    public function testTheMainRuleFileComesFromTheSiteOrTheExtension()
    {
        $r = expRequestShield::ruleFileSource();
        if ( defined( 'EXP_REQUEST_SHIELD_RULES' ) )
            $this->assertSame( 'constant', $r['source'] );
        elseif ( is_file( expRequestShield::siteRuleFile() ) )
            $this->assertSame( array( 'file' => expRequestShield::siteRuleFile(), 'source' => 'site' ), $r );
        else
            $this->assertSame( array( 'file' => self::ext() . '/rules/request-shield.rules', 'source' => 'extension' ), $r );
    }

    public function testTheBuildForThisPhpIsLoaded()
    {
        $dir = expRequestShield::libraryDir();
        $this->assertSame( PHP_VERSION_ID < 80000 ? self::ext() . '/lib/requestshield/php74' : self::ext() . '/lib/requestshield', $dir );
        foreach ( expRequestShield::LIBRARY_FILES as $file )
        {
            $this->assertFileExists( self::ext() . '/lib/requestshield/' . $file );
            $this->assertFileExists( self::ext() . '/lib/requestshield/php74/' . $file );
        }
        $this->assertTrue( expRequestShield::loadLibrary() );
        $v = expRequestShield::libraryVersion();
        $this->assertSame( '0.4.0', $v['version'] );
    }

    /**
     * The Velocity path (expRequestShield::protectVelocity()) runs the library's inner steps itself: they must be
     * there with the expected shape, in this build and in the PHP 7.4 build, or a worker falls back.
     */
    public function testTheLibraryHasTheStepsTheVelocityPathUses()
    {
        $this->assertTrue( expRequestShield::loadLibrary() );
        $r = new ReflectionClass( 'CjwNetwork\\RequestShield\\Shield' );
        $this->assertSame( 2, $r->getMethod( 'run' )->getNumberOfParameters() );
        $this->assertSame( 2, $r->getMethod( 'failedOpen' )->getNumberOfParameters() );
        $this->assertTrue( $r->hasProperty( 'failedDir' ) && $r->getProperty( 'failedDir' )->isStatic() );
        $this->assertTrue( $r->hasProperty( 'ruleFile' ) && $r->getProperty( 'ruleFile' )->isStatic() );
        foreach ( array( '', '/php74' ) as $build )
        {
            $code = file_get_contents( self::ext() . '/lib/requestshield' . $build . '/request-shield.php' );
            $this->assertMatchesRegularExpression( '/private static function run\\(.*\\$config, \\?callable \\$known\\)/', $code, "run() in build '$build'" );
            $this->assertMatchesRegularExpression( '/private static function failedOpen\\(\\\\Throwable \\$e, \\?Settings \\$s\\)/', $code, "failedOpen() in build '$build'" );
            $this->assertMatchesRegularExpression( '/private static [^;]*\\$failedDir = null;/', $code );
            $this->assertMatchesRegularExpression( '/private static [^;]*\\$ruleFile = null;/', $code );
        }
    }

    /**
     * The library files end in .php: Exponential Velocity turns exit() into its exit signal only in included *.php
     * files; under another suffix a refusal ends the worker (2026-11-12, an .inc build answered 502).
     */
    public function testTheLibraryFilesKeepThePhpSuffix()
    {
        foreach ( expRequestShield::LIBRARY_FILES as $file )
            $this->assertStringEndsWith( '.php', $file );
    }

    /** The default rules cover every admin siteaccess of a default installation, and keep the JSON API off. */
    public function testTheDefaultRulesCoverTheAdminSiteaccessesAndKeepTheApiOff()
    {
        $rules = file_get_contents( self::ext() . '/rules/request-shield.rules' );
        foreach ( array( 'adminui', 'editor', 'admin4l' ) as $siteaccess )
            $this->assertMatchesRegularExpression( '/^match regex .*\\b' . $siteaccess . '\\b/m', $rules );
        $this->assertMatchesRegularExpression( '/^set\\s+api\\s+off\\b/m', $rules );
        $this->assertLessThan( strpos( $rules, 'set         mode' ), strpos( $rules, 'include     exponential-admin-uri.rules' ), 'the Exponential rules come before the settings' );
    }

    public function testTheVersionIsTheSameEverywhere()
    {
        $ext = self::ext();
        $this->assertStringContainsString( "'Version' => \"" . expRequestShield::VERSION . '"', file_get_contents( $ext . '/ezinfo.php' ) );
        $this->assertStringContainsString( '<version>' . expRequestShield::VERSION . '</version>', file_get_contents( $ext . '/extension.xml' ) );
        $this->assertStringContainsString( '## ' . expRequestShield::VERSION, file_get_contents( $ext . '/doc/CHANGELOG.md' ) );
    }

    public function testLogActionsAreGrouped()
    {
        $this->assertSame( 'refused', expRequestShield::group( 'reject' ) );
        $this->assertSame( 'refused', expRequestShield::group( 'ban' ) );
        $this->assertSame( 'refused', expRequestShield::group( 'slow' ) );
        $this->assertSame( 'checked', expRequestShield::group( 'challenge' ) );
        $this->assertSame( 'watched', expRequestShield::group( 'monitor-reject' ) );
        $this->assertSame( 'watched', expRequestShield::group( 'monitor-challenge' ) );
        $this->assertSame( 'other', expRequestShield::group( 'allow' ) );
    }

    public function testTheLogIsSummedUpPerHour()
    {
        $dir = __DIR__ . '/../.tmp-' . getmypid();      // inside the checkout, never the system's temp dir
        @mkdir( $dir );
        $log = $dir . '/shield.log';
        $now = gmmktime( 12, 30, 0, 11, 12, 2026 );
        $line = function ( $t, $action, $status, $rule, $url ) {
            return gmdate( 'Y-m-d\TH:i:sP', $t ) . " 198.51.100.0/24 $action $status \"reason\" rule=$rule \"GET $url\" \"Agent\"\n";
        };
        file_put_contents( $log,
            $line( $now - 30 * 3600, 'reject', 404, 'EXP-SYSVIEW', 'https://www.example.org/old' ) .   // before the period
            $line( $now - 3 * 3600, 'reject', 404, 'EXP-SYSVIEW', 'https://www.example.org/content/view/full/2' ) .
            $line( $now - 2 * 3600, 'challenge', 429, 'EXP-LOGIN', 'https://www.example.org/user/login' ) .
            $line( $now - 600, 'monitor-reject', 404, 'EXP-INI', 'https://www.example.org/site.ini' ) .
            $line( $now - 60, 'reject', 404, 'EXP-SYSVIEW', 'https://www.example.org/content/view/full/3' ) .
            "not a log line\n" );
        try
        {
            $a = expRequestShield::activity( $log, 24, 2, $now );
        }
        finally
        {
            @unlink( $log );
            @rmdir( $dir );
        }
        $this->assertTrue( $a['readable'] );
        $this->assertSame( 4, $a['lines'] );
        $this->assertSame( array( 'refused' => 2, 'checked' => 1, 'watched' => 1, 'other' => 0 ), $a['groups'] );
        $this->assertSame( 'EXP-SYSVIEW', $a['rules'][0]['rule'] );
        $this->assertSame( 2, $a['rules'][0]['count'] );
        $this->assertCount( 2, $a['recent'] );
        $this->assertSame( 'https://www.example.org/content/view/full/3', $a['recent'][0]['url'] );   // newest first
        $this->assertSame( 'refused', $a['recent'][0]['group'] );
        $this->assertCount( 25, $a['buckets'] );
        $this->assertSame( 2, $a['max'] );
        $this->assertSame( 4, array_sum( array_column( $a['buckets'], 'total' ) ) );
    }

    public function testBrowserChecksAreCountedAsSentAndPassed()
    {
        $dir = __DIR__ . '/../.tmp-checks-' . getmypid();
        @mkdir( $dir );
        $log = $dir . '/shield.log';
        $now = gmmktime( 12, 30, 0, 11, 12, 2026 );
        $line = function ( $t, $action, $status, $reason ) {
            return gmdate( 'Y-m-d\TH:i:sP', $t ) . " 198.51.100.0/24 $action $status \"$reason\" \"GET https://www.example.org/\" \"Agent\"\n";
        };
        file_put_contents( $log,
            $line( $now - 30 * 3600, 'challenge', 429, 'challenge' ) .                   // before the period
            $line( $now - 600, 'challenge', 429, 'challenge' ) .
            $line( $now - 500, 'challenge', 429, 'challenge' ) .
            $line( $now - 400, 'challenge', 429, 'challenge' ) .
            $line( $now - 300, 'allow-uncached', 200, 'challenge solved' ) .
            $line( $now - 200, 'allow-uncached', 200, 'not cacheable' ) .                 // not a passed check
            $line( $now - 100, 'allow', 200, 'challenge solved' ) );                      // only allow-uncached sets the pass
        try
        {
            $a = expRequestShield::activity( $log, 24, 0, $now );
        }
        finally
        {
            @unlink( $log );
            @rmdir( $dir );
        }
        $this->assertSame( array( 'sent' => 3, 'passed' => 1 ), $a['checks'] );
    }

    public function testTheChartStacksTheGroupsInsideTheViewBox()
    {
        $buckets = array(
            array( 'time' => 0, 'refused' => 2, 'checked' => 1, 'watched' => 1, 'other' => 0, 'total' => 4 ),
            array( 'time' => 3600, 'refused' => 0, 'checked' => 0, 'watched' => 0, 'other' => 0, 'total' => 0 ),
        );
        $c = expRequestShieldAdmin::chart( array( 'buckets' => $buckets, 'max' => 4 ) );
        $this->assertCount( 2, $c['bars'] );
        $this->assertCount( 3, $c['bars'][0]['rects'] );
        $this->assertCount( 0, $c['bars'][1]['rects'] );
        $this->assertSame( 'refused', $c['bars'][0]['rects'][0]['group'] );
        $top = $c['bars'][0]['rects'][2];
        $this->assertEqualsWithDelta( 0.0, $top['y'], 0.01 );   // the busiest hour fills the height
        foreach ( $c['bars'][0]['rects'] as $r )
        {
            $this->assertGreaterThanOrEqual( 0, $r['x'] );
            $this->assertLessThanOrEqual( $c['width'], $r['x'] + $r['width'] );
            $this->assertLessThanOrEqual( $c['height'] + 0.02, $r['y'] + $r['height'] );   // rounded to two decimals
        }
    }

    public function testTheShippedRulesEnforceAndEveryExamplePasses()
    {
        $rules = self::ext() . '/rules/request-shield.rules';
        $this->assertMatchesRegularExpression( '/^set\s+mode\s+enforce\b/m', file_get_contents( $rules ) );
        $php = escapeshellarg( PHP_BINARY );
        $cli = escapeshellarg( self::ext() . '/bin/request-shield' );
        exec( "$php $cli check " . escapeshellarg( $rules ) . ' 2>&1', $check );
        $this->assertNotEmpty( preg_grep( '/^ok: /', $check ), implode( "\n", $check ) );
        exec( "$php $cli test " . escapeshellarg( $rules ) . ' 2>&1', $test, $code );
        $this->assertSame( 0, $code, implode( "\n", $test ) );
        $this->assertMatchesRegularExpression( '/^\d+ examples: \d+ pass\.$/', end( $test ) );
    }
    /**
     * An admin on a host of its own, built as doc/configuration.md says: exponential.rules instead of the admin-by-path
     * files (exponential-admin-uri.rules and site-admin-paths.rules), the admin host's block last. Every example
     * of every file passes there too. Up to 0.0.1.16 the main file named EXP-ADMIN-SPA and EXP-ADMIN-API itself, so
     * "check" refused such a file ("no rule has that ID") and "test" failed two examples.
     */
    public function testTheShippedRulesPassForAnAdminOnAHostOfItsOwn()
    {
        $dir = sys_get_temp_dir() . '/rs-admin-host-' . getmypid();
        @mkdir( $dir, 0755, true );
        $src = self::ext() . '/rules';
        copy( "$src/exponential.rules", "$dir/exponential.rules" );
        copy( "$src/exponential-crawl-pace.rules", "$dir/exponential-crawl-pace.rules" );
        $host = preg_replace( '/^include\s+exponential\.rules.*\n/m', '',
            str_replace( 'site admin.example.org {', 'site edit.example.org {', file_get_contents( "$src/exponential-admin-host.rules" ) ) );
        file_put_contents( "$dir/exponential-admin-host.rules", $host );
        $main = file_get_contents( "$src/request-shield.rules" );
        $main = preg_replace( '/^include\s+exponential-admin-uri\.rules.*$/m', 'include     exponential.rules', $main, -1, $uri );
        $main = preg_replace( '/^include\s+site-admin-paths\.rules.*\n/m', '', $main, -1, $paths );
        $this->assertSame( array( 1, 1 ), array( $uri, $paths ), 'the main file includes both admin-by-path files once' );
        $main = preg_replace( '/^set(\s+)(store-dir|log)\s.*$/m', 'set$1$2 ' . $dir . '/var/$2', $main );
        file_put_contents( "$dir/request-shield.rules", $main . "\ninclude     exponential-admin-host.rules\n" );
        $php = escapeshellarg( PHP_BINARY );
        $cli = escapeshellarg( self::ext() . '/bin/request-shield' );
        exec( "$php $cli check " . escapeshellarg( "$dir/request-shield.rules" ) . ' 2>&1', $check );
        exec( "$php $cli test " . escapeshellarg( "$dir/request-shield.rules" ) . ' 2>&1', $test, $code );
        $all = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $dir, FilesystemIterator::SKIP_DOTS ), RecursiveIteratorIterator::CHILD_FIRST );
        foreach ( $all as $f )
            $f->isDir() ? rmdir( $f->getPathname() ) : unlink( $f->getPathname() );
        rmdir( $dir );
        $this->assertNotEmpty( preg_grep( '/^ok: /', $check ), implode( "\n", $check ) );
        $this->assertSame( 0, $code, implode( "\n", $test ) );
        $this->assertMatchesRegularExpression( '/^\d+ examples: \d+ pass\.$/', end( $test ) );
    }

    /**
     * An Exponential Basic 2.4.x site, built as doc/configuration.md says: the admin on a host of its own, and
     * exponential-basic.rules after the settings, before the admin host's file. Every example passes, Basic's
     * own included (its forms answered, the sign-in checked, the root and stray paths still 405). The default main
     * file leaves it out: a 4.x-6.x site keeps answering 405 to those paths.
     */
    public function testTheBasicRulesPassForAnExponentialBasicSite()
    {
        $src = self::ext() . '/rules';
        $default = file_get_contents( "$src/request-shield.rules" );
        $this->assertDoesNotMatchRegularExpression( '/^include\s+exponential-basic\.rules/m', $default, 'only a Basic site includes it' );
        $dir = sys_get_temp_dir() . '/rs-basic-' . getmypid();
        @mkdir( $dir, 0755, true );
        copy( "$src/exponential.rules", "$dir/exponential.rules" );
        copy( "$src/exponential-basic.rules", "$dir/exponential-basic.rules" );
        copy( "$src/exponential-crawl-pace.rules", "$dir/exponential-crawl-pace.rules" );
        $host = preg_replace( '/^include\s+exponential\.rules.*\n/m', '',
            str_replace( 'site admin.example.org {', 'site edit.example.org {', file_get_contents( "$src/exponential-admin-host.rules" ) ) );
        file_put_contents( "$dir/exponential-admin-host.rules", $host );
        $main = preg_replace( '/^include\s+exponential-admin-uri\.rules.*$/m', 'include     exponential.rules', $default );
        $main = preg_replace( '/^include\s+site-admin-paths\.rules.*\n/m', '', $main );
        $main = preg_replace( '/^set(\s+)(store-dir|log)\s.*$/m', 'set$1$2 ' . $dir . '/var/$2', $main );
        file_put_contents( "$dir/request-shield.rules",
            $main . "\ninclude     exponential-basic.rules\ninclude     exponential-admin-host.rules\n" );
        $php = escapeshellarg( PHP_BINARY );
        $cli = escapeshellarg( self::ext() . '/bin/request-shield' );
        exec( "$php $cli check " . escapeshellarg( "$dir/request-shield.rules" ) . ' 2>&1', $check );
        exec( "$php $cli test " . escapeshellarg( "$dir/request-shield.rules" ) . ' 2>&1', $test, $code );
        $all = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $dir, FilesystemIterator::SKIP_DOTS ), RecursiveIteratorIterator::CHILD_FIRST );
        foreach ( $all as $f )
            $f->isDir() ? rmdir( $f->getPathname() ) : unlink( $f->getPathname() );
        rmdir( $dir );
        $this->assertNotEmpty( preg_grep( '/^ok: .*\bBASIC 20/', $check ), implode( "\n", $check ) );
        $this->assertSame( 0, $code, implode( "\n", $test ) );
        $this->assertNotEmpty( preg_grep( '/^BASIC-POST\s/', $test ), 'the Basic examples ran' );
        $this->assertMatchesRegularExpression( '/^\d+ examples: \d+ pass\.$/', end( $test ) );
    }

    /** Every rule file the default main file includes is copied next to the site's own main file (an include may not
     * leave its directory): site-admin-paths.rules came in 0.0.1.17. */
    public function testEveryIncludedRuleFileIsCopiedWithTheSitesOwnMainFile()
    {
        preg_match_all( '/^include\s+([^@\s]\S*)/m', file_get_contents( self::ext() . '/rules/request-shield.rules' ), $m );
        $this->assertNotEmpty( $m[1] );
        foreach ( $m[1] as $name )
        {
            $this->assertContains( $name, expRequestShield::INCLUDED_RULES );
            $this->assertFileExists( self::ext() . '/rules/' . $name );
        }
        foreach ( expRequestShield::INCLUDED_RULES as $name )
            $this->assertFileExists( self::ext() . '/rules/' . $name );
    }

    public function testTheInstallationsOwnRequestsPassWithAValidSignature()
    {
        $now = 1763100000;
        $line = expRequestShield::selfHeader( 'https://doc.example.org/exphelp/viewer/help/start.md?x=1', 'GET', $now );
        $this->assertNotNull( $line, 'the key is made on first use' );
        $this->assertMatchesRegularExpression( '/^X-Exp-Self: ' . $now . '\.[0-9a-f]{64}$/', $line );
        $server = array( 'HTTP_X_EXP_SELF' => substr( $line, strlen( 'X-Exp-Self: ' ) ), 'HTTP_HOST' => 'doc.example.org',
                         'REQUEST_URI' => '/exphelp/viewer/help/start.md?x=1', 'REQUEST_METHOD' => 'GET' );
        $this->assertTrue( expRequestShield::isOwnRequest( $server, $now + 5 ) );
        $this->assertTrue( expRequestShield::isOwnRequest( array( 'HTTP_HOST' => 'doc.example.org:443' ) + $server, $now ), 'a port in Host is left out' );

        // anything else is a visitor like any other
        $this->assertFalse( expRequestShield::isOwnRequest( array( 'REQUEST_URI' => '/admin/setup/info' ) + $server, $now ), 'another address' );
        $this->assertFalse( expRequestShield::isOwnRequest( array( 'REQUEST_METHOD' => 'POST' ) + $server, $now ), 'another method' );
        $this->assertFalse( expRequestShield::isOwnRequest( array( 'HTTP_HOST' => 'evil.example' ) + $server, $now ), 'another host' );
        $this->assertFalse( expRequestShield::isOwnRequest( $server, $now + expRequestShield::SELF_TTL + 1 ), 'too old' );
        $this->assertFalse( expRequestShield::isOwnRequest( array( 'HTTP_X_EXP_SELF' => $now . '.' . str_repeat( 'a', 64 ) ) + $server, $now ), 'a made-up signature' );
        $this->assertFalse( expRequestShield::isOwnRequest( array( 'HTTP_X_EXP_SELF' => ( $now + 1 ) . substr( $server['HTTP_X_EXP_SELF'], strlen( (string)$now ) ) ) + $server, $now ), 'another time' );
        unset( $server['HTTP_X_EXP_SELF'] );
        $this->assertFalse( expRequestShield::isOwnRequest( $server, $now ), 'no header' );
        $this->assertNull( expRequestShield::selfHeader( '/no/host' ), 'an address without a host is not signed' );
    }

    public function testEachRequestOfAMultiSiteVelocityInstanceUsesItsOwnInstallation()
    {
        $tmp = sys_get_temp_dir() . '/rs-multisite-' . getmypid();
        @mkdir( $tmp . '/share/extension/exp_request_shield', 0755, true );
        @mkdir( $tmp . '/plain', 0755, true );
        $this->assertSame( $tmp . '/share', expRequestShield::requestRootFor( '/first/site', array( 'DOCUMENT_ROOT' => $tmp . '/share/' ) ),
            'the document root, where an installation with the extension lives' );
        $this->assertSame( '/first/site', expRequestShield::requestRootFor( '/first/site/', array( 'DOCUMENT_ROOT' => $tmp . '/plain' ) ),
            'a document root without the extension: the running copy\'s own installation' );
        $this->assertSame( '/first/site', expRequestShield::requestRootFor( '/first/site', array() ), 'no document root' );
        if ( !defined( 'EXP_REQUEST_SHIELD_ROOT' ) )
        {
            expRequestShield::forRequestRoot( $tmp . '/share/' );
            $this->assertSame( $tmp . '/share', expRequestShield::rootDir() );
            $this->assertSame( $tmp . '/share/settings/request-shield/request-shield.rules', expRequestShield::siteRuleFile() );
            $this->assertSame( $tmp . '/share/var/request-shield/cache', expRequestShield::cacheDir() );
            expRequestShield::forRequestRoot( null );
            $this->assertSame( dirname( self::ext(), 2 ), expRequestShield::rootDir(), 'null: this copy\'s own installation again' );
        }
    }

    public function testARequestIsToldApartFromTheNextAndTheWarmUpIsNoRequest()
    {
        $a = array( 'REQUEST_TIME_FLOAT' => '1764676800.1234', 'REMOTE_ADDR' => '198.51.100.7', 'REMOTE_PORT' => '50000',
                    'REQUEST_METHOD' => 'GET', 'HTTP_HOST' => 'share.example.org', 'REQUEST_URI' => '/forums' );
        $b = array_merge( $a, array( 'REQUEST_TIME_FLOAT' => '1764676800.2345' ) );
        $this->assertNotNull( expRequestShield::requestKey( $a ) );
        $this->assertSame( expRequestShield::requestKey( $a ), expRequestShield::requestKey( $a ) );
        $this->assertNotSame( expRequestShield::requestKey( $a ), expRequestShield::requestKey( $b ), 'the next request on the same connection' );
        $this->assertNull( expRequestShield::requestKey( array( 'REQUEST_METHOD' => 'GET', 'HTTP_HOST' => 'localhost' ) ),
            'the warm-up sets a method and a host, but no URI and no address' );
    }

    /**
     * A request the browser makes ahead of a click (speculation rules: Sec-Purpose: prefetch) is told apart, only
     * for GET and HEAD.
     */
    public function testARequestMadeAheadOfAClickIsToldApart()
    {
        $this->assertTrue( expRequestShield::loadLibrary() );
        $request = function ( array $headers, $method = 'GET' )
        {
            return \CjwNetwork\RequestShield\Request::fromServer( $headers + array( 'REQUEST_METHOD' => $method, 'REMOTE_ADDR' => '198.51.100.7',
                'HTTP_HOST' => 'www.example.org', 'REQUEST_URI' => '/news' ) );
        };
        $shield = '\\CjwNetwork\\RequestShield\\Shield';
        foreach ( array( 'prefetch', 'prefetch;prerender', 'Prefetch' ) as $value )
            $this->assertTrue( $shield::isSpeculative( $request( array( 'HTTP_SEC_PURPOSE' => $value ) ) ), $value );
        $this->assertTrue( $shield::isSpeculative( $request( array( 'HTTP_PURPOSE' => 'prefetch' ) ) ) );
        $this->assertTrue( $shield::isSpeculative( $request( array( 'HTTP_X_MOZ' => 'prefetch' ) ) ) );
        $this->assertTrue( $shield::isSpeculative( $request( array( 'HTTP_SEC_PURPOSE' => 'prefetch' ), 'HEAD' ) ) );
        $this->assertFalse( $shield::isSpeculative( $request( array() ) ) );
        $this->assertFalse( $shield::isSpeculative( $request( array( 'HTTP_SEC_PURPOSE' => 'prefetcher' ) ) ) );
        $this->assertFalse( $shield::isSpeculative( $request( array( 'HTTP_SEC_PURPOSE' => 'prefetch' ), 'POST' ) ), 'never a form' );
    }

    /**
     * Both builds decline such a request instead of the browser check or a 429 (a short 503, after the budgets and
     * the ban signals, never in monitor mode), and the statistics do not count it as a page view.
     */
    public function testBothBuildsDeclineRequestsMadeAheadOfAClickAndDoNotCountThem()
    {
        foreach ( array( '', '/php74' ) as $build )
        {
            $code = file_get_contents( self::ext() . '/lib/requestshield' . $build . '/request-shield.php' );
            $at = strpos( $code, "&& self::isSpeculative(\$request)) {" );
            $this->assertNotFalse( $at, "the decline in build '$build'" );
            $this->assertLessThan( $at, strpos( $code, '$shield->signals($decision, $request, $now);' ), 'after the ban signals' );
            $branch = substr( $code, $at, 900 );
            $this->assertStringContainsString( 'http_response_code(503);', $branch );
            $this->assertStringContainsString( 'exit;', $branch );
            $this->assertStringContainsString( "\$s->mode !== 'monitor' && (\$decision->action === Decision::CHALLENGE || \$decision->action === Decision::THROTTLE)",
                substr( $code, $at - 200, 400 ), 'only a check or a pause, never a refusal, never in monitor mode' );
            $stats = file_get_contents( self::ext() . '/lib/requestshield' . $build . '/request-shield-stats.php' );
            $this->assertStringContainsString( '&& !Shield::isSpeculative($request)) {', $stats, "page views in build '$build'" );
        }
    }

    /**
     * SCAN-CGI refuses /cgi-bin/ and every name below /.well-known/ except the standard ones the kernel and common
     * clients use: certificates (acme-challenge), security.txt, change-password, OAuth and OpenID discovery (RFC 8414
     * oauth-authorization-server, which Exponential 6.0.15 serves from rest.ini [WellKnownSettings], RFC 9728
     * oauth-protected-resource, openid-configuration) and the app links of iOS and Android. Both builds carry the same
     * pattern in the PHP copy and in the built-in rules, and a site opens a further name with one rule of its own. Up to
     * 0.0.1.21 /.well-known/oauth-authorization-server was refused with a 404.
     */
    public function testScanCgiLetsTheStandardWellKnownNamesThroughAndAnyOtherNameStaysRefused()
    {
        $pattern = '\\.well-known/(?!(?:acme-challenge|security\\.txt|change-password|oauth-authorization-server|oauth-protected-resource|openid-configuration|apple-app-site-association|assetlinks\\.json)(?:/|$))';
        foreach ( array( '', '/php74' ) as $build )
        {
            $code = file_get_contents( self::ext() . '/lib/requestshield' . $build . '/request-shield.php' );
            $this->assertSame( 2, substr_count( $code, $pattern ), "scannerPaths() and the built-in rules of build '$build'" );
        }
        $dir = sys_get_temp_dir() . '/rs-well-known-' . getmypid();
        @mkdir( $dir, 0755, true );
        file_put_contents( "$dir/request-shield.rules", "ids T\nversion 1\nset         mode enforce\n"
            . "set         store-dir $dir/var/store\nset         log $dir/var/log\n"
            . "[T-WELL-KNOWN] unblock [SCAN-CGI] at /.well-known/nodeinfo   # a name this site serves itself\n"
            . "expect GET /.well-known/nodeinfo                          answered\n"
            . "expect GET /.well-known/oauth-authorization-server        answered\n"
            . "expect GET /.well-known/oauth-authorization-server/tenant answered\n"
            . "expect GET /.well-known/oauth-protected-resource          answered\n"
            . "expect GET /.well-known/openid-configuration              answered\n"
            . "expect GET /.well-known/apple-app-site-association        answered\n"
            . "expect GET /.well-known/assetlinks.json                   answered\n"
            . "expect GET /.well-known/security.txt                      answered\n"
            . "expect GET /.well-known/change-password                   answered\n"
            . "expect GET /.well-known/acme-challenge/token              answered\n"
            . "expect GET /.well-known/webfinger                         404 by SCAN-CGI\n"
            . "expect GET /.well-known/openid-configuration.php          404 by SCAN-CGI\n"
            . "expect GET /.well-known/oauth-authorization-servers       404 by SCAN-CGI\n"
            . "expect GET /cgi-bin/test.cgi                              404 by SCAN-CGI\n"
            . "expect GET /cgi-bin/status                                404 by SCAN-CGI\n" );
        $php = escapeshellarg( PHP_BINARY );
        $cli = escapeshellarg( self::ext() . '/bin/request-shield' );
        exec( "$php $cli test " . escapeshellarg( "$dir/request-shield.rules" ) . ' 2>&1', $test, $code );
        $all = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $dir, FilesystemIterator::SKIP_DOTS ), RecursiveIteratorIterator::CHILD_FIRST );
        foreach ( $all as $f )
            $f->isDir() ? rmdir( $f->getPathname() ) : unlink( $f->getPathname() );
        rmdir( $dir );
        $this->assertSame( 0, $code, implode( "\n", $test ) );
        $this->assertMatchesRegularExpression( '/^\d+ examples: \d+ pass\.$/', end( $test ) );
        $this->assertNotEmpty( preg_grep( '#T-WELL-KNOWN\s+\S+ GET /\.well-known/nodeinfo\s+answered#u', $test ), implode( "\n", $test ) );
    }
}
