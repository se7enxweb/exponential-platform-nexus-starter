<?php
/**
 * exp_proxy_purge tests that need no kernel and no database: batching and de-duplication, the tags of a
 * change, public paths, every driver's requests, secret files, retries and redaction, and the queue.
 * Run: php tests/run.php (exit 1 on a failure).
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 */
error_reporting( E_ALL );
ini_set( 'display_errors', '1' );

// Minimal stand-ins for the kernel classes the code under test reads
class eZINI
{
    public static $data = array();
    private $file;
    public static function instance( $file = 'site.ini' ) { $i = new self(); $i->file = $file; return $i; }
    public function hasVariable( $g, $n ) { return isset( self::$data[$this->file][$g][$n] ); }
    public function variable( $g, $n ) { return self::$data[$this->file][$g][$n]; }
    public function hasGroup( $g ) { return isset( self::$data[$this->file][$g] ); }
    public function group( $g ) { return self::$data[$this->file][$g]; }
}
class eZLog
{
    public static $lines = array();
    public static function write( $line, $file = 'common.log', $dir = 'var/log' ) { self::$lines[] = $line; }
}
class eZSys
{
    public static $var = '';
    public static function varDirectory() { return self::$var; }
}

class eZContentObjectTreeNode
{
    public static $nodes = array();
    private $a;
    public function __construct( array $a ) { $this->a = $a; }
    public function attribute( $n ) { return $this->a[$n]; }
    public static function fetch( $ids, $asObject = true, $unused = true )
    {
        $out = array();
        foreach ( (array)$ids as $id )
            if ( isset( self::$nodes[$id] ) ) $out[] = new self( self::$nodes[$id] );
        return $out;
    }
}
class eZURLAliasMLRow
{
    private $id; private $path;
    public function __construct( $id, $path ) { $this->id = $id; $this->path = $path; }
    public function attribute( $n ) { return $this->id; }
    public function getPath() { return $this->path; }
}
class eZURLAliasML
{
    public static $rows = array();
    public static function fetchByAction( $action, $id ) { return isset( self::$rows[$id] ) ? self::$rows[$id] : array(); }
}

$root = dirname( __DIR__ );
require $root . '/classes/expproxypurgebatch.php';
require $root . '/classes/expproxypurgehttp.php';
require $root . '/classes/expproxypurgedriver.php';
require $root . '/classes/expproxypurge.php';
require $root . '/classes/expproxypurgelitespeed.php';
foreach ( glob( $root . '/classes/drivers/*.php' ) as $file )
    require $file;

$fail = 0;
$n = 0;
function check( $name, $ok )
{
    global $fail, $n;
    $n++;
    if ( !$ok )
    {
        $fail++;
        echo "FAIL: $name\n";
    }
}

$tmp = $root . '/tests/.tmp-' . getmypid();
@mkdir( $tmp, 0700, true );
eZSys::$var = $tmp;
eZINI::$data = array(
    'exp_proxy_purge.ini' => array(
        'GeneralSettings' => array( 'Enabled' => 'enabled', 'Drivers' => array( 'v' ), 'ChangePurges' => 'inherit', 'TagHeader' => 'inherit',
                                    'SiteUrls' => array( 'https://www.example.com/' ), 'PathPrefix' => 'home', 'QueueThreshold' => 50 ),
        'DriverSettings' => array( 'Types' => array( 'varnish' => 'expProxyPurgeVarnishDriver', 'nginx' => 'expProxyPurgeNginxDriver',
                                                     'http' => 'expProxyPurgeHttpDriver', 'cloudflare' => 'expProxyPurgeCloudflareDriver' ) ),
        'Driver_v' => array( 'Type' => 'varnish', 'Servers' => array( 'http://127.0.0.1:6081' ) ),
    ),
    'httpcache.ini' => array( 'HttpCacheSettings' => array( 'ContentChangePurges' => 'tags', 'TagHeader' => 'xkey' ) ),
);

// ── Batch ──
$b = new expProxyPurgeBatch();
$b->addTags( array( 'l2', 'l2', 'pl2', 'BAD TAG', 'ez-all', "x\ny" ) )->addUrl( 'https://a.test/x' )->addUrl( 'https://a.test/x' )->addUrl( 'javascript:alert(1)' );
check( 'batch keeps each tag once and drops invalid ones', $b->tags() === array( 'l2', 'pl2', 'ez-all' ) );
check( 'batch keeps each URL once and drops non-http ones', $b->urls() === array( 'https://a.test/x' ) );
$c = new expProxyPurgeBatch();
$c->addTag( 'c5' )->addUrl( 'https://a.test/x' )->setAll();
$b->merge( $c );
check( 'merge unites and keeps "all"', $b->isAll() && $b->tags() === array( 'l2', 'pl2', 'ez-all', 'c5' ) && count( $b->urls() ) === 1 );
check( 'round trip through an array', expProxyPurgeBatch::fromArray( $b->toArray() )->toArray() === $b->toArray() );
check( 'count counts every item', $b->count() === 4 + 1 + 1 );

