<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

/**
 * Any HTTP purge API: a configurable method and URL template.
 *
 * Each says how many requests a batch makes:
 *   batch - one request; the body (Body=json) is {"all":bool,"tags":[],"urls":[],"prefixes":[]}
 *   tag   - one request per tag, {tag} in UrlTemplate
 *   url   - one request per URL (and prefix), {url}, {host} and {path} in UrlTemplate
 * UrlTemplate placeholders: {tags} (all tags joined by TagSeparator), {tag}, {url}, {host}, {path};
 * every value is URL-encoded except {path}. Body: json, none, or a template with the same placeholders
 * (not encoded). Headers[] adds fixed headers; AuthHeaderName/AuthHeaderValueFile a secret one.
 */
class expProxyPurgeHttpDriver extends expProxyPurgeDriver
{
    public function requests( expProxyPurgeBatch $batch )
    {
        $template = (string)$this->setting( 'UrlTemplate' );
        if ( $template === '' )
            return array();
        $method = strtoupper( $this->setting( 'Method', 'POST' ) );
        $headers = $this->listSetting( 'Headers' );
        $auth = $this->authHeader();
        if ( $auth !== null )
            $headers[] = $auth;
        $each = strtolower( $this->setting( 'Each', 'batch' ) );
        $separator = (string)$this->setting( 'TagSeparator', ',' );
        $tags = $batch->isAll() ? array_merge( array( 'ez-all' ), $batch->tags() ) : $batch->tags();

        $sets = array();
        if ( $each === 'tag' )
        {
            foreach ( $tags as $tag )
                $sets[] = array( array( 'tag' => $tag, 'tags' => $tag, 'url' => '', 'host' => '', 'path' => '' ), 'tag ' . $tag, null );
        }
        elseif ( $each === 'url' )
        {
            foreach ( array_merge( $batch->urls(), $batch->prefixes() ) as $url )
            {
                $parts = parse_url( $url );
                $path = ( isset( $parts['path'] ) ? $parts['path'] : '/' ) . ( isset( $parts['query'] ) ? '?' . $parts['query'] : '' );
                $sets[] = array( array( 'tag' => '', 'tags' => '', 'url' => $url, 'host' => $parts['host'], 'path' => $path ), 'url ' . $url, null );
            }
        }
        elseif ( !$batch->isEmpty() )
        {
            $sets[] = array( array( 'tag' => '', 'tags' => implode( $separator, $tags ), 'url' => '', 'host' => '', 'path' => '' ),
                             'batch ' . $batch->summary(), $batch );
        }

        $requests = array();
        $bodyMode = (string)$this->setting( 'Body', 'json' );
        foreach ( $sets as $set )
        {
            list( $values, $label, $whole ) = $set;
            $body = null;
            if ( $bodyMode === 'json' && $method !== 'GET' && $method !== 'HEAD' )
            {
                $data = $whole ? $whole->toArray() : array( 'tags' => $values['tag'] !== '' ? array( $values['tag'] ) : array(),
                                                             'urls' => $values['url'] !== '' ? array( $values['url'] ) : array() );
                $body = json_encode( $data, JSON_UNESCAPED_SLASHES );
            }
            elseif ( $bodyMode !== 'json' && $bodyMode !== 'none' && $bodyMode !== '' )
            {
                $body = strtr( $bodyMode, array( '{tags}' => $values['tags'], '{tag}' => $values['tag'], '{url}' => $values['url'],
                                                 '{host}' => $values['host'], '{path}' => $values['path'] ) );
            }
            $lineHeaders = $headers;
            if ( $body !== null )
                $lineHeaders[] = 'Content-Type: ' . $this->setting( 'ContentType', $bodyMode === 'json' ? 'application/json' : 'text/plain' );
            $requests[] = array( 'method' => $method, 'url' => self::fill( $template, $values, array( 'path' ) ),
                                 'headers' => $lineHeaders, 'body' => $body, 'label' => $label );
        }
        return $requests;
    }

    public function check()
    {
        $problems = array();
        if ( !preg_match( '#^https?://#', (string)$this->setting( 'UrlTemplate' ) ) )
            $problems[] = 'UrlTemplate must be an http(s) URL, e.g. https://purge.example.com/api?tags={tags}';
        if ( !in_array( strtolower( $this->setting( 'Each', 'batch' ) ), array( 'batch', 'tag', 'url' ), true ) )
            $problems[] = 'Each must be batch, tag or url';
        $this->notes = array();
        if ( trim( (string)$this->setting( 'AuthHeaderName' ) ) !== '' )
            $this->secretCheck( 'AuthHeaderValueFile', $problems );
        return $problems;
    }
}
