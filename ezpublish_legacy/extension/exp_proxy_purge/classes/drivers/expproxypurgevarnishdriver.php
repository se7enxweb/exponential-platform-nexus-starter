<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

/**
 * Varnish: every request goes to every server of Servers[].
 *
 * Tags (TagMode):
 *   xkey - one TagMethod (PURGE) request per TagsPerRequest tags, the tags space-separated in the
 *          TagRequestHeader (xkey-purge); the xkey vmod drops every object carrying one of them
 *   ban  - one BanMethod (BAN) request with BanHeader (X-Ban-Tags) holding a regular expression that
 *          matches any of the tags in the page's tag header, and X-Ban-Header naming that header, for a
 *          VCL that runs ban("obj.http." + req.http.X-Ban-Header + " ~ " + req.http.X-Ban-Tags)
 *          The expression holds no space, since Varnish ends a ban argument at the first one.
 *   none - tags are not sent
 * URLs: UrlMethod (PURGE) to the server with the URL's path and its Host. Prefixes: a ban request with
 * X-Ban-Url (a regular expression on the path) and X-Ban-Host. Everything: the tag "ez-all", which
 * every page of the kernel's HTTP cache carries; with TagMode=none a ban of the path "^/" per host.
 */
class expProxyPurgeVarnishDriver extends expProxyPurgeDriver
{
    public function requests( expProxyPurgeBatch $batch )
    {
        $servers = $this->listSetting( 'Servers' );
        $auth = $this->authHeader();
        $base = $auth !== null ? array( $auth ) : array();
        $mode = strtolower( $this->setting( 'TagMode', 'xkey' ) );
        $tags = $batch->tags();
        if ( $batch->isAll() && $mode !== 'none' )
            $tags = array( 'ez-all' );

        $requests = array();
        foreach ( $servers as $server )
        {
            $server = rtrim( $server, '/' );
            if ( $tags && $mode === 'xkey' )
            {
                foreach ( self::chunks( $tags, $this->setting( 'TagsPerRequest', 50 ) ) as $chunk )
                {
                    $requests[] = array( 'method' => $this->setting( 'TagMethod', 'PURGE' ), 'url' => $server . '/',
                        'headers' => array_merge( $base, array( $this->setting( 'TagRequestHeader', 'xkey-purge' ) . ': ' . implode( ' ', $chunk ) ) ),
                        'body' => null, 'label' => 'tags ' . implode( ' ', $chunk ) );
                }
            }
            elseif ( $tags && $mode === 'ban' )
            {
                foreach ( self::chunks( $tags, $this->setting( 'TagsPerRequest', 50 ) ) as $chunk )
                {
                    $requests[] = array( 'method' => $this->setting( 'BanMethod', 'BAN' ), 'url' => $server . '/',
                        'headers' => array_merge( $base, array(
                            $this->setting( 'BanHeader', 'X-Ban-Tags' ) . ': ' . self::tagRegex( $chunk ),
                            'X-Ban-Header: ' . ( $this->tagHeader !== '' ? $this->tagHeader : 'xkey' ) ) ),
                        'body' => null, 'label' => 'ban tags ' . implode( ' ', $chunk ) );
                }
            }
            if ( $batch->isAll() && $mode === 'none' )
            {
                foreach ( $this->hostsOf( $batch ) as $host )
                    $requests[] = $this->banPath( $server, $base, $host, '^/' );
            }
            if ( $this->enabled( 'UrlPurges', true ) )
            {
                foreach ( $batch->urls() as $url )
                {
                    $parts = parse_url( $url );
                    $path = ( isset( $parts['path'] ) ? $parts['path'] : '/' ) . ( isset( $parts['query'] ) ? '?' . $parts['query'] : '' );
                    $requests[] = array( 'method' => $this->setting( 'UrlMethod', 'PURGE' ), 'url' => $server . $path,
                        'headers' => array_merge( $base, array( 'Host: ' . $parts['host'] ) ), 'body' => null, 'label' => 'url ' . $url );
                }
                foreach ( $batch->prefixes() as $prefix )
                {
                    $parts = parse_url( $prefix );
                    $requests[] = $this->banPath( $server, $base, $parts['host'], '^' . preg_quote( isset( $parts['path'] ) ? $parts['path'] : '/', '' ) );
                }
            }
        }
        return $requests;
    }

    private function banPath( $server, array $base, $host, $regex )
    {
        return array( 'method' => $this->setting( 'BanMethod', 'BAN' ), 'url' => $server . '/',
            'headers' => array_merge( $base, array( 'X-Ban-Url: ' . $regex, 'X-Ban-Host: ' . $host ) ),
            'body' => null, 'label' => 'ban ' . $host . ' ' . $regex );
    }

    /** The hosts of the batch's URLs, or of the general SiteUrls[] when it has none. */
    private function hostsOf( expProxyPurgeBatch $batch )
    {
        $hosts = array();
        foreach ( array_merge( $batch->urls(), $batch->prefixes(), expProxyPurge::siteUrls() ) as $url )
        {
            $host = parse_url( $url, PHP_URL_HOST );
            if ( $host )
                $hosts[$host] = true;
        }
        return array_keys( $hosts );
    }

    /**
     * A regular expression matching any of the tags as a whole word in a space- or comma-separated header.
     * It holds no space: Varnish ends a ban argument at the first space (quoting does not help), so a
     * separator class of "[ ,]" made the BAN fail with "Regex compile error". "[[:space:],]" matches the same.
     */
    public static function tagRegex( array $tags )
    {
        $quoted = array();
        foreach ( $tags as $tag )
            $quoted[] = preg_quote( $tag, '' );
        return '(^|[[:space:],])(' . implode( '|', $quoted ) . ')([[:space:],]|$)';
    }

    public function check()
    {
        $problems = array();
        if ( !$this->listSetting( 'Servers' ) )
            $problems[] = 'Servers[] is empty: give the address of each Varnish server, e.g. http://127.0.0.1:6081';
        foreach ( $this->listSetting( 'Servers' ) as $server )
        {
            if ( !preg_match( '#^https?://[^/\s]+/?$#', $server ) )
                $problems[] = 'Server "' . $server . '" is not of the form http://host:port';
        }
        if ( !in_array( strtolower( $this->setting( 'TagMode', 'xkey' ) ), array( 'xkey', 'ban', 'none' ), true ) )
            $problems[] = 'TagMode must be xkey, ban or none';
        if ( strtolower( $this->setting( 'TagMode', 'xkey' ) ) !== 'none' && $this->tagHeader === '' )
            $problems[] = 'Tag purges need the pages to carry their tags: set httpcache.ini [HttpCacheSettings] TagHeader (xkey for the xkey vmod), or TagMode=none';
        $this->notes = array();
        if ( trim( (string)$this->setting( 'AuthHeaderName' ) ) !== '' )
            $this->secretCheck( 'AuthHeaderValueFile', $problems );
        return $problems;
    }
}
