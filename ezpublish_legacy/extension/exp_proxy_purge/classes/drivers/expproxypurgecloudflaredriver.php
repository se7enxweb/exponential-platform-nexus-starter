<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

/**
 * Cloudflare: POST <ApiBase>/zones/<ZoneId>/purge_cache with an API token (permission Zone, Cache
 * Purge) read from TokenFile, a file of mode 0600 outside the web root; never put the token itself in
 * an INI file.
 *
 *   TagPurge=enabled     tags in "tags" (needs a plan with purge by cache tag, historically Enterprise,
 *                        and the pages sending Cache-Tag: httpcache.ini TagHeader=Cache-Tag)
 *   TagPurge=disabled    tags are not sent; the URLs of the change are purged ("files") instead
 *   PrefixPurge=enabled  prefixes in "prefixes" (host/path, no scheme), and "everything" as the
 *                        prefixes of SiteUrls[]; otherwise "everything" purges the zone only with
 *                        PurgeEverything=enabled
 * At most ItemsPerRequest (30) items go in one call, Cloudflare's limit per request.
 */
class expProxyPurgeCloudflareDriver extends expProxyPurgeDriver
{
    const API_BASE = 'https://api.cloudflare.com/client/v4';

    /**
     * The JSON bodies for a batch.
     *
     * @return array[] each: payload (array) and label
     */
    public function payloads( expProxyPurgeBatch $batch )
    {
        $size = max( 1, (int)$this->setting( 'ItemsPerRequest', 30 ) );
        $payloads = array();
        if ( $batch->isAll() )
        {
            if ( $this->enabled( 'PurgeEverything', false ) )
                return array( array( 'payload' => array( 'purge_everything' => true ), 'label' => 'everything' ) );
            if ( $this->enabled( 'PrefixPurge', false ) )
            {
                $prefixes = array();
                foreach ( expProxyPurge::siteUrls() as $site )
                    $prefixes[] = self::prefixOf( $site );
                foreach ( self::chunks( array_values( array_unique( $prefixes ) ), $size ) as $chunk )
                    $payloads[] = array( 'payload' => array( 'prefixes' => $chunk ), 'label' => 'site prefixes' );
            }
        }
        if ( $batch->tags() && $this->enabled( 'TagPurge', false ) )
        {
            foreach ( self::chunks( $batch->tags(), $size ) as $chunk )
                $payloads[] = array( 'payload' => array( 'tags' => $chunk ), 'label' => 'tags ' . implode( ',', $chunk ) );
        }
        foreach ( self::chunks( $batch->urls(), $size ) as $chunk )
            $payloads[] = array( 'payload' => array( 'files' => $chunk ), 'label' => 'urls ' . count( $chunk ) );
        if ( $batch->prefixes() && $this->enabled( 'PrefixPurge', false ) )
        {
            $prefixes = array_map( array( __CLASS__, 'prefixOf' ), $batch->prefixes() );
            foreach ( self::chunks( $prefixes, $size ) as $chunk )
                $payloads[] = array( 'payload' => array( 'prefixes' => $chunk ), 'label' => 'prefixes ' . count( $chunk ) );
        }
        return $payloads;
    }

    /** "https://www.example.com/news/" -> "www.example.com/news/", the form purge by prefix takes. */
    public static function prefixOf( $url )
    {
        return preg_replace( '#^https?://#i', '', (string)$url );
    }

    public function requests( expProxyPurgeBatch $batch )
    {
        $token = expProxyPurgeDriver::readSecretFile( $this->setting( 'TokenFile' ), $error );
        $url = rtrim( $this->setting( 'ApiBase', self::API_BASE ), '/' ) . '/zones/' . rawurlencode( (string)$this->setting( 'ZoneId' ) ) . '/purge_cache';
        $requests = array();
        foreach ( $this->payloads( $batch ) as $item )
        {
            $requests[] = array( 'method' => 'POST', 'url' => $url,
                'headers' => array( 'Authorization: Bearer ' . ( $token !== null ? $token : '(missing)' ), 'Content-Type: application/json' ),
                'body' => json_encode( $item['payload'], JSON_UNESCAPED_SLASHES ), 'label' => $item['label'], 'strict' => true );
        }
        return $requests;
    }

    public function send( expProxyPurgeBatch $batch, expProxyPurgeHttp $http )
    {
        if ( !$http->isDryRun() && expProxyPurgeDriver::readSecretFile( $this->setting( 'TokenFile' ), $error ) === null )
        {
            return array( array( 'ok' => false, 'status' => 0, 'attempts' => 0, 'error' => 'TokenFile: ' . $error, 'dry_run' => false,
                                 'request' => array( 'method' => 'POST', 'url' => '(not sent)', 'headers' => array(), 'body' => null, 'label' => 'cloudflare' ) ) );
        }
        $results = array();
        foreach ( $this->requests( $batch ) as $request )
        {
            $result = $http->send( $request );
            // Cloudflare answers 200 with {"success":false} for some refusals
            if ( $result['ok'] && !$result['dry_run'] && isset( $result['body'] ) )
            {
                $answer = json_decode( (string)$result['body'], true );
                if ( is_array( $answer ) && isset( $answer['success'] ) && !$answer['success'] )
                {
                    $result['ok'] = false;
                    $result['error'] = 'the API answered success=false';
                }
            }
            $results[] = $result;
        }
        return $results;
    }

    public function check()
    {
        $problems = array();
        if ( !preg_match( '/^[0-9a-f]{32}$/i', (string)$this->setting( 'ZoneId' ) ) )
            $problems[] = 'ZoneId must be the 32-character zone ID (dashboard, Overview, API section)';
        $this->notes = array();
        $this->secretCheck( 'TokenFile', $problems );
        if ( $this->enabled( 'TagPurge', false ) && strcasecmp( $this->tagHeader, 'Cache-Tag' ) !== 0 )
            $problems[] = 'TagPurge=enabled, but the pages do not send Cache-Tag: set httpcache.ini [HttpCacheSettings] TagHeader=Cache-Tag';
        return $problems;
    }

    public function describe()
    {
        $out = parent::describe();
        $out['ApiBase'] = $this->setting( 'ApiBase', self::API_BASE );
        return $out;
    }
}
