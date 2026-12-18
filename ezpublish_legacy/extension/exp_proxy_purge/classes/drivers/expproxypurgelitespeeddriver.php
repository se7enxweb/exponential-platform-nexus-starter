<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

/**
 * LiteSpeed (OpenLiteSpeed and LiteSpeed Enterprise) with its cache module LSCache.
 *
 * LSCache is told what to purge by the response header X-LiteSpeed-Purge
 * (https://docs.litespeedtech.com/lscache/devguide/controls/, "Purge"): the server reads it from a response of
 * its own vhost and drops every cached page carrying one of the tags (tag purges) or the exact URL (url=),
 * and removes the header before the response leaves the server. There are three ways to get it there
 * (Delivery):
 *
 *   header - the default. A publish made in a web request (the admin's content/edit, a front-end edit) sends the
 *            header with its own response, as LiteSpeed's own plugins do: nothing else is asked of the server and
 *            the purge cannot fail on the way. Where no response is in flight (cron parts, console commands,
 *            imports, the queue) or the response went out before the change (output already sent), the batch
 *            is sent over HTTP as with "http" below, automatically.
 *   both   - the header and the HTTP request, always.
 *   http   - the HTTP request only: a POST to the purge endpoint of the site (PurgePath, the module view
 *            exp_proxy_purge/lspurge), through the LiteSpeed listener of Servers[] with the site's Host, carrying
 *            the token of TokenFile (mode 0600). The endpoint checks the token and the caller's address and
 *            answers with the X-LiteSpeed-Purge header, which LiteSpeed applies. URLs can also go as PURGE
 *            requests (UrlMethod=PURGE) where the server allows that method from the caller.
 *
 * Tags carry the installation's prefix (the kernel's ezpLiteSpeedCache::tagPrefix(), the same the pages were
 * tagged with), so installations sharing one LiteSpeed vhost never purge each other's pages. "Everything" is the
 * installation's ez-all tag, never "*" (which empties the whole vhost): the kill switch alone sends "*".
 */
class expProxyPurgeLitespeedDriver extends expProxyPurgeDriver
{
    /** Most items in one header line; LiteSpeed reads several header lines (each is applied). */
    const ITEMS_PER_HEADER = 50;

    public function delivery()
    {
        $mode = strtolower( (string)$this->setting( 'Delivery', 'header' ) );
        return in_array( $mode, array( 'header', 'both', 'http' ), true ) ? $mode : 'header';
    }

    /** The prefix of every tag: the kernel's (TagPrefix=inherit), a value of its own, or none. */
    public function tagPrefix()
    {
        $own = trim( (string)$this->setting( 'TagPrefix', 'inherit' ) );
        if ( strtolower( $own ) === 'inherit' )
            return class_exists( 'ezpLiteSpeedCache' ) ? ezpLiteSpeedCache::tagPrefix() : '';
        if ( strtolower( $own ) === 'none' )
            return '';
        return preg_match( '/^[A-Za-z0-9_.-]{1,16}$/', $own ) ? $own : '';
    }

    /**
     * The values of the X-LiteSpeed-Purge header lines for a batch (pure, apart from the prefix).
     *
     * Tags are written bare and comma-separated, several to a line (the documentation's "tag=" may be left out for
     * tags). A URL is its own line holding the bare path and query: OpenLiteSpeed 1.9.6 ignored the documented
     * "url=" form and lists of URLs, and purged a bare path, for the Host of the response that carried it (tested).
     * With Stale=enabled every line starts with "stale," and LiteSpeed serves the old copy to the visitors who ask
     * while one request renders the page again (Varnish's grace).
     *
     * @param string|null $host only the URLs of this host (the response's own; null: every URL)
     * @return string[]
     */
    public function headerValues( expProxyPurgeBatch $batch, $host = null )
    {
        $prefix = $this->tagPrefix();
        $stale = $this->enabled( 'Stale', false ) ? 'stale,' : '';
        $values = array();
        $tags = array();
        foreach ( $batch->isAll() ? array( 'ez-all' ) : $batch->tags() as $tag )
            $tags[] = $prefix . $tag;
        foreach ( self::chunks( array_values( array_unique( $tags ) ), self::ITEMS_PER_HEADER ) as $chunk )
            $values[] = $stale . implode( ',', $chunk );
        foreach ( $this->urlPaths( $batch, $host ) as $path )
            $values[] = $stale . $path;
        return $values;
    }

