<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

/**
 * LiteSpeed operations: the kill switch, the cross-user check and the server configuration the installers write.
 *
 * Kill switch: kill() switches the kernel's LiteSpeed headers to no-cache on every runtime at once
 * (ezpLiteSpeedCache::kill(), a file in var/) and purges everything LSCache holds for the vhost
 * (X-LiteSpeed-Purge: *). revive() switches it off again. Both from the console (bin/php/litespeed.php) and from
 * the status page.
 *
 * Cross-user check: check() asks each CheckUrls[] page twice as an anonymous visitor (no cookie at all) through
 * LiteSpeed and looks for any CheckMarkers[] text that only a signed-in visitor's page holds (the sign-out link by
 * default). Found once, caching is switched off with the kill switch, the log gets an ALERT and the status page
 * says why. The cron part exp_proxy_purge runs it every time (when [LiteSpeedSettings] Check=enabled).
 */
class expProxyPurgeLiteSpeed
{
    private static function setting( $name, $default )
    {
        $ini = eZINI::instance( 'exp_proxy_purge.ini' );
        return $ini->hasVariable( 'LiteSpeedSettings', $name ) ? $ini->variable( 'LiteSpeedSettings', $name ) : $default;
    }

    /** @return expProxyPurgeLitespeedDriver[] */
    public static function drivers()
    {
        return array_filter( expProxyPurge::drivers(), function ( $d ) { return $d instanceof expProxyPurgeLitespeedDriver; } );
    }

    /** What the status page and the console show. */
    public static function state()
    {
        $kernel = class_exists( 'ezpLiteSpeedCache' );
        $settings = $kernel ? ezpLiteSpeedCache::settings() : array();
        return array(
            'kernel' => $kernel,
            'enabled' => $kernel ? $settings['enabled'] : 'n/a',
            'signed_in' => $kernel ? $settings['signedIn'] : '',
            'public_max_age' => $kernel ? $settings['publicMaxAge'] : 0,
            'private_max_age' => $kernel ? $settings['privateMaxAge'] : 0,
            'tag_prefix' => $kernel ? ezpLiteSpeedCache::tagPrefix( $settings ) : '',
            'killed' => $kernel && ezpLiteSpeedCache::killed(),
            'kill_reason' => $kernel ? ezpLiteSpeedCache::killReason() : '',
            'drivers' => array_keys( self::drivers() ),
            'check' => self::setting( 'Check', 'enabled' ) === 'enabled',
        );
    }

    /**
     * Everything LSCache holds for the site's vhost ("*"), through every LiteSpeed driver: by the header of the
     * response in flight when there is one, and over HTTP (the purge endpoint) always, so it also works from the
     * console.
     *
     * @return array driver name => results
     */
    public static function purgeEverything( $dryRun = false )
    {
        $out = array();
        $http = expProxyPurgeHttp::fromIni( $dryRun );
        foreach ( self::drivers() as $name => $driver )
        {
            if ( expProxyPurge::isWebRequest() && !headers_sent() && $driver->delivery() !== 'http' )
                header( 'X-LiteSpeed-Purge: *', false );
            $results = array();
            foreach ( $driver->everythingRequests() as $request )
                $results[] = $http->send( $request );
            expProxyPurge::log( 'PURGE * ' . $name . ': ' . count( $results ) . ' request(s)' );
            $out[$name] = $results;
        }
        return $out;
    }

    /** Kill switch on: no-cache from now on, everything purged. */
    public static function kill( $reason )
    {
        if ( !class_exists( 'ezpLiteSpeedCache' ) )
            return false;
        $ok = ezpLiteSpeedCache::kill( true, $reason );
        expProxyPurge::log( 'KILL SWITCH ON: ' . $reason );
        self::purgeEverything();
        return $ok;
    }

    /** Kill switch off: the kernel's LiteSpeed headers again. */
    public static function revive()
    {
        if ( !class_exists( 'ezpLiteSpeedCache' ) )
            return false;
        expProxyPurge::log( 'KILL SWITCH OFF' );
        return ezpLiteSpeedCache::kill( false );
    }