// ── Tags of a change: the kernel's ──
check( 'tags mode', expProxyPurge::tagsForChange( array( 10, 2 ), array( 57 ) ) === array( 'l10', 'pl10', 'rl10', 'l2', 'pl2', 'rl2', 'c57', 'r57', 'dq' ) );
check( 'all mode', expProxyPurge::tagsForChange( array( 10 ), array( 57 ), 'all' ) === array( 'ez-all' ) );
check( 'inherit follows ContentChangePurges', expProxyPurge::changePurges() === 'tags' );
eZINI::$data['httpcache.ini']['HttpCacheSettings']['ContentChangePurges'] = 'all';
check( 'inherit follows ContentChangePurges=all', expProxyPurge::changePurges() === 'all' );
eZINI::$data['httpcache.ini']['HttpCacheSettings']['ContentChangePurges'] = 'tags';
check( 'tag header inherits the kernel setting', expProxyPurge::tagHeader() === 'xkey' );
eZINI::$data['httpcache.ini']['HttpCacheSettings']['TagHeader'] = 'disabled';
check( 'tag header disabled', expProxyPurge::tagHeader() === '' );
eZINI::$data['httpcache.ini']['HttpCacheSettings']['TagHeader'] = 'xkey';

// ── Public paths ──
check( 'prefix removed', expProxyPurge::publicPath( 'home/news/a-b', 'home' ) === '/news/a-b' );
check( 'prefix root', expProxyPurge::publicPath( 'home', 'home' ) === '/' );
check( 'outside the prefix kept whole', expProxyPurge::publicPath( 'media/x', 'home' ) === '/media/x' );
check( 'no prefix, encoded', expProxyPurge::publicPath( 'a b/c', '' ) === '/a%20b/c' );
check( 'site urls trimmed', expProxyPurge::siteUrls() === array( 'https://www.example.com' ) );

$batch = new expProxyPurgeBatch();
$batch->addTags( array( 'l10', 'pl10', 'c57' ) )->addUrl( 'https://www.example.com/news/a?x=1' );

// ── Varnish ──
$v = new expProxyPurgeVarnishDriver( 'v', array( 'Type' => 'varnish', 'Servers' => array( 'http://127.0.0.1:6081', 'http://10.0.0.2:6081/' ), 'TagsPerRequest' => 2 ), 'xkey' );
$r = $v->requests( $batch );
check( 'varnish: 2 servers x (2 tag chunks + 1 url)', count( $r ) === 6 );
check( 'varnish xkey request', $r[0]['method'] === 'PURGE' && $r[0]['url'] === 'http://127.0.0.1:6081/' && in_array( 'xkey-purge: l10 pl10', $r[0]['headers'], true ) );
check( 'varnish url purge keeps the query and sets Host', $r[2]['url'] === 'http://127.0.0.1:6081/news/a?x=1' && in_array( 'Host: www.example.com', $r[2]['headers'], true ) );
check( 'varnish second server without double slash', $r[3]['url'] === 'http://10.0.0.2:6081/' );
$vb = new expProxyPurgeVarnishDriver( 'v', array( 'Type' => 'varnish', 'Servers' => array( 'http://127.0.0.1:6081' ), 'TagMode' => 'ban', 'UrlPurges' => 'disabled' ), 'Cache-Tag' );
$r = $vb->requests( $batch );
check( 'varnish ban regex and header name', count( $r ) === 1 && $r[0]['method'] === 'BAN'
    && in_array( 'X-Ban-Tags: (^|[[:space:],])(l10|pl10|c57)([[:space:],]|$)', $r[0]['headers'], true ) && in_array( 'X-Ban-Header: Cache-Tag', $r[0]['headers'], true ) );
check( 'ban regex matches whole tags only', preg_match( '/' . expProxyPurgeVarnishDriver::tagRegex( array( 'l1' ) ) . '/', 'l10 pl1' ) === 0
    && preg_match( '/' . expProxyPurgeVarnishDriver::tagRegex( array( 'l1' ) ) . '/', 'l10 l1 pl1' ) === 1 );
