<?php
/**
 * File containing expRequestShieldPace, the extension's own words for the request shield: a budget for one
 * crawler however many addresses it uses (agent-limit), and the refusal of browsers that claim a Chrome newer than
 * the current stable one (browser-ceiling). Loaded by expRequestShield::loadLibrary() after the library, and offered
 * to it there, so a site's rule files can use the words without a "plugin" line. Written for PHP 7.4 and later: the
 * same file runs with both builds of the bundled library.
 *
 *   [EXP-SEO-AHREFS] agent-limit ahrefs 6/min ua (?i)AhrefsBot
 *       every request whose User-Agent matches counts against one budget, from every address together (per agent,
 *       the default) or per address (per client); past it 429 with Retry-After. A crawler that ignores Crawl-delay
 *       and spreads over hundreds of addresses is held to the pace robots.txt asks for.
 *
 *   [EXP-CHROME-AHEAD] browser-ceiling chrome block [check-margin 3] [max-age 60d]
 *       a User-Agent that says Chrome/<major> with a major above the current stable Chrome: up to check-margin
 *       majors ahead the browser check (Beta, Dev and Canary are real browsers and solve it; so does a stable
 *       release the daily fetch has not seen yet), further ahead 403 ("block") or the check ("check"). The stable
 *       major is never written in a rule: "request-shield browsers <main.rules> update" (run with "feeds update",
 *       daily) keeps it in the store. Without that file, or when it was last fetched longer than max-age ago, the
 *       rule decides nothing -- a stale number can never refuse a real new Chrome.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_request_shield
 */

use CjwNetwork\RequestShield\Decision;
use CjwNetwork\RequestShield\IpAddress;
use CjwNetwork\RequestShield\Request;
use CjwNetwork\RequestShield\Settings;
use CjwNetwork\RequestShield\Rules\RuleFileException;
use CjwNetwork\RequestShield\Rules\Vocabulary;
use CjwNetwork\RequestShield\Rule\Step;
use CjwNetwork\RequestShield\Store\Store;

class expRequestShieldPace implements \CjwNetwork\RequestShield\Extension, \CjwNetwork\RequestShield\Plugin, \CjwNetwork\RequestShield\RuleProvider
{
    /** The browsers browser-ceiling knows, with the pattern that takes the major version from a User-Agent. */
    const BROWSERS = array( 'chrome' => '#(?<![A-Za-z])Chrome/(\d{1,5})\.#' );

    /** Where "browsers update" asks for the stable Chrome versions (every platform; the highest major wins). */
    const CHROME_FEED = 'https://versionhistory.googleapis.com/v1/chrome/platforms/all/channels/stable/versions?pageSize=40';

    /** A stable major outside this range is not believed (a broken answer must not set a ceiling). */
    const MAJOR_MIN = 100;
    const MAJOR_MAX = 9999;

    /** The default of browser-ceiling's max-age (seconds) and check-margin (majors). */
    const MAX_AGE = 5184000;
    const CHECK_MARGIN = 3;

    /** @var Settings */
    private $settings;

    public function __construct( Settings $settings )
    {
        $this->settings = $settings;
    }

    public static function id(): string
    {
        return 'exp-pace';
    }

    public static function vocabulary( Vocabulary $v ): void
    {
        $v->word( 'agent-limit', array( __CLASS__, 'parseAgentLimit' ),
            'agent-limit <name> <n>/<unit> ua <regex> [per agent|per client]: a budget for the requests whose User-Agent matches' );
        $v->word( 'browser-ceiling', array( __CLASS__, 'parseCeiling' ),
            'browser-ceiling chrome block|check [check-margin <n>] [max-age <days>d]: a Chrome newer than the stable one' );
    }

