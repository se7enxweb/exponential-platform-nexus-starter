<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Consent;

/**
 * The consent facade of video tags: YouTube (loaded from youtube-nocookie.com) and Vimeo (with dnt=1). The page
 * loads nothing from the provider; the frame address is only used after the reader pressed the button, and the
 * link works without JavaScript. The same rules as the Exponential kernel library's video facade.
 */
final class VideoFacade
{
    const PROVIDERS = array( 'youtube' => 'YouTube', 'vimeo' => 'Vimeo' );

    const FRAME_HOSTS = array( 'www.youtube-nocookie.com', 'player.vimeo.com' );

    /**
     * @param string $url
     * @param int|string $start seconds
     * @return array|null array( provider, provider_name, id, frame, link ), null when the address is not a known video
     */
    public static function video( $url, $start = 0 )
    {
        $url = trim( (string)$url );
        $parts = parse_url( $url );
        if ( !$parts || empty( $parts['host'] ) || !in_array( strtolower( isset( $parts['scheme'] ) ? $parts['scheme'] : '' ), array( 'https', 'http' ), true ) )
        {
            return null;
        }
        $host = strtolower( $parts['host'] );
        $path = isset( $parts['path'] ) ? $parts['path'] : '';
        $start = max( 0, (int)$start );
        $youtubeHosts = array( 'youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com' );
        $id = null;
        if ( $host === 'youtu.be' && preg_match( '#^/([A-Za-z0-9_-]{11})$#', $path, $m ) )
        {
            $id = $m[1];
        }
        elseif ( in_array( $host, $youtubeHosts, true ) )
        {
            if ( $path === '/watch' && isset( $parts['query'] ) )
            {
                parse_str( $parts['query'], $query );
                if ( isset( $query['v'] ) && is_string( $query['v'] ) && preg_match( '/^[A-Za-z0-9_-]{11}$/', $query['v'] ) )
                {
                    $id = $query['v'];
                }
            }
            elseif ( preg_match( '#^/(?:embed|shorts|live)/([A-Za-z0-9_-]{11})/?$#', $path, $m ) )
            {
                $id = $m[1];
            }
        }
        if ( $id !== null )
        {
            return array( 'provider' => 'youtube', 'provider_name' => self::PROVIDERS['youtube'], 'id' => $id,
                          'frame' => 'https://www.youtube-nocookie.com/embed/' . $id . '?autoplay=1' . ( $start ? '&start=' . $start : '' ),
                          'link' => 'https://www.youtube.com/watch?v=' . $id . ( $start ? '&t=' . $start . 's' : '' ) );
        }
        if ( ( $host === 'vimeo.com' || $host === 'www.vimeo.com' ) && preg_match( '#^/([0-9]{1,12})/?$#', $path, $m ) )
        {
            $id = $m[1];
        }
        elseif ( $host === 'player.vimeo.com' && preg_match( '#^/video/([0-9]{1,12})/?$#', $path, $m ) )
        {
            $id = $m[1];
        }
        if ( $id !== null )
        {
            return array( 'provider' => 'vimeo', 'provider_name' => self::PROVIDERS['vimeo'], 'id' => $id,
                          'frame' => 'https://player.vimeo.com/video/' . $id . '?autoplay=1&dnt=1' . ( $start ? '#t=' . $start . 's' : '' ),
                          'link' => 'https://vimeo.com/' . $id . ( $start ? '#t=' . $start . 's' : '' ) );
        }
        return null;
    }
}