// Regression (1.0.1): Varnish ends a ban argument at the first space, so the ban expression must hold none
$banOk = true;
foreach ( $r as $req )
{
    foreach ( $req['headers'] as $h )
    {
        if ( preg_match( '/^X-Ban-(Tags|Url|Host): (.*)$/', $h, $m ) && preg_match( '/\s/', $m[2] ) )
            $banOk = false;
    }
}
check( 'varnish ban expression holds no space', $banOk );
$re = '/' . expProxyPurgeVarnishDriver::tagRegex( array( 'l1', 'c5' ) ) . '/';
check( 'ban regex matches tags separated by space, comma, comma-space or tab', preg_match( $re, 'l10 l1 pl1' ) === 1
    && preg_match( $re, 'l10,l1,pl1' ) === 1 && preg_match( $re, 'l10, c5' ) === 1 && preg_match( $re, "x\tl1" ) === 1
    && preg_match( $re, 'l1' ) === 1 && preg_match( $re, 'l10,pl1 c50' ) === 0 );
$sp = new expProxyPurgeBatch();
$sp->addTags( array( 'l2', 'c5' ) )->addPrefix( 'https://www.example.com/a-b/' );
$vp = new expProxyPurgeVarnishDriver( 'v', array( 'Type' => 'varnish', 'Servers' => array( 'http://127.0.0.1:6081' ), 'TagMode' => 'ban' ), 'xkey' );
$spaceless = 0;
foreach ( $vp->requests( $sp ) as $req )
    foreach ( $req['headers'] as $h )
        if ( preg_match( '/^X-Ban-(Tags|Url|Host): (.*)$/', $h, $m ) )
            $spaceless += preg_match( '/\s/', $m[2] ) ? -100 : 1;
check( 'varnish tag and prefix bans hold no space in X-Ban-Tags, X-Ban-Url and X-Ban-Host', $spaceless === 3 );
$all = new expProxyPurgeBatch();
$all->setAll();
$r = $v->requests( $all );
check( 'varnish everything is the ez-all tag', count( $r ) === 2 && in_array( 'xkey-purge: ez-all', $r[0]['headers'], true ) );
check( 'varnish check: no servers', (bool)( new expProxyPurgeVarnishDriver( 'x', array( 'Type' => 'varnish' ), 'xkey' ) )->check() );

// ── Secret files ──
$secret = $tmp . '/token';
file_put_contents( $secret, "s3cr3t\n" );
chmod( $secret, 0644 );
check( 'a secret readable by others is refused', expProxyPurgeDriver::readSecretFile( $secret, $err ) === null && strpos( $err, '0644' ) !== false );
chmod( $secret, 0600 );
check( 'a 0600 secret is read and trimmed', expProxyPurgeDriver::readSecretFile( $secret, $err ) === 's3cr3t' && $err === '' );
check( 'a missing secret file is refused', expProxyPurgeDriver::readSecretFile( $tmp . '/none', $err ) === null && $err !== '' );
$va = new expProxyPurgeVarnishDriver( 'v', array( 'Type' => 'varnish', 'Servers' => array( 'http://127.0.0.1:6081' ), 'AuthHeaderName' => 'X-Purge-Token', 'AuthHeaderValueFile' => $secret ), 'xkey' );
$r = $va->requests( $batch );
check( 'auth header sent', in_array( 'X-Purge-Token: s3cr3t', $r[0]['headers'], true ) );
$red = expProxyPurgeHttp::redact( $r[0] );
check( 'auth header redacted, xkey header kept', in_array( 'X-Purge-Token: ***', $red['headers'], true ) && in_array( 'xkey-purge: l10 pl10 c57', $red['headers'], true ) );