    /**
     * The paths (with query) of the batch's URLs and prefixes, of one host or all; a path holding a comma, a blank or
     * a quote is left out (purged by its tags).
     *
     * @return string[]
     */
    public function urlPaths( expProxyPurgeBatch $batch, $host = null )
    {
        if ( !$this->enabled( 'UrlPurges', true ) )
            return array();
        $paths = array();
        foreach ( array_merge( $batch->urls(), $batch->prefixes() ) as $url )
        {
            $parts = parse_url( $url );
            if ( $host !== null && strcasecmp( (string)( $parts['host'] ?? '' ), (string)$host ) !== 0 )
                continue;
            $path = ( isset( $parts['path'] ) ? $parts['path'] : '/' ) . ( isset( $parts['query'] ) ? '?' . $parts['query'] : '' );
            if ( strpbrk( $path, ", \t\"'" ) === false )
                $paths[$path] = true;
        }
        return array_keys( $paths );
    }

    /** The host of the response in flight, without a port. */
    public static function currentHost()
    {
        $host = isset( $_SERVER['HTTP_HOST'] ) ? (string)$_SERVER['HTTP_HOST'] : '';
        return strtolower( preg_replace( '/:\d+$/', '', $host ) );
    }

    /** Whether a host is one of the site's (SiteUrls[]), so a purge header of its response reaches the site's vhost. */
    public static function isSiteHost( $host )
    {
        foreach ( expProxyPurge::siteUrls() as $site )
        {
            if ( strcasecmp( (string)parse_url( $site, PHP_URL_HOST ), (string)$host ) === 0 )
                return true;
        }
        return false;
    }

    /**
     * The response headers that carry the batch, for the request in flight (expProxyPurge::deliverHeaders()): the
     * tags, and the URLs of the response's own host.
     */
    public function responseHeaders( expProxyPurgeBatch $batch )
    {
        if ( $this->delivery() === 'http' )
            return array();
        $out = array();
        foreach ( $this->headerValues( $batch, self::currentHost() ) as $value )
            $out[] = 'X-LiteSpeed-Purge: ' . $value;
        return $out;
    }

    /**
     * What is still to be sent over HTTP after the response's header carried the batch: everything with
     * Delivery=both; with Delivery=header, the URLs of other hosts (a header purges URLs of its own host only), and
     * the whole batch when the response is not one of the site's hosts (an admin on a host of its own may be another
     * LiteSpeed vhost, which the site's pages are not in). null when nothing is left.
     *
     * @return expProxyPurgeBatch|null
     */
    public function remainderAfterHeader( expProxyPurgeBatch $batch, $host = null )
    {
        $host = $host !== null ? $host : self::currentHost();
        if ( $this->delivery() === 'both' || !self::isSiteHost( $host ) )
            return $batch;
        $rest = new expProxyPurgeBatch();
        foreach ( array_merge( $batch->urls(), $batch->prefixes() ) as $url )
        {
            if ( strcasecmp( (string)parse_url( $url, PHP_URL_HOST ), $host ) !== 0 )
                $rest->addUrl( $url );
        }
        return $rest->isEmpty() ? null : $rest;
    }