    /**
     * @param list<string> $args
     * @param array<string, mixed> $values
     * @return array<string, mixed>
     */
    public static function parseAgentLimit( array $args, array $values, string $at, string $rid ): array
    {
        $usage = 'agent-limit <name> <n>/<sec|min|hour|day> ua <regex> [per agent|per client]';
        $name = array_shift( $args );
        $rate = array_shift( $args );
        if ( $name === null || $rate === null || !preg_match( '/^[A-Za-z0-9_-]+$/', $name ) )
            throw new RuleFileException( "$at: $usage" );
        if ( !preg_match( '~^(\d+)/(\d*)(s|sec|min|hour|day)$~', $rate, $m ) || (int) $m[1] < 1 )
            throw new RuleFileException( "$at: \"$rate\" is not a rate like 6/min or 20/10s" );
        $unit = array( 's' => 1, 'sec' => 1, 'min' => 60, 'hour' => 3600, 'day' => 86400 );
        $window = max( 1, $m[2] === '' ? 1 : (int) $m[2] ) * $unit[$m[3]];
        $ua = null;
        $per = 'agent';
        while ( $args !== array() )
        {
            $a = array_shift( $args );
            if ( $a === 'ua' && $args !== array() )
                $ua = array_shift( $args );
            elseif ( $a === 'per' && in_array( $args[0] ?? '', array( 'agent', 'client' ), true ) )
                $per = array_shift( $args );
            else
                throw new RuleFileException( "$at: \"$a\" -- $usage" );
        }
        if ( $ua === null )
            throw new RuleFileException( "$at: $usage -- the User-Agent pattern is missing" );
        $pattern = '~' . str_replace( '~', '\\~', $ua ) . '~';
        if ( @preg_match( $pattern, '' ) === false )
            throw new RuleFileException( "$at: \"$ua\" is not a valid regular expression" );
        $limits = isset( $values['limits'] ) && is_array( $values['limits'] ) ? $values['limits'] : array();
        if ( isset( $limits[$name] ) )
            throw new RuleFileException( "$at: an agent-limit \"$name\" is written already (" . $limits[$name]['rule'] . ')' );
        $limits[$name] = array( 'limit' => (int) $m[1], 'window' => $window, 'ua' => $pattern, 'per' => $per, 'rule' => $rid );
        $values['limits'] = $limits;
        return $values;
    }

    /**
     * @param list<string> $args
     * @param array<string, mixed> $values
     * @return array<string, mixed>
     */
    public static function parseCeiling( array $args, array $values, string $at, string $rid ): array
    {
        $usage = 'browser-ceiling chrome block|check [check-margin <n>] [max-age <days>d]';
        $browser = array_shift( $args );
        if ( $browser === null || !isset( self::BROWSERS[$browser] ) )
            throw new RuleFileException( "$at: $usage (browsers: " . implode( ', ', array_keys( self::BROWSERS ) ) . ')' );
        $action = null;
        $margin = self::CHECK_MARGIN;
        $maxAge = self::MAX_AGE;
        while ( $args !== array() )
        {
            $a = array_shift( $args );
            if ( in_array( $a, array( 'block', 'check' ), true ) && $action === null )
                $action = $a;
            elseif ( $a === 'check-margin' && isset( $args[0] ) && ctype_digit( $args[0] ) )
                $margin = (int) array_shift( $args );
            elseif ( $a === 'max-age' && isset( $args[0] ) && preg_match( '/^([1-9]\d{0,2})d$/', $args[0], $d ) )
            {
                array_shift( $args );
                $maxAge = (int) $d[1] * 86400;
            }
            else
                throw new RuleFileException( "$at: \"$a\" -- $usage" );
        }
        if ( $action === null )
            throw new RuleFileException( "$at: $usage -- block or check" );
        $ceilings = isset( $values['ceilings'] ) && is_array( $values['ceilings'] ) ? $values['ceilings'] : array();
        $ceilings[$browser] = array( 'action' => $action, 'margin' => $margin, 'maxAge' => $maxAge, 'rule' => $rid );
        $values['ceilings'] = $ceilings;
        return $values;
    }

    public static function compile( array $raw, Settings $base ): array
    {
        // The rule IDs, where "request-shield test" and the rules page look for the rules in force (an example
        // "429 by EXP-SEO-AHREFS" is run only when its rule is).
        foreach ( array( 'limits', 'ceilings' ) as $kind )
        {
            foreach ( isset( $raw[$kind] ) && is_array( $raw[$kind] ) ? $raw[$kind] : array() as $key => $x )
            {
                if ( is_array( $x ) && is_string( $x['rule'] ?? null ) )
                    $base->origins['expPace'][$kind . ':' . $key] = $x['rule'];
            }
        }
        return array(
            'limits' => isset( $raw['limits'] ) && is_array( $raw['limits'] ) ? $raw['limits'] : array(),
            'ceilings' => isset( $raw['ceilings'] ) && is_array( $raw['ceilings'] ) ? $raw['ceilings'] : array(),
            'storeDir' => $base->storeDir,
        );
    }