// ── nginx ──
$ng = new expProxyPurgeNginxDriver( 'n', array( 'Type' => 'nginx', 'Mode' => 'purge', 'Servers' => array( 'http://127.0.0.1' ), 'PurgeLocation' => '/purge/', 'PurgeMethod' => 'GET' ) );
$r = $ng->requests( $batch );
check( 'nginx purge location', count( $r ) === 1 && $r[0]['method'] === 'GET' && $r[0]['url'] === 'http://127.0.0.1/purge/news/a?x=1' && in_array( 'Host: www.example.com', $r[0]['headers'], true ) );
$pb = new expProxyPurgeBatch();
$pb->addPrefix( 'https://www.example.com/news/' );
check( 'nginx prefix without wildcard support is skipped', $ng->requests( $pb ) === array() );
$ngw = new expProxyPurgeNginxDriver( 'n', array( 'Type' => 'nginx', 'Servers' => array( 'http://127.0.0.1' ), 'PrefixWildcard' => 'enabled' ) );
$r = $ngw->requests( $pb );
check( 'nginx prefix wildcard', $r[0]['method'] === 'PURGE' && $r[0]['url'] === 'http://127.0.0.1/news/*' );
$ngr = new expProxyPurgeNginxDriver( 'n', array( 'Type' => 'nginx', 'Mode' => 'refresh', 'Servers' => array( 'http://127.0.0.1' ) ) );
$r = $ngr->requests( $batch );
check( 'nginx refresh', $r[0]['method'] === 'GET' && in_array( 'X-Exp-Refresh: 1', $r[0]['headers'], true ) );
$ngc = new expProxyPurgeNginxDriver( 'n', array( 'Type' => 'nginx', 'Mode' => 'command', 'Command' => 'purge-tool {host} {path}', 'AllCommand' => 'purge-tool {host}' ) );
$evil = new expProxyPurgeBatch();
$evil->addUrl( "https://www.example.com/a';rm" );
$cmds = $ngc->commands( $evil );
check( 'command values are shell-quoted', $cmds === array( "purge-tool 'www.example.com' '/a'\\'';rm'" ) );
$cmds = $ngc->commands( $all );
check( 'command everything per site host', $cmds === array( "purge-tool 'www.example.com'" ) );
check( 'command mode sends now outside a web request', $ngc->canSendNow() === !expProxyPurge::isWebRequest() );
$_SERVER['REQUEST_METHOD'] = 'POST';
check( 'a request served by a persistent CLI worker is a web request', expProxyPurge::isWebRequest() && !$ngc->canSendNow() );
unset( $_SERVER['REQUEST_METHOD'] );
$ran = array();
$ngc->runner = function ( $cmd ) use ( &$ran ) { $ran[] = $cmd; return array( 0, 'PASS' ); };
$res = $ngc->send( $batch, new expProxyPurgeHttp() );
check( 'command run through the runner', count( $ran ) === 1 && $res[0]['ok'] && $res[0]['request']['method'] === 'EXEC' );
$res = $ngc->send( $batch, new expProxyPurgeHttp( array( 'dry_run' => true ) ) );
check( 'command dry run runs nothing', count( $ran ) === 1 && $res[0]['dry_run'] );

// ── Generic HTTP ──
$h = new expProxyPurgeHttpDriver( 'h', array( 'Type' => 'http', 'UrlTemplate' => 'https://hook.test/purge?tags={tags}', 'Method' => 'GET', 'Body' => 'none', 'Headers' => array( 'X-Site: www' ) ) );
$r = $h->requests( $batch );
check( 'http batch GET', count( $r ) === 1 && $r[0]['url'] === 'https://hook.test/purge?tags=l10%2Cpl10%2Cc57' && $r[0]['body'] === null && in_array( 'X-Site: www', $r[0]['headers'], true ) );
$h = new expProxyPurgeHttpDriver( 'h', array( 'Type' => 'http', 'UrlTemplate' => 'https://hook.test/purge' ) );
$r = $h->requests( $batch );
$body = json_decode( $r[0]['body'], true );
check( 'http batch JSON body', $r[0]['method'] === 'POST' && $body['tags'] === array( 'l10', 'pl10', 'c57' ) && $body['urls'] === array( 'https://www.example.com/news/a?x=1' ) );
$h = new expProxyPurgeHttpDriver( 'h', array( 'Type' => 'http', 'UrlTemplate' => 'https://hook.test/t/{tag}', 'Each' => 'tag', 'Method' => 'DELETE', 'Body' => 'none' ) );
check( 'http one request per tag', count( $h->requests( $batch ) ) === 3 );
$h = new expProxyPurgeHttpDriver( 'h', array( 'Type' => 'http', 'UrlTemplate' => 'https://hook.test/u?host={host}&path={path}', 'Each' => 'url', 'Method' => 'GET', 'Body' => 'none' ) );
$r = $h->requests( $batch );
check( 'http one request per url, path raw', $r[0]['url'] === 'https://hook.test/u?host=www.example.com&path=/news/a?x=1' );

