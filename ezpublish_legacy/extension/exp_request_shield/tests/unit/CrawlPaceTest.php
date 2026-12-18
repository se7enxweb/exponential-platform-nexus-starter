<?php
/**
 * The extension's own words (lib/exp/request-shield-pace.php): agent-limit holds one crawler to a pace over all its
 * addresses (or per address), browser-ceiling refuses a Chrome newer than the stored stable major and decides nothing
 * without a fresh one, and "browsers update" keeps that major from the version history without ever believing a
 * broken answer. Run through the bundled library's own command line, as a site's rules are.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_request_shield
 */

class CrawlPaceTest extends PHPUnit\Framework\TestCase
{
    private $dir;

    protected function setUp(): void
    {
        $this->assertTrue( expRequestShield::loadLibrary() );
        $this->dir = sys_get_temp_dir() . '/rs-pace-' . getmypid() . '-' . mt_rand();
        mkdir( $this->dir . '/var/store', 0700, true );
    }

    protected function tearDown(): void
    {
        $all = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $this->dir, FilesystemIterator::SKIP_DOTS ), RecursiveIteratorIterator::CHILD_FIRST );
        foreach ( $all as $f )
            $f->isDir() ? rmdir( $f->getPathname() ) : unlink( $f->getPathname() );
        rmdir( $this->dir );
    }

    private static function ext()
    {
        return dirname( __DIR__, 2 );
    }

    /** A main rule file of its own in the temp dir: the given lines after mode, store and log. */
    private function rules( $lines, $name = 'request-shield' )
    {
        $file = $this->dir . '/' . $name . '.rules';
        file_put_contents( $file, "ids T\nset mode enforce\nset store-dir {$this->dir}/var/store\nset log {$this->dir}/var/shield.log\n" . $lines . "\n" );
        return $file;
    }

    private function cli( $args )
    {
        exec( escapeshellarg( PHP_BINARY ) . ' ' . escapeshellarg( self::ext() . '/bin/request-shield' ) . ' ' . $args . ' 2>&1', $out, $code );
        return array( $code, implode( "\n", $out ) );
    }

    private function stable( $major, $fetched )
    {
        @mkdir( $this->dir . '/var/store/browsers', 0700, true );
        file_put_contents( expRequestShieldPace::versionFile( $this->dir . '/var/store', 'chrome' ), json_encode( array( 'stable' => $major, 'fetched' => $fetched, 'checked' => $fetched ) ) );
    }

    /**
     * A Velocity worker keeps the classes between requests but puts static properties back to their defaults: the
     * library's registry of extensions is empty again while expRequestShieldPace is still loaded. loadLibrary() offers
     * it on every call, so the words stay known.
     */
    public function testTheWordsStayKnownWhenTheStaticsAreReset()
    {
        $r = new ReflectionClass( 'CjwNetwork\\RequestShield\\Rules\\Vocabulary' );
        foreach ( array( 'offered' => array(), 'shipped' => false, 'words' => null, 'settings' => null ) as $name => $value )
        {
            if ( $r->hasProperty( $name ) )
            {
                $p = $r->getProperty( $name );
                if ( PHP_VERSION_ID < 80100 )
                    if ( PHP_VERSION_ID < 80100 ) $p->setAccessible( true );     // needed before PHP 8.1, deprecated from 8.5
                $p->setValue( null, $value );
            }
        }
        $this->assertArrayNotHasKey( 'exp-pace', \CjwNetwork\RequestShield\Rules\Vocabulary::extensions() );
        $this->assertTrue( expRequestShield::loadLibrary() );
        $this->assertSame( 'expRequestShieldPace', \CjwNetwork\RequestShield\Rules\Vocabulary::extensions()['exp-pace'] ?? null );
        $file = $this->rules( "[T-ONE] agent-limit x 3/min ua Bot" );
        $s = \CjwNetwork\RequestShield\Settings::load( $file, $this->dir . '/var/compiled' );
        $this->assertNotEmpty( $s->ext['exp-pace']['limits'] ?? array() );
    }

    public function testTheShippedFileChecksAndEveryExamplePasses()
    {
        $src = self::ext() . '/rules/exponential-crawl-pace.rules';
        copy( $src, $this->dir . '/exponential-crawl-pace.rules' );
        $file = $this->rules( "include exponential-crawl-pace.rules" );
        list( $code, $out ) = $this->cli( 'check ' . escapeshellarg( $file ) );
        $this->assertMatchesRegularExpression( '/^ok: .*\bEXP 0\.0\.1\.21\b/m', $out );
        $this->assertStringContainsString( 'browser-ceiling chrome decides nothing yet', $out );
        list( $code, $out ) = $this->cli( 'test ' . escapeshellarg( $file ) );
        $this->assertSame( 0, $code, $out );
        $this->assertMatchesRegularExpression( '/^\d+ examples: \d+ pass\.$/m', $out );
        $this->assertStringContainsString( '429 by EXP-SEO-AHREFS', $out );
        $this->assertStringContainsString( 'check by EXP-DEEP-PAGES', $out );
        $this->assertStringContainsString( '404 by EXP-SWITCHLANG-CHAIN', $out );
        $this->assertStringContainsString( '404 by EXP-SWITCHLANG-DEEP', $out );
        $this->assertStringContainsString( 'check by EXP-SWITCHLANG', $out );
    }

    /**
     * The shipped language-switch rules, through the Shield with one store: a switch of a switch and a path deeper
     * than any site has are refused at once, a normal switch passes, and the budget of 20 an hour is per visitor, so
     * one reader's switches never use up another's.
     */
    public function testLanguageSwitchesAreRefusedWhenChainedAndCountedPerVisitor()
    {
        copy( self::ext() . '/rules/exponential-crawl-pace.rules', $this->dir . '/exponential-crawl-pace.rules' );
        $file = $this->rules( "include exponential-crawl-pace.rules" );
        $s = \CjwNetwork\RequestShield\Settings::load( $file, $this->dir . '/var/compiled' );
        $shield = new \CjwNetwork\RequestShield\Shield( $s, new \CjwNetwork\RequestShield\Store\MemoryStore() );
        $now = (float) time();
        $decide = function ( $uri, $ip ) use ( $shield, $s, $now ) {
            $r = \CjwNetwork\RequestShield\Request::fromServer( array( 'REQUEST_METHOD' => 'GET', 'REQUEST_URI' => $uri, 'HTTP_HOST' => 'example.org',
                'REMOTE_ADDR' => $ip, 'HTTP_USER_AGENT' => 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0',
                'HTTP_ACCEPT' => 'text/html' ), $s->trustedProxies );
            $d = $shield->decide( $r, $now );
            return $d->passes() ? 'allow' : $d->status . ' ' . $shield->explain( $d, $r );
        };
        $this->assertSame( '404 EXP-SWITCHLANG-CHAIN', $decide( '/en/switchlanguage/to/de/switchlanguage/to/fr/main_page', '198.51.100.1' ) );
        $this->assertSame( '404 EXP-SWITCHLANG-DEEP', $decide( '/en/switchlanguage/to/de/' . implode( '/', range( 1, 13 ) ), '198.51.100.1' ) );
        $this->assertSame( 'allow', $decide( '/en/switchlanguage/to/de/' . implode( '/', range( 1, 12 ) ), '198.51.100.1' ) );
        for ( $i = 2; $i <= 20; $i++ )
            $this->assertSame( 'allow', $decide( '/en/switchlanguage/to/de/ez/main_page', '198.51.100.1' ), "switch $i" );
        $this->assertSame( '429 EXP-SWITCHLANG', $decide( '/de/switchlanguage/to/fr/ez/startseite', '198.51.100.1' ) );
        $this->assertSame( 'allow', $decide( '/en/switchlanguage/to/de/ez/main_page', '198.51.100.2' ), 'another visitor has a budget of their own' );
        $this->assertSame( 'allow', $decide( '/en/ez/main_page', '198.51.100.1' ), 'pages do not count against the switches' );
    }

    public function testAnAgentLimitCountsEveryAddressTogetherUnlessPerClient()
    {
        $ua = '"Mozilla/5.0 (compatible; AhrefsBot/7.0)"';
        $file = $this->rules( "[T-ALL] agent-limit ahrefs 3/min ua (?i)ahrefsbot\n"
            . "[T-ONE] agent-limit semrush 3/min ua SemrushBot per client\n"
            . "expect GET /a ua $ua from 198.51.100.1 times 3 answered\n"
            . "expect GET /a ua $ua from 198.51.100.1 times 4 429 by T-ALL\n"
            . "expect GET /a ua \"SemrushBot/7\" from 198.51.100.1 times 4 429 by T-ONE\n"
            . "expect GET /a ua \"Mozilla/5.0 Firefox/140.0\" times 10 answered\n" );
        list( $code, $out ) = $this->cli( 'test ' . escapeshellarg( $file ) );
        $this->assertSame( 0, $code, $out );
        $this->assertMatchesRegularExpression( '/^\d+ examples: \d+ pass\.$/m', $out );

        // Across addresses, through the Shield itself with one store: all together for "agent", apart for "client".
        $s = \CjwNetwork\RequestShield\Settings::load( $file, $this->dir . "/var/compiled" );
        $shield = new \CjwNetwork\RequestShield\Shield( $s, new \CjwNetwork\RequestShield\Store\MemoryStore() );
        $now = (float) time();
        $decide = function ( $ip, $ua ) use ( $shield, $s, $now ) {
            $r = \CjwNetwork\RequestShield\Request::fromServer( array( 'REQUEST_METHOD' => 'GET', 'REQUEST_URI' => '/a', 'HTTP_HOST' => 'example.org',
                'REMOTE_ADDR' => $ip, 'HTTP_USER_AGENT' => $ua, 'HTTP_ACCEPT' => 'text/html' ), $s->trustedProxies );
            return $shield->decide( $r, $now )->action;
        };
        $got = array();
        foreach ( array( '198.51.100.1', '198.51.100.2', '198.51.100.3', '198.51.100.4' ) as $ip )
            $got[] = $decide( $ip, 'AhrefsBot/7.0' );
        $this->assertSame( array( 'allow', 'allow', 'allow', 'throttle' ), $got );
        $got = array();
        foreach ( array( '198.51.100.1', '198.51.100.2', '198.51.100.3', '198.51.100.4' ) as $ip )
            $got[] = $decide( $ip, 'SemrushBot/7' );
        $this->assertSame( array( 'allow', 'allow', 'allow', 'allow' ), $got );
    }

    public function testAWrongAgentLimitIsAnErrorWithItsPlace()
    {
        foreach ( array( 'agent-limit x 6/min', 'agent-limit x six ua Bot', 'agent-limit x 6/min ua ([', 'agent-limit x 6/min ua Bot per house' ) as $line )
        {
            list( $code, $out ) = $this->cli( 'check ' . escapeshellarg( $this->rules( $line ) ) );
            $this->assertNotSame( 0, $code, $line );
            $this->assertStringContainsString( 'request-shield.rules:5', $out, $line );
        }
    }

    /** The decision of the shield for one GET with this User-Agent, on the rules of $file with their real store. */
    private function decide( $file, $ua, $ip = '198.51.100.9' )
    {
        $s = \CjwNetwork\RequestShield\Settings::load( $file, $this->dir . '/var/compiled-' . mt_rand() );
        $shield = new \CjwNetwork\RequestShield\Shield( $s, new \CjwNetwork\RequestShield\Store\MemoryStore() );
        $r = \CjwNetwork\RequestShield\Request::fromServer( array( 'REQUEST_METHOD' => 'GET', 'REQUEST_URI' => '/a', 'HTTP_HOST' => 'example.org',
            'REMOTE_ADDR' => $ip, 'HTTP_USER_AGENT' => $ua, 'HTTP_ACCEPT' => 'text/html' ), $s->trustedProxies );
        $d = $shield->decide( $r, (float) time() );
        return $d->action . ( $d->passes() ? '' : ' ' . $d->status . ' ' . $shield->explain( $d, $r ) );
    }

    private static function chromeUa( $major )
    {
        return 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/' . $major . '.0.0.0 Safari/537.36';
    }

    public function testTheCeilingFollowsTheStoredStableVersion()
    {
        $this->stable( 160, time() );
        $file = $this->rules( "[T-CHROME] browser-ceiling chrome block check-margin 3" );
        $got = array();
        foreach ( array( 142, 160, 161, 163, 164, 999 ) as $major )
            $got[$major] = $this->decide( $file, self::chromeUa( $major ) );
        $this->assertSame( array( 142 => 'allow', 160 => 'allow', 161 => 'challenge 429 T-CHROME', 163 => 'challenge 429 T-CHROME',
            164 => 'reject 403 T-CHROME', 999 => 'reject 403 T-CHROME' ), $got );
        $this->assertSame( 'allow', $this->decide( $file, 'Mozilla/5.0 HeadlessChrome/999.0.0.0' ), 'only Chrome/<n>, not HeadlessChrome' );
        $this->assertSame( 'allow', $this->decide( $file, self::chromeUa( 160 ) . ' Edg/160.0.0.0' ) );
        $this->assertSame( 'allow', $this->decide( $file, 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0' ) );

        // "check": the browser check at any distance
        $check = $this->rules( "[T-CHROME] browser-ceiling chrome check", 'check' );
        $this->assertSame( 'challenge 429 T-CHROME', $this->decide( $check, self::chromeUa( 999 ) ) );

        // A newer stable in the store moves the ceiling, with no change to the rules.
        $this->stable( 170, time() );
        $this->assertSame( 'allow', $this->decide( $file, self::chromeUa( 167 ) ) );
        $this->assertSame( 'reject 403 T-CHROME', $this->decide( $file, self::chromeUa( 174 ) ) );
    }

    public function testTheCeilingDecidesNothingWithoutAFreshVersion()
    {
        $file = $this->rules( "[T-CHROME] browser-ceiling chrome block max-age 30d" );
        $this->assertSame( 'allow', $this->decide( $file, self::chromeUa( 999 ) ), 'no stored version' );
        $this->stable( 160, time() - 31 * 86400 );
        $this->assertSame( 'allow', $this->decide( $file, self::chromeUa( 999 ) ), 'a version older than max-age' );
        $this->stable( 160, time() - 29 * 86400 );
        $this->assertSame( 'reject 403 T-CHROME', $this->decide( $file, self::chromeUa( 999 ) ) );
        $this->assertNull( expRequestShieldPace::stable( $this->dir . '/var/store', 'chrome', 28 * 86400 ) );
        $this->assertSame( 160, expRequestShieldPace::stable( $this->dir . '/var/store', 'chrome', 30 * 86400 ) );
    }

    public function testTheStableMajorComesFromTheVersionHistory()
    {
        $json = json_encode( array( 'versions' => array(
            array( 'name' => 'chrome/platforms/android/channels/stable/versions/160.0.8195.35', 'version' => '160.0.8195.35' ),
            array( 'version' => '159.0.8154.80' ), array( 'version' => 'garbage' ), array( 'version' => '99999.0.0.0' ) ) ) );
        $this->assertSame( 160, expRequestShieldPace::chromeStableFrom( $json ) );
        $this->assertNull( expRequestShieldPace::chromeStableFrom( '{"versions":[]}' ) );
        $this->assertNull( expRequestShieldPace::chromeStableFrom( '<html>' ) );
    }

    public function testAnUpdateKeepsTheStoredMajorWhenTheAnswerCannotBeBelieved()
    {
        $store = $this->dir . '/var/store';
        $answer = function ( $major ) {
            return function ( $url ) use ( $major ) {
                return $major === null ? null : json_encode( array( 'versions' => array( array( 'version' => "$major.0.1.2" ) ) ) );
            };
        };
        $now = 1800000000;
        $this->assertSame( 'chrome: stable 160', expRequestShieldPace::updateChrome( $store, $answer( 160 ), false, $now ) );
        $this->assertStringStartsWith( 'chrome: not due', expRequestShieldPace::updateChrome( $store, $answer( 161 ), false, $now + 60 ) );
        $this->assertSame( 'chrome: stable 161 (was 160)', expRequestShieldPace::updateChrome( $store, $answer( 161 ), true, $now + 120 ) );
        $this->assertStringContainsString( 'could not be read, kept 161', expRequestShieldPace::updateChrome( $store, $answer( null ), true, $now + 180 ) );
        $this->assertStringContainsString( 'not believed, kept 161', expRequestShieldPace::updateChrome( $store, $answer( 120 ), true, $now + 240 ) );
        $this->assertSame( 'chrome: stable 160 (was 161)', expRequestShieldPace::updateChrome( $store, $answer( 160 ), true, $now + 300 ) );
        // a failed fetch does not make the stored version look fresh
        $data = json_decode( file_get_contents( expRequestShieldPace::versionFile( $store, 'chrome' ) ), true );
        $this->assertSame( array( 160, $now + 300, $now + 300 ), array( $data['stable'], $data['fetched'], $data['checked'] ) );
        expRequestShieldPace::updateChrome( $store, $answer( null ), true, $now + 400 );
        $data = json_decode( file_get_contents( expRequestShieldPace::versionFile( $store, 'chrome' ) ), true );
        $this->assertSame( array( $now + 300, $now + 400 ), array( $data['fetched'], $data['checked'] ) );
    }

    public function testFeedsUpdateAlsoUpdatesTheBrowsers()
    {
        $bin = file_get_contents( self::ext() . '/bin/request-shield' );
        $this->assertStringContainsString( "'browsers'", $bin, 'bin/request-shield runs "browsers update" with "feeds update"' );
        list( $code, $out ) = $this->cli( 'browsers ' . escapeshellarg( $this->rules( '' ) ) );
        $this->assertSame( 0, $code, $out );
        $this->assertStringContainsString( 'chrome: no stable version in the store', $out );
    }
}