    /** Runs per request only when the rules use a word of it. */
    public static function plugins( array $compiled ): array
    {
        return ( $compiled['limits'] ?? array() ) !== array() || ( $compiled['ceilings'] ?? array() ) !== array() ? array( __CLASS__ ) : array();
    }

    public static function routes( array $compiled ): array
    {
        return array();
    }

    public static function commands(): array
    {
        return array( 'browsers' => 'expRequestShieldBrowsersCommand' );
    }

    public static function check( Settings $s ): array
    {
        $c = $s->ext[self::id()] ?? array();
        $out = array();
        foreach ( array_keys( $c['ceilings'] ?? array() ) as $browser )
        {
            $known = self::stable( (string) ( $c['storeDir'] ?? $s->storeDir ), $browser );
            if ( $known === null )
                $out[] = "browser-ceiling $browser decides nothing yet: no stable version in the store (request-shield browsers <main.rules> update)";
        }
        return $out;
    }

    /** The steps: one per agent-limit, after the core's budgets; the ceilings after the attack patterns. */
    public function rules( Settings $s, Store $store ): array
    {
        $c = $s->ext[self::id()] ?? array();
        $steps = array();
        foreach ( $c['ceilings'] ?? array() as $browser => $ceiling )
        {
            $stable = self::stable( (string) ( $c['storeDir'] ?? $s->storeDir ), $browser, (int) $ceiling['maxAge'] );
            if ( $stable !== null )
                $steps[] = new Step( 'exp-ceiling:' . $browser, 'content', new expRequestShieldCeilingRule( $browser, $stable, $ceiling ), 'A ' . $browser . ' newer than the stable one' );
        }
        foreach ( $c['limits'] ?? array() as $name => $limit )
            $steps[] = new Step( 'exp-agent:' . $name, 'budgets', new expRequestShieldAgentRule( $store, $name, $limit, $s->exemptIps, $s->ipv6Prefix ), 'Pace of one crawler: "' . $name . '"' );
        return $steps;
    }

    public function decided( Request $request, Decision $decision, ?string $rule, \CjwNetwork\RequestShield\Seen $seen, float $now, bool $continues, ?Decision $would = null ): void
    {
    }

    public function ended( Request $request, int $status, array $headers, \CjwNetwork\RequestShield\Seen $seen, float $now ): void
    {
    }

    /** The file "browsers update" keeps a browser's stable version in. */
    public static function versionFile( string $storeDir, string $browser ): string
    {
        return rtrim( $storeDir, '/' ) . '/browsers/' . $browser . '.json';
    }

    /**
     * The stable major of a browser as the store has it, or null: no file, a broken one, or one fetched longer than
     * $maxAge seconds ago (then the ceiling decides nothing).
     */
    public static function stable( string $storeDir, string $browser, int $maxAge = self::MAX_AGE, ?int $now = null ): ?int
    {
        $text = @file_get_contents( self::versionFile( $storeDir, $browser ) );
        $data = is_string( $text ) ? json_decode( $text, true ) : null;
        if ( !is_array( $data ) || !is_int( $data['stable'] ?? null ) || !is_int( $data['fetched'] ?? null ) )
            return null;
        if ( $data['stable'] < self::MAJOR_MIN || $data['stable'] > self::MAJOR_MAX )
            return null;
        if ( ( $now ?? time() ) - $data['fetched'] > $maxAge )
            return null;
        return $data['stable'];
    }