// ── Cloudflare ──
$cf = new expProxyPurgeCloudflareDriver( 'cf', array( 'Type' => 'cloudflare', 'ZoneId' => str_repeat( 'a', 32 ), 'TokenFile' => $secret ), 'Cache-Tag' );
$p = $cf->payloads( $batch );
check( 'cloudflare without tag purge falls back to URLs', count( $p ) === 1 && $p[0]['payload'] === array( 'files' => array( 'https://www.example.com/news/a?x=1' ) ) );
$cft = new expProxyPurgeCloudflareDriver( 'cf', array( 'Type' => 'cloudflare', 'ZoneId' => str_repeat( 'a', 32 ), 'TokenFile' => $secret, 'TagPurge' => 'enabled' ), 'Cache-Tag' );
$p = $cft->payloads( $batch );
check( 'cloudflare tag purge', $p[0]['payload'] === array( 'tags' => array( 'l10', 'pl10', 'c57' ) ) && isset( $p[1]['payload']['files'] ) );
$big = new expProxyPurgeBatch();
for ( $i = 0; $i < 65; $i++ )
    $big->addUrl( 'https://www.example.com/p' . $i );
check( 'cloudflare at most 30 per call', count( $cf->payloads( $big ) ) === 3 );
check( 'cloudflare everything refused by default', $cf->payloads( $all ) === array() );
$cfp = new expProxyPurgeCloudflareDriver( 'cf', array( 'Type' => 'cloudflare', 'ZoneId' => str_repeat( 'a', 32 ), 'TokenFile' => $secret, 'PrefixPurge' => 'enabled' ), 'Cache-Tag' );
check( 'cloudflare everything as site prefixes', $cfp->payloads( $all ) === array( array( 'payload' => array( 'prefixes' => array( 'www.example.com' ) ), 'label' => 'site prefixes' ) ) );
$r = $cf->requests( $batch );
check( 'cloudflare request', $r[0]['url'] === 'https://api.cloudflare.com/client/v4/zones/' . str_repeat( 'a', 32 ) . '/purge_cache' && in_array( 'Authorization: Bearer s3cr3t', $r[0]['headers'], true ) );
check( 'cloudflare token redacted', in_array( 'Authorization: ***', expProxyPurgeHttp::redact( $r[0] )['headers'], true ) );
check( 'cloudflare check passes', $cf->check() === array() );
chmod( $secret, 0640 );
check( 'cloudflare refuses an open token file', (bool)$cf->check() );
$res = $cf->send( $batch, new expProxyPurgeHttp( array( 'transport' => function () { return array( 200, '{"success":true}', '' ); } ) ) );
check( 'cloudflare sends nothing without a safe token', count( $res ) === 1 && !$res[0]['ok'] && strpos( $res[0]['error'], 'TokenFile' ) === 0 );
chmod( $secret, 0600 );
$res = $cf->send( $batch, new expProxyPurgeHttp( array( 'transport' => function () { return array( 200, '{"success":false}', '' ); } ) ) );
check( 'cloudflare success=false is a failure', !$res[0]['ok'] );

// ── Retries ──
$calls = 0;
$http = new expProxyPurgeHttp( array( 'retries' => 2, 'retry_delay_ms' => 0, 'transport' => function () use ( &$calls ) { $calls++; return array( $calls < 3 ? 503 : 200, '', '' ); } ) );
$res = $http->send( array( 'method' => 'PURGE', 'url' => 'http://x/', 'headers' => array() ) );
check( 'retried on 503 until 200', $res['ok'] && $res['attempts'] === 3 );
$calls = 0;
$http = new expProxyPurgeHttp( array( 'retries' => 2, 'retry_delay_ms' => 0, 'transport' => function () use ( &$calls ) { $calls++; return array( 403, '', '' ); } ) );
$res = $http->send( array( 'method' => 'PURGE', 'url' => 'http://x/', 'headers' => array() ) );
check( 'not retried on 403', !$res['ok'] && $calls === 1 );
$http = new expProxyPurgeHttp( array( 'transport' => function () { return array( 404, '', '' ); } ) );
check( '404 on a URL purge is done', $http->send( array( 'method' => 'PURGE', 'url' => 'http://x/', 'headers' => array() ) )['ok'] );
check( '404 on a strict request fails', !$http->send( array( 'method' => 'POST', 'url' => 'http://x/', 'headers' => array(), 'strict' => true ) )['ok'] );

// ── Driver list, collect, queue ──
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['Drivers'] = array( 'v', 'missing' );
check( 'drivers from the INI, unknown skipped', array_keys( expProxyPurge::drivers() ) === array( 'v' ) );
expProxyPurge::reset();
$one = new expProxyPurgeBatch();
$one->addTags( array( 'l1', 'pl1' ) );
$two = new expProxyPurgeBatch();
$two->addTags( array( 'pl1', 'c3' ) );
expProxyPurge::add( $one );
expProxyPurge::add( $two );
check( 'one batch per request, de-duplicated', expProxyPurge::pending()->tags() === array( 'l1', 'pl1', 'c3' ) );
expProxyPurge::reset();
check( 'enqueue', expProxyPurge::enqueue( $one, 'v' ) && expProxyPurge::enqueue( $two, 'v' ) && count( expProxyPurge::queueFiles() ) === 2 );
$counts = expProxyPurge::processQueue( true );
check( 'queue dry run merges and keeps the files', $counts['entries'] === 2 && $counts['sent'] === 1 && count( expProxyPurge::queueFiles() ) === 2 );