    /**
     * The cross-user check (see the class). Each URL is asked twice, so the second answer comes from LSCache when
     * the page is kept.
     *
     * @param callable|null $fetch function( $url ) returning array( status, headers (lower-case name => value), body ), for the tests
     * @return array ok (bool), problems (string[]), leaks (string[]: X-LiteSpeed headers that reached the visitor), checked (int)
     */
    public static function check( $fetch = null, $act = true )
    {
        $urls = array_values( array_filter( array_map( 'trim', (array)self::setting( 'CheckUrls', array() ) ), 'strlen' ) );
        if ( !$urls )
        {
            foreach ( expProxyPurge::siteUrls() as $site )
                $urls[] = $site . '/';
        }
        $markers = array_values( array_filter( (array)self::setting( 'CheckMarkers', array( '/user/logout' ) ), 'strlen' ) );
        $fetch = $fetch ?: array( __CLASS__, 'fetch' );
        $problems = array();
        $leaks = array();
        $checked = 0;
        foreach ( $urls as $url )
        {
            for ( $i = 0; $i < 2; $i++ )
            {
                list( $status, $headers, $body ) = call_user_func( $fetch, $url );
                $checked++;
                foreach ( $markers as $marker )
                {
                    if ( $status === 200 && strpos( (string)$body, (string)$marker ) !== false )
                        $problems[] = sprintf( '%s answered an anonymous visitor with "%s" (a signed-in page; X-LiteSpeed-Cache: %s)',
                            $url, $marker, isset( $headers['x-litespeed-cache'] ) ? $headers['x-litespeed-cache'] : 'none' );
                }
                foreach ( array( 'x-litespeed-tag', 'x-litespeed-cache-control', 'x-litespeed-vary', 'x-litespeed-purge' ) as $name )
                {
                    if ( isset( $headers[$name] ) )
                        $leaks[$name . ' on ' . $url] = true;
                }
            }
        }
        $problems = array_values( array_unique( $problems ) );
        if ( $problems && $act )
        {
            expProxyPurge::log( 'ALERT cross-user check: ' . implode( '; ', $problems ) );
            if ( class_exists( 'eZDebug' ) )
                eZDebug::writeError( 'LiteSpeed cross-user check failed; caching switched off: ' . implode( '; ', $problems ), __METHOD__ );
            self::kill( 'cross-user check: ' . $problems[0] );
        }
        return array( 'ok' => !$problems, 'problems' => $problems, 'leaks' => array_keys( $leaks ), 'checked' => $checked );
    }

    /** GET without cookies, through the site's address (and Servers[] of the first LiteSpeed driver when set). */
    public static function fetch( $url )
    {
        if ( !function_exists( 'curl_init' ) )
            return array( 0, array(), '' );
        $headers = array();
        $ch = curl_init( $url );
        curl_setopt_array( $ch, array(
            CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => false, CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_TIMEOUT => 10,
            CURLOPT_USERAGENT => 'exp_proxy_purge-check/1.1', CURLOPT_ENCODING => '',
            CURLOPT_HEADERFUNCTION => function ( $c, $line ) use ( &$headers ) {
                $pos = strpos( $line, ':' );
                if ( $pos !== false )
                    $headers[strtolower( trim( substr( $line, 0, $pos ) ) )] = trim( substr( $line, $pos + 1 ) );
                return strlen( $line );
            },
        ) );
        $body = curl_exec( $ch );
        $status = (int)curl_getinfo( $ch, CURLINFO_RESPONSE_CODE );
        curl_close( $ch );
        return array( $status, $headers, $body === false ? '' : (string)$body );
    }

    // ── Server configuration ─────────────────────────────────────────────