    /**
     * The HTTP requests: one POST per server (or per site URL when Servers[] is empty) to the purge endpoint,
     * with the site's Host; URLs as PURGE requests when UrlMethod=PURGE.
     */
    public function requests( expProxyPurgeBatch $batch )
    {
        $token = self::readSecretFile( $this->setting( 'TokenFile' ), $error );
        $base = array( 'Content-Type: application/json' );
        if ( $token !== null )
            $base[] = 'X-Exp-Purge-Token: ' . $token;
        $purgePath = '/' . ltrim( (string)$this->setting( 'PurgePath', '/exp_proxy_purge/lspurge' ), '/' );
        $urlMethod = strtoupper( (string)$this->setting( 'UrlMethod', 'endpoint' ) );
        $servers = array_map( function ( $s ) { return rtrim( $s, '/' ); }, $this->listSetting( 'Servers' ) );

        // each site: its host; through each server, or straight to the site URL
        $targets = array();
        foreach ( expProxyPurge::siteUrls() as $site )
        {
            $host = parse_url( $site, PHP_URL_HOST );
            if ( !$host )
                continue;
            if ( $servers )
            {
                foreach ( $servers as $server )
                    $targets[] = array( $server, $host );
            }
            else
            {
                $targets[] = array( $site, $host );
            }
        }

        $purgeUrls = array();
        if ( $urlMethod === 'PURGE' )
            $purgeUrls = array_merge( $batch->urls(), $batch->prefixes() );
        $tagsOnly = expProxyPurgeBatch::fromArray( array( 'all' => $batch->isAll(), 'tags' => $batch->tags() ) );

        $requests = array();
        $seen = array();
        foreach ( $targets as $target )
        {
            list( $server, $host ) = $target;
            $key = $server . '|' . $host;
            if ( isset( $seen[$key] ) )
                continue;
            $seen[$key] = true;
            // the tags, and (unless they go as PURGE requests) the URLs of this host, which only a response of this
            // host can purge
            $lines = $this->headerValues( $urlMethod === 'PURGE' ? $tagsOnly : $batch, $host );
            if ( $lines )
            {
                $requests[] = array( 'method' => 'POST', 'url' => $server . $purgePath,
                    'headers' => array_merge( $base, array( 'Host: ' . $host ) ),
                    'body' => json_encode( array( 'purge' => $lines ), JSON_UNESCAPED_SLASHES ), 'strict' => true,
                    'label' => 'lspurge ' . $host . ' (' . count( $lines ) . ' line(s))' );
            }
        }
        foreach ( $purgeUrls as $url )
        {
            $parts = parse_url( $url );
            $path = ( isset( $parts['path'] ) ? $parts['path'] : '/' ) . ( isset( $parts['query'] ) ? '?' . $parts['query'] : '' );
            foreach ( $servers ?: array( $parts['scheme'] . '://' . $parts['host'] ) as $server )
            {
                $requests[] = array( 'method' => 'PURGE', 'url' => $server . $path,
                    'headers' => array( 'Host: ' . $parts['host'] ), 'body' => null, 'label' => 'url ' . $url );
            }
        }
        return $requests;
    }

    /** The HTTP requests that empty everything LSCache holds for the site's vhost ("*"), one per server and host. */
    public function everythingRequests()
    {
        $requests = array();
        foreach ( $this->requests( expProxyPurgeBatch::fromArray( array( 'tags' => array( 'ez-all' ) ) ) ) as $request )
        {
            if ( $request['method'] !== 'POST' )
                continue;
            $request['body'] = json_encode( array( 'purge' => array( '*' ) ) );
            $request['label'] = str_replace( '(1 line(s))', '*', $request['label'] );
            $requests[] = $request;
        }
        return $requests;
    }

    public function check()
    {
        $problems = array();
        $delivery = strtolower( (string)$this->setting( 'Delivery', 'header' ) );
        if ( !in_array( $delivery, array( 'header', 'both', 'http' ), true ) )
            $problems[] = 'Delivery must be header, both or http';
        if ( !class_exists( 'ezpLiteSpeedCache' ) && strtolower( (string)$this->setting( 'TagPrefix', 'inherit' ) ) === 'inherit' )
            $problems[] = 'The kernel has no LiteSpeed support (ezpLiteSpeedCache, Exponential 6.0.15 or later): the pages carry no X-LiteSpeed-Tag, so tag purges match nothing';
        foreach ( $this->listSetting( 'Servers' ) as $server )
        {
            if ( !preg_match( '#^https?://[^/\s]+/?$#', $server ) )
                $problems[] = 'Server "' . $server . '" is not of the form http://host:port';
        }
        if ( !expProxyPurge::siteUrls() )
            $problems[] = 'exp_proxy_purge.ini [GeneralSettings] SiteUrls[] is empty: purges from cron parts and the console (and URL purges) have no host to go to';
        $this->notes = array();
        $this->secretCheck( 'TokenFile', $problems, ' (purges sent over HTTP are refused without it; a publish in a web request still purges by header)' );
        return $problems;
    }

    public function describe()
    {
        $out = parent::describe();
        $out['Delivery'] = $this->delivery();
        $out['TagPrefix (in use)'] = $this->tagPrefix() !== '' ? $this->tagPrefix() : '(none)';
        return $out;
    }
}