// ── LiteSpeed ──
$lsTok = $tmp . '/ls.token';
file_put_contents( $lsTok, "s3cret-ls\n" );
chmod( $lsTok, 0600 );
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['SiteUrls'] = array( 'https://www.example.com', 'https://shop.example.com' );
$ls = new expProxyPurgeLitespeedDriver( 'ls', array( 'Type' => 'litespeed', 'TagPrefix' => 'p_', 'TokenFile' => $lsTok,
                                                       'Servers' => array( 'http://127.0.0.1:8088' ) ), 'X-LiteSpeed-Tag' );
$lb = new expProxyPurgeBatch();
$lb->addTags( array( 'l10', 'pl10' ) )->addUrl( 'https://www.example.com/news/a?x=1' )->addUrl( 'https://shop.example.com/cart' );
check( 'litespeed: header lines, tags prefixed, one bare path per URL of the host', $ls->headerValues( $lb, 'www.example.com' ) === array( 'p_l10,p_pl10', '/news/a?x=1' ) );
check( 'litespeed: no url= form (OpenLiteSpeed ignores it)', strpos( implode( '|', $ls->headerValues( $lb ) ), 'url=' ) === false );
check( 'litespeed: all is the prefixed ez-all, never *', $ls->headerValues( expProxyPurgeBatch::fromArray( array( 'all' => true ) ) ) === array( 'p_ez-all' ) );
$lsStale = new expProxyPurgeLitespeedDriver( 'ls', array( 'Type' => 'litespeed', 'TagPrefix' => 'none', 'Stale' => 'enabled' ) );
check( 'litespeed: stale purges', $lsStale->headerValues( $lb, 'nowhere' ) === array( 'stale,l10,pl10' ) );
$_SERVER['HTTP_HOST'] = 'www.example.com:443';
check( 'litespeed: response headers for the request host', $ls->responseHeaders( $lb ) === array( 'X-LiteSpeed-Purge: p_l10,p_pl10', 'X-LiteSpeed-Purge: /news/a?x=1' ) );
$rest = $ls->remainderAfterHeader( $lb );
check( 'litespeed: the other host\'s URL is left for HTTP', $rest !== null && $rest->urls() === array( 'https://shop.example.com/cart' ) && !$rest->tags() );
check( 'litespeed: admin on its own host sends everything over HTTP', $ls->remainderAfterHeader( $lb, 'admin.example.com' ) === $lb );
$only = expProxyPurgeBatch::fromArray( array( 'tags' => array( 'l1' ) ) );
check( 'litespeed: nothing left for a site host and tags only', $ls->remainderAfterHeader( $only, 'www.example.com' ) === null );
$req = $ls->requests( $lb );
check( 'litespeed: one endpoint POST per host through the server', count( $req ) === 2 && $req[0]['method'] === 'POST'
    && $req[0]['url'] === 'http://127.0.0.1:8088/exp_proxy_purge/lspurge' && in_array( 'Host: www.example.com', $req[0]['headers'], true )
    && in_array( 'Host: shop.example.com', $req[1]['headers'], true ) );
check( 'litespeed: endpoint body per host', json_decode( $req[0]['body'], true ) === array( 'purge' => array( 'p_l10,p_pl10', '/news/a?x=1' ) )
    && json_decode( $req[1]['body'], true ) === array( 'purge' => array( 'p_l10,p_pl10', '/cart' ) ) );
check( 'litespeed: token sent, redacted in the log', in_array( 'X-Exp-Purge-Token: s3cret-ls', $req[0]['headers'], true )
    && in_array( 'X-Exp-Purge-Token: ***', expProxyPurgeHttp::redact( $req[0] )['headers'], true ) );