    /**
     * The LSCache part of the server configuration for this installation (pure apart from settings), as the
     * installers write it.
     *
     * @param string $edition ols (OpenLiteSpeed vhconf.conf), lsws (LiteSpeed Enterprise, Apache-style vhost
     *                        directives) or htaccess (the fallback where the server configuration cannot be written)
     * @param array $options cachePath (ols), signedIn (vary adds the vary rule), purgeFrom (trusted addresses for
     *                       PURGE), disable (true: the one-step disable: the same file with caching off)
     * @return string
     */
    public static function serverConfig( $edition, array $options = array() )
    {
        $cachePath = isset( $options['cachePath'] ) ? (string)$options['cachePath'] : '/usr/local/lsws/cachedata/$VH_NAME';
        $purgeFrom = isset( $options['purgeFrom'] ) ? (array)$options['purgeFrom'] : array( '127.0.0.1' );
        $off = !empty( $options['disable'] );
        $drop = array( 'utm*', 'gclid', 'fbclid', 'msclkid', 'mc_*' );
        $trusted = implode( ', ', array_map( function ( $a ) { return $a . 'T'; }, $purgeFrom ) );
        switch ( $edition )
        {
            case 'ols':
                $out = "# Exponential: LiteSpeed Cache (written by the installer; exp_proxy_purge serverConfig ols)\n"
                     . "# The cache is off for every response the application does not mark (enableCache 0, enablePrivateCache 0):\n"
                     . "# Exponential's X-LiteSpeed-Cache-Control switches it on per page.\n"
                     . "module cache {\n"
                     . "  ls_enabled              " . ( $off ? '0' : '1' ) . "\n"
                     . "  storagePath             $cachePath\n"
                     . "  enableCache             0\n"
                     . "  enablePrivateCache      0\n"
                     . "  checkPublicCache        " . ( $off ? '0' : '1' ) . "\n"
                     . "  checkPrivateCache       " . ( $off ? '0' : '1' ) . "\n";
                foreach ( $drop as $p )
                    $out .= "  CacheKeyModify          -qs:$p\n";
                $out .= "}\n\n"
                     . "# LiteSpeed removes X-LiteSpeed-Purge itself, but sends X-LiteSpeed-Cache-Control, -Tag and -Vary on to the\n"
                     . "# visitor with an answer that was not served from the cache (OpenLiteSpeed 1.9.6): unset them here. Add the\n"
                     . "# same extraHeaders to every context that serves the site (the PHP context, or the proxy context for\n"
                     . "# PHP-FPM or Velocity).\n"
                     . "context / {\n"
                     . "  location                \$DOC_ROOT/\n"
                     . "  allowBrowse             1\n"
                     . "  extraHeaders            <<<END_extraHeaders\n"
                     . "unset X-LiteSpeed-Tag\nunset X-LiteSpeed-Cache-Control\nunset X-LiteSpeed-Vary\n"
                     . "  END_extraHeaders\n"
                     . "}\n\n"
                     . "# server level (httpd_config.conf): PURGE requests from the cron host only (trailing T = trusted);\n"
                     . "# every other address gets 405.\n"
                     . "# accessControl { allow ALL, $trusted }\n";
                return $out;
            case 'lsws':
                $out = "# Exponential: LiteSpeed Cache on LiteSpeed Enterprise (virtual host, Apache-style directives;\n"
                     . "# written by the installer; exp_proxy_purge serverConfig lsws). Server level: Cache Storage Path set,\n"
                     . "# Enable Cache = No, Enable Private Cache = No, Check Public/Private Cache = Yes; Exponential's\n"
                     . "# X-LiteSpeed-Cache-Control switches the cache on per page.\n"
                     . "<IfModule LiteSpeed>\n"
                     . "  CacheLookup " . ( $off ? 'off' : 'on' ) . "\n";
                foreach ( $drop as $p )
                    $out .= "  CacheKeyModify -qs:$p\n";
                $out .= "  Header unset X-LiteSpeed-Tag\n  Header unset X-LiteSpeed-Cache-Control\n  Header unset X-LiteSpeed-Vary\n"
                     . "</IfModule>\n"
                     . "# Server > Security > Access Control > Allowed List: $trusted (PURGE from the cron host only)\n";
                return $out;
            case 'htaccess':
                return "# Exponential: LiteSpeed Cache, FALLBACK ONLY (exp_proxy_purge serverConfig htaccess).\n"
                     . "# Discouraged: LiteSpeed reads and rewrites .htaccess per directory on every request, which costs real\n"
                     . "# load in production, and a rule here can be changed by anyone who can write the docroot. Put these\n"
                     . "# lines in the vhost configuration instead (serverConfig ols or lsws) whenever you can.\n"
                     . "# Never add a cache-control rewrite rule (E=cache-control:...) here: it caches every answer, also\n"
                     . "# those that set cookies (tested on OpenLiteSpeed 1.9.6).\n"
                     . "<IfModule LiteSpeed>\n"
                     . "  CacheLookup " . ( $off ? 'off' : 'on' ) . "\n"
                     . "</IfModule>\n";
        }
        return '';
    }
}