    /**
     * The highest stable Chrome major in the version history's answer, or null when it holds none that can be
     * believed.
     */
    public static function chromeStableFrom( string $json ): ?int
    {
        $data = json_decode( $json, true );
        $best = null;
        foreach ( is_array( $data['versions'] ?? null ) ? $data['versions'] : array() as $v )
        {
            if ( is_array( $v ) && is_string( $v['version'] ?? null ) && preg_match( '/^(\d+)\.\d+\.\d+\.\d+$/', $v['version'], $m ) )
            {
                $major = (int) $m[1];
                if ( $major >= self::MAJOR_MIN && $major <= self::MAJOR_MAX && ( $best === null || $major > $best ) )
                    $best = $major;
            }
        }
        return $best;
    }

    /**
     * Brings the stored stable Chrome major up to date: fetched at most once in $every seconds (unless $force); a
     * failed or unbelievable answer keeps the stored one, and a stable major never goes down by more than one (a
     * rollback of a release happens; a feed that suddenly says 90 is broken). Returns what happened, in words.
     *
     * @param callable|null $fetch (string $url): ?string, the body or null
     */
    public static function updateChrome( string $storeDir, ?callable $fetch = null, bool $force = false, ?int $now = null, int $every = 43200 ): string
    {
        $now = $now ?? time();
        $file = self::versionFile( $storeDir, 'chrome' );
        $text = @file_get_contents( $file );
        $old = is_string( $text ) ? json_decode( $text, true ) : null;
        $old = is_array( $old ) ? $old : array();
        if ( !$force && is_int( $old['checked'] ?? null ) && $now - $old['checked'] < $every )
            return 'chrome: not due (stable ' . ( $old['stable'] ?? '?' ) . ')';
        $body = $fetch !== null ? $fetch( self::CHROME_FEED ) : self::get( self::CHROME_FEED );
        $major = is_string( $body ) ? self::chromeStableFrom( $body ) : null;
        $prev = is_int( $old['stable'] ?? null ) ? $old['stable'] : null;
        $data = $old;
        $data['checked'] = $now;
        if ( $major === null )
            $result = 'chrome: the version history could not be read, kept ' . ( $prev ?? 'none' );
        elseif ( $prev !== null && $major < $prev - 1 )
            $result = "chrome: the version history says $major, below the stored $prev by more than one: not believed, kept $prev";
        else
        {
            $data['stable'] = $major;
            $data['fetched'] = $now;
            $result = 'chrome: stable ' . $major . ( $prev !== null && $prev !== $major ? " (was $prev)" : '' );
        }
        if ( !is_dir( dirname( $file ) ) && !@mkdir( dirname( $file ), 0700, true ) )
            return "chrome: cannot create " . dirname( $file );
        $tmp = $file . '.' . getmypid() . '.tmp';
        if ( @file_put_contents( $tmp, json_encode( $data ) . "\n" ) === false || !@rename( $tmp, $file ) )
        {
            @unlink( $tmp );
            return "chrome: cannot write $file";
        }
        @chmod( $file, 0600 );
        return $result;
    }

    /** A GET with a short timeout (curl when PHP has it, else a stream); the body of a 200, else null. */
    public static function get( string $url ): ?string
    {
        if ( function_exists( 'curl_init' ) )
        {
            $ch = curl_init( $url );
            curl_setopt_array( $ch, array( CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15, CURLOPT_CONNECTTIMEOUT => 10,
                CURLOPT_FOLLOWLOCATION => false, CURLOPT_USERAGENT => 'exp_request_shield browsers update' ) );
            $body = curl_exec( $ch );
            $status = (int) curl_getinfo( $ch, CURLINFO_RESPONSE_CODE );
            return is_string( $body ) && $status === 200 ? $body : null;
        }
        $ctx = stream_context_create( array( 'http' => array( 'timeout' => 15, 'ignore_errors' => true, 'header' => "User-Agent: exp_request_shield browsers update\r\n" ) ) );
        // the response headers: http_get_last_response_headers() from PHP 8.4 (reading the predefined $http_response_header
        // is deprecated from 8.5); before 8.4 the local variable, set here first so it is never read undefined
        $http_response_header = array();
        $body = @file_get_contents( $url, false, $ctx );
        $headers = function_exists( 'http_get_last_response_headers' ) ? (array) http_get_last_response_headers() : $http_response_header;
        $status = isset( $headers[0] ) && preg_match( '#^HTTP/\S+\s+(\d{3})#', $headers[0], $m ) ? (int) $m[1] : 0;
        return is_string( $body ) && $status === 200 ? $body : null;
    }
}