$lsPurge = new expProxyPurgeLitespeedDriver( 'ls', array( 'Type' => 'litespeed', 'TagPrefix' => 'none', 'UrlMethod' => 'PURGE', 'Servers' => array( 'http://127.0.0.1:8088' ) ) );
$req = $lsPurge->requests( $lb );
$methods = array_count_values( array_map( function ( $r ) { return $r['method']; }, $req ) );
check( 'litespeed: UrlMethod=PURGE sends URLs as PURGE with their Host', $methods['PURGE'] === 2 && $methods['POST'] === 2
    && $req[2]['url'] === 'http://127.0.0.1:8088/news/a?x=1' && in_array( 'Host: www.example.com', $req[2]['headers'], true ) );
$ev = $ls->everythingRequests();
check( 'litespeed: purge everything is * per host', count( $ev ) === 2 && json_decode( $ev[0]['body'], true ) === array( 'purge' => array( '*' ) ) );
check( 'litespeed: check passes with a token file', !preg_grep( '/TokenFile/', $ls->check() ) );
chmod( $lsTok, 0644 );
check( 'litespeed: check refuses a token file others can read', (bool)preg_grep( '/TokenFile.*0644/', $ls->check() ) );
check( 'litespeed: delivery default header, unknown falls back', $ls->delivery() === 'header'
    && ( new expProxyPurgeLitespeedDriver( 'x', array( 'Delivery' => 'nonsense' ) ) )->delivery() === 'header' );
// CDN drivers come after the origin cache
eZINI::$data['exp_proxy_purge.ini']['DriverSettings']['Types']['litespeed'] = 'expProxyPurgeLitespeedDriver';
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['Drivers'] = array( 'cdn', 'ls' );
eZINI::$data['exp_proxy_purge.ini']['Driver_cdn'] = array( 'Type' => 'cloudflare', 'ZoneId' => 'z' );
eZINI::$data['exp_proxy_purge.ini']['Driver_ls'] = array( 'Type' => 'litespeed', 'TagPrefix' => 'none' );
check( 'drivers: LiteSpeed is purged before the CDN in front', array_keys( expProxyPurge::drivers() ) === array( 'ls', 'cdn' ) );
// server configuration
$ols = expProxyPurgeLiteSpeed::serverConfig( 'ols', array( 'purgeFrom' => array( '127.0.0.1', '10.0.0.5' ) ) );
check( 'config ols: header-driven cache, tracking parameters out of the key, headers unset, trusted purge',
    strpos( $ols, 'enableCache             0' ) !== false && strpos( $ols, 'CacheKeyModify          -qs:utm*' ) !== false
    && strpos( $ols, 'unset X-LiteSpeed-Tag' ) !== false && strpos( $ols, '127.0.0.1T, 10.0.0.5T' ) !== false );
check( 'config ols --disable turns lookups off', strpos( expProxyPurgeLiteSpeed::serverConfig( 'ols', array( 'disable' => true ) ), 'checkPublicCache        0' ) !== false );
check( 'config htaccess is the discouraged fallback without cache-control rules',
    strpos( expProxyPurgeLiteSpeed::serverConfig( 'htaccess' ), 'Discouraged' ) !== false && strpos( expProxyPurgeLiteSpeed::serverConfig( 'htaccess' ), "\n  RewriteRule" ) === false );
check( 'config lsws', strpos( expProxyPurgeLiteSpeed::serverConfig( 'lsws' ), 'CacheLookup on' ) !== false );
// cross-user check (no kernel here: act=false)
$pages = array( 'https://www.example.com/' => array( 200, array( 'x-litespeed-cache' => 'hit' ), '<a href="/user/logout">Sign out</a>' ) );
$r = expProxyPurgeLiteSpeed::check( function ( $u ) use ( $pages ) { return isset( $pages[$u] ) ? $pages[$u] : array( 200, array(), 'ok' ); }, false );
check( 'cross-user check finds a signed-in page served to an anonymous visitor', !$r['ok'] && $r['checked'] === 4 && count( $r['problems'] ) === 1 );
$r = expProxyPurgeLiteSpeed::check( function ( $u ) { return array( 200, array( 'x-litespeed-tag' => 'p_l2' ), 'anonymous page' ); }, false );
check( 'cross-user check passes and reports a leaked tag header', $r['ok'] && count( $r['leaks'] ) === 2 );
@unlink( $lsTok );