/** agent-limit: one budget for the requests whose User-Agent matches, from all their addresses together or per address. */
class expRequestShieldAgentRule implements \CjwNetwork\RequestShield\Rule\Rule
{
    private $store, $name, $limit, $exempt, $ipv6Prefix;

    public function __construct( Store $store, string $name, array $limit, array $exempt, int $ipv6Prefix )
    {
        $this->store = $store;
        $this->name = $name;
        $this->limit = $limit;
        $this->exempt = $exempt;
        $this->ipv6Prefix = $ipv6Prefix;
    }

    public function check( Request $request, float $now ): ?Decision
    {
        $ua = $request->header( 'User-Agent' );
        if ( $ua === null || $ua === '' || preg_match( $this->limit['ua'], $ua ) !== 1 )
            return null;
        if ( $this->exempt !== array() && IpAddress::inRanges( $request->clientIp, $this->exempt ) )
            return null;
        $key = 'exp-agent:' . $this->name . ( $this->limit['per'] === 'client' ? ':' . IpAddress::bucket( $request->clientIp, $this->ipv6Prefix ) : '' );
        $count = $this->store->hit( $key, (int) $this->limit['window'], $now );
        if ( $count <= $this->limit['limit'] )
            return null;
        $wait = (int) max( 1, ceil( $this->limit['window'] * ( $count - $this->limit['limit'] ) / $this->limit['limit'] ) );
        return Decision::throttle( 'exp-agent:' . $this->name, min( $wait, 3600 ) );
    }

    public function explain( Decision $d, Request $request, Settings $s ): ?string
    {
        return $d->reason === 'exp-agent:' . $this->name ? (string) $this->limit['rule'] : null;
    }
}

/** browser-ceiling: a User-Agent claiming a major above the stable one. */
class expRequestShieldCeilingRule implements \CjwNetwork\RequestShield\Rule\Rule
{
    private $browser, $stable, $ceiling;

    public function __construct( string $browser, int $stable, array $ceiling )
    {
        $this->browser = $browser;
        $this->stable = $stable;
        $this->ceiling = $ceiling;
    }

    public function check( Request $request, float $now ): ?Decision
    {
        $ua = $request->header( 'User-Agent' );
        if ( $ua === null || !preg_match( expRequestShieldPace::BROWSERS[$this->browser], $ua, $m ) )
            return null;
        $ahead = (int) $m[1] - $this->stable;
        if ( $ahead <= 0 )
            return null;
        if ( $ahead <= $this->ceiling['margin'] || $this->ceiling['action'] === 'check' )
            return Decision::challenge( 'exp-ceiling:' . $this->browser );
        return Decision::reject( 403, 'exp-ceiling:' . $this->browser );
    }

    public function explain( Decision $d, Request $request, Settings $s ): ?string
    {
        return $d->reason === 'exp-ceiling:' . $this->browser ? (string) $this->ceiling['rule'] : null;
    }
}

/** request-shield browsers <main.rules> [update] [--force]: the stable versions browser-ceiling compares with. */
class expRequestShieldBrowsersCommand implements \CjwNetwork\RequestShield\Cli\Command
{
    public static function usage(): string
    {
        return 'request-shield browsers <main.rules> [update] [--force]';
    }

    public static function run( \CjwNetwork\RequestShield\Cli\Context $c ): int
    {
        $dir = $c->settings->storeDir;
        if ( $c->what === 'update' )
        {
            $out = expRequestShieldPace::updateChrome( $dir, null, (bool) $c->option( 'force', false ) );
            echo $out, "\n";
            return strpos( $out, 'cannot' ) !== false ? 1 : 0;
        }
        if ( $c->what !== null )
        {
            fwrite( STDERR, 'usage: ' . self::usage() . "\n" );
            return 2;
        }
        $stable = expRequestShieldPace::stable( $dir, 'chrome' );
        echo 'chrome: ', $stable === null ? 'no stable version in the store, or older than the ceiling allows' : "stable $stable", "\n";
        return 0;
    }
}