// ── A removed or trashed page purges its own URLs (content/location/remove, before its aliases go) ──
expProxyPurge::reset();
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['Drivers'] = array( 'v' );
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['SiteUrls'] = array( 'https://www.example.com' );
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['PathPrefix'] = 'home';
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['ChangePurges'] = 'tags';
eZContentObjectTreeNode::$nodes[321] = array( 'node_id' => 321, 'url_alias' => 'home/news/old-article' );
eZURLAliasML::$rows[321] = array( new eZURLAliasMLRow( 9, 'home/news/old-article' ), new eZURLAliasMLRow( 12, 'home/news/renamed-before' ), new eZURLAliasMLRow( 15, 'home/nachrichten/alter-artikel' ) );
expProxyPurge::onLocationRemove( 321, 654 );
$p = expProxyPurge::pending();
check( 'removal purges the page\'s own URL', in_array( 'https://www.example.com/news/old-article', $p->urls(), true ) );
check( 'removal purges its other aliases (history, translation)', in_array( 'https://www.example.com/news/renamed-before', $p->urls(), true )
    && in_array( 'https://www.example.com/nachrichten/alter-artikel', $p->urls(), true ) );
check( 'removal purges the location and object tags', in_array( 'l321', $p->tags(), true ) && in_array( 'c654', $p->tags(), true ) && in_array( 'pl321', $p->tags(), true ) );
expProxyPurge::reset();
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['ChangePurges'] = 'all';
expProxyPurge::onLocationRemove( 321, 654 );
$p = expProxyPurge::pending();
check( 'removal with ChangePurges=all: everything and still the URLs (a URL-only CDN)', $p->isAll() && in_array( 'https://www.example.com/news/old-article', $p->urls(), true ) );
expProxyPurge::reset();
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['Enabled'] = 'disabled';
expProxyPurge::onLocationRemove( 321, 654 );
check( 'removal while disabled collects nothing', expProxyPurge::pending()->isEmpty() );
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['Enabled'] = 'enabled';
expProxyPurge::reset();

// ── A token file the web user cannot read, in queue mode: information, not a warning ──
$qTok = $tmp . '/queue.token';
file_put_contents( $qTok, "q\n" );
chmod( $qTok, 0600 );
expProxyPurgeDriver::$readable = function ( $path ) { return false; };
$cf = new expProxyPurgeCloudflareDriver( 'cf', array( 'Type' => 'cloudflare', 'ZoneId' => str_repeat( 'a', 32 ), 'TokenFile' => $qTok ) );
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['QueueThreshold'] = 1;
$problems = $cf->check();
check( 'queue mode: an existing token file the web user cannot read is an information line', !$problems && count( $cf->notes() ) === 1
    && strpos( $cf->notes()[0], 'token read by the queue runner' ) !== false );
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['QueueThreshold'] = 50;
$problems = $cf->check();
check( 'not in queue mode: the same file is a warning', count( $problems ) === 1 && !$cf->notes() );
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['QueueThreshold'] = 1;
$cfMissing = new expProxyPurgeCloudflareDriver( 'cf', array( 'Type' => 'cloudflare', 'ZoneId' => str_repeat( 'a', 32 ), 'TokenFile' => $tmp . '/missing.token' ) );
check( 'queue mode: a missing token file is still a warning', count( $cfMissing->check() ) === 1 && !$cfMissing->notes() );
$cmd = new expProxyPurgeNginxDriver( 'n', array( 'Type' => 'nginx', 'Mode' => 'command', 'Command' => '/bin/true' ) );
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['QueueThreshold'] = 50;
$_SERVER['REQUEST_METHOD'] = 'GET'; // the status page is a web request
check( 'a command driver is in queue mode', expProxyPurge::queuesWebSends( $cmd ) && !expProxyPurge::queuesWebSends( $cf ) );
unset( $_SERVER['REQUEST_METHOD'] );
$vq = new expProxyPurgeVarnishDriver( 'vq', array( 'Type' => 'varnish', 'Servers' => array( 'http://127.0.0.1:6081' ), 'AuthHeaderName' => 'X-Purge-Token', 'AuthHeaderValueFile' => $qTok ), 'xkey' );
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['QueueThreshold'] = 1;
check( 'varnish auth file in queue mode: information line', !$vq->check() && count( $vq->notes() ) === 1 );
expProxyPurgeDriver::$readable = 'is_readable';
eZINI::$data['exp_proxy_purge.ini']['GeneralSettings']['QueueThreshold'] = 50;
check( 'readable token file: no note, no problem', !$cf->check() && !$cf->notes() );
@unlink( $qTok );

// clean up
foreach ( array_merge( glob( $tmp . '/exp_proxy_purge/queue/*' ), array( $secret ) ) as $file )
    @unlink( $file );
@rmdir( $tmp . '/exp_proxy_purge/queue' );
@rmdir( $tmp . '/exp_proxy_purge' );
@rmdir( $tmp );

echo $fail ? "FAIL: $fail of $n checks\n" : "PASS: $n checks\n";
exit( $fail ? 1 : 0 );
