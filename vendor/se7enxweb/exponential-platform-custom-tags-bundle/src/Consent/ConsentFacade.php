<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Consent;

use Symfony\Component\Yaml\Yaml;

/**
 * The consent facade of third-party library tags (consent: <kind> in the library yaml), with the same rules as the
 * Exponential kernel library: the page loads nothing from the provider; the frame address is used only after the
 * reader pressed the button (exp-consent-facade.js), and the link works without JavaScript.
 *
 * Kinds: video (YouTube, Vimeo), embed (a provider of the provider table, named by the tag's provider attribute),
 * frame (an https address on an allowed host), map, route, street_view and weather. Every frame must be https and
 * on a host of the allow-list: the kernel's ConsentFrameHosts[] (consent-providers.yaml) and the project's own
 * consent_frame_hosts. Anything else gives null, and the template shows that the content cannot be shown.
 *
 * consent-providers.yaml is written by exponential:custom-tags:sync from the kernel's provider table.
 */
final class ConsentFacade
{
    const KINDS = array( 'video', 'embed', 'frame', 'map', 'route', 'street_view', 'weather' );

    /** route mode => array( Google Maps directions flag of the frame, travelmode of the link ) */
    const ROUTE_MODES = array( 'driving' => array( 'd', 'driving' ), 'walking' => array( 'w', 'walking' ),
                               'cycling' => array( 'b', 'bicycling' ), 'transit' => array( 'r', 'transit' ) );

    const WEATHER_LAYERS = array( 'wind', 'rain', 'temp', 'clouds' );

    /** @var array provider id => array( 'name' => ..., 'patterns' => list of array( pattern, frame, link ) ) */
    private $providers;
    /** @var string[] lower case host names */
    private $frameHosts;

    /**
     * @param array $providers provider id => array( name, patterns )
     * @param string[] $frameHosts
     */
    public function __construct( array $providers, array $frameHosts )
    {
        $this->providers = $providers;
        $hosts = array();
        foreach ( array_merge( VideoFacade::FRAME_HOSTS, $frameHosts ) as $host )
        {
            $host = strtolower( trim( (string)$host ) );
            if ( preg_match( '/^[a-z0-9.-]{1,253}$/', $host ) )
            {
                $hosts[$host] = true;
            }
        }
        $this->frameHosts = array_keys( $hosts );
    }

    /**
     * @param string $file consent-providers.yaml
     * @param string[] $extraHosts the project's consent_frame_hosts
     * @return self
     */
    public static function fromFile( $file, array $extraHosts = array() )
    {
        $data = is_file( $file ) ? Yaml::parseFile( $file ) : array();
        $providers = isset( $data['providers'] ) && is_array( $data['providers'] ) ? $data['providers'] : array();
        $hosts = isset( $data['frame_hosts'] ) && is_array( $data['frame_hosts'] ) ? $data['frame_hosts'] : array();
        return new self( $providers, array_merge( $hosts, $extraHosts ) );
    }

    /** @return string[] */
    public function frameHosts()
    {
        return $this->frameHosts;
    }

    /** @return array */
    public function providers()
    {
        return $this->providers;
    }

    /**
     * @param string $kind the tag's consent kind
     * @param array $values the tag's values by attribute name
     * @param string $siteHost the host name of the site ({host} in a frame: providers that name the embedding page)
     * @return array|null array( kind, provider, provider_name, frame, link ), null when the content cannot be shown
     */
    public function facade( $kind, array $values, $siteHost = 'localhost' )
    {
        $kind = (string)$kind;
        switch ( $kind )
        {
            case 'video':
                $facade = VideoFacade::video( self::value( $values, 'url' ), self::value( $values, 'start' ) );
                break;
            case 'embed':
                $facade = $this->embed( self::value( $values, 'provider' ), self::value( $values, 'url' ), $siteHost );
                break;
            case 'frame':
                $facade = self::frame( self::value( $values, 'url' ) );
                break;
            case 'map':
                $facade = self::map( $values );
                break;
            case 'route':
                $facade = self::route( $values );
                break;
            case 'street_view':
                $facade = self::streetView( $values );
                break;
            case 'weather':
                $facade = self::weather( $values );
                break;
            default:
                return null;
        }
        if ( !is_array( $facade ) || empty( $facade['frame'] ) || empty( $facade['provider'] ) )
        {
            return null;
        }
        $frame = (string)$facade['frame'];
        if ( strtolower( (string)parse_url( $frame, PHP_URL_SCHEME ) ) !== 'https'
             || !in_array( strtolower( (string)parse_url( $frame, PHP_URL_HOST ) ), $this->frameHosts, true )
             || preg_match( '/[\s"<>\\\\]/', $frame ) )
        {
            return null;
        }
        $link = isset( $facade['link'] ) ? (string)$facade['link'] : '';
        if ( !preg_match( '#^https://[A-Za-z0-9.-]{1,253}(?:[:/?\#]|$)#', $link ) || preg_match( '/[\s"<>\\\\]/', $link ) )
        {
            $link = '';
        }
        return array( 'kind' => $kind, 'provider' => (string)$facade['provider'],
                      'provider_name' => isset( $facade['provider_name'] ) ? (string)$facade['provider_name'] : (string)$facade['provider'],
                      'frame' => $frame, 'link' => $link );
    }

    /**
     * An address of a provider of the table as its frame and link (the kernel's expCustomTagMediaProviders::resolve()).
     *
     * @param string $provider
     * @param string $url
     * @param string $siteHost
     * @return array|null
     */
    public function embed( $provider, $url, $siteHost = 'localhost' )
    {
        $url = trim( (string)$url );
        if ( !isset( $this->providers[$provider] ) || $url === '' || preg_match( '/[\s"<>\\\\]/', $url ) )
        {
            return null;
        }
        $entry = $this->providers[$provider];
        $siteHost = strtolower( preg_replace( '/:\d+$/', '', (string)$siteHost ) );
        if ( !preg_match( '/^[a-z0-9.-]{1,253}$/', $siteHost ) )
        {
            $siteHost = 'localhost';
        }
        foreach ( isset( $entry['patterns'] ) ? (array)$entry['patterns'] : array() as $pattern )
        {
            if ( !is_array( $pattern ) || count( $pattern ) < 3 )
            {
                continue;
            }
            list( $regex, $frame, $link ) = array_values( $pattern );
            if ( !preg_match( '~^' . str_replace( '~', '\~', (string)$regex ) . '(?:[/?#&].*)?$~i', $url, $m ) )
            {
                continue;
            }
            $https = preg_replace( '#^http://#i', 'https://', $url );
            $replace = array( '{url}' => $https, '{u}' => rawurlencode( $https ), '{host}' => $siteHost,
                              '{h}' => strtolower( (string)parse_url( $https, PHP_URL_HOST ) ) );
            for ( $i = count( $m ) - 1; $i >= 1; $i-- )
            {
                $replace['{' . $i . '}'] = $m[$i];
                $replace['{u' . $i . '}'] = rawurlencode( $m[$i] );
            }
            return array( 'provider' => (string)$provider, 'provider_name' => isset( $entry['name'] ) ? (string)$entry['name'] : (string)$provider,
                          'frame' => strtr( (string)$frame, $replace ), 'link' => strtr( (string)$link, $replace ) );
        }
        return null;
    }

    /**
     * @param string $url
     * @return array|null
     */
    private static function frame( $url )
    {
        $url = trim( (string)$url );
        if ( !preg_match( '#^https://([A-Za-z0-9.-]{1,253})(?:[:/?\#]|$)#', $url, $m ) || preg_match( '/[\s"<>]/', $url ) )
        {
            return null;
        }
        $host = strtolower( $m[1] );
        return array( 'provider' => 'frame', 'provider_name' => $host, 'frame' => $url, 'link' => $url );
    }

    /**
     * @param array $values
     * @return array|null
     */
    private static function map( array $values )
    {
        $point = self::point( $values );
        $zoom = is_numeric( self::value( $values, 'zoom' ) ) ? max( 1, min( 19, (int)$values['zoom'] ) ) : 14;
        $address = trim( self::value( $values, 'address' ) );
        $provider = self::value( $values, 'provider' ) !== '' ? self::value( $values, 'provider' ) : 'openstreetmap';
        if ( $provider === 'google_maps' )
        {
            if ( !$point && $address === '' )
            {
                return null;
            }
            $query = $address !== '' ? $address : $point[0] . ',' . $point[1];
            return array( 'provider' => 'google_maps', 'provider_name' => 'Google Maps',
                          'frame' => 'https://maps.google.com/maps?q=' . rawurlencode( $query ) . '&z=' . $zoom . '&output=embed',
                          'link' => 'https://www.google.com/maps/search/?api=1&query=' . rawurlencode( $query ) );
        }
        if ( !$point )
        {
            return null;
        }
        list( $lat, $lon ) = $point;
        $dLon = 360 / pow( 2, $zoom );
        $dLat = $dLon / 2;
        $bbox = implode( ',', array( round( $lon - $dLon, 6 ), round( $lat - $dLat, 6 ), round( $lon + $dLon, 6 ), round( $lat + $dLat, 6 ) ) );
        return array( 'provider' => 'openstreetmap', 'provider_name' => 'OpenStreetMap',
                      'frame' => 'https://www.openstreetmap.org/export/embed.html?bbox=' . rawurlencode( $bbox ) . '&layer=mapnik&marker=' . $lat . '%2C' . $lon,
                      'link' => 'https://www.openstreetmap.org/?mlat=' . $lat . '&mlon=' . $lon . '#map=' . $zoom . '/' . $lat . '/' . $lon );
    }

    /**
     * @param array $values
     * @return array|null
     */
    private static function route( array $values )
    {
        $from = trim( self::value( $values, 'from' ) );
        $to = trim( self::value( $values, 'to' ) );
        if ( $from === '' || $to === '' )
        {
            return null;
        }
        $mode = self::value( $values, 'mode' );
        $mode = isset( self::ROUTE_MODES[$mode] ) ? self::ROUTE_MODES[$mode] : self::ROUTE_MODES['driving'];
        return array( 'provider' => 'google_maps', 'provider_name' => 'Google Maps',
                      'frame' => 'https://maps.google.com/maps?saddr=' . rawurlencode( $from ) . '&daddr=' . rawurlencode( $to ) . '&dirflg=' . $mode[0] . '&output=embed',
                      'link' => 'https://www.google.com/maps/dir/?api=1&origin=' . rawurlencode( $from ) . '&destination=' . rawurlencode( $to ) . '&travelmode=' . $mode[1] );
    }

    /**
     * @param array $values
     * @return array|null
     */
    private static function streetView( array $values )
    {
        $point = self::point( $values );
        if ( !$point )
        {
            return null;
        }
        list( $lat, $lon ) = $point;
        $heading = ( (int)self::value( $values, 'heading' ) % 360 + 360 ) % 360;
        return array( 'provider' => 'google_maps', 'provider_name' => 'Google Maps',
                      'frame' => 'https://maps.google.com/maps?layer=c&cbll=' . $lat . ',' . $lon . '&cbp=11,' . $heading . ',0,0,0&output=svembed',
                      'link' => 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=' . $lat . '%2C' . $lon . '&heading=' . $heading );
    }

    /**
     * @param array $values
     * @return array|null
     */
    private static function weather( array $values )
    {
        $point = self::point( $values );
        if ( !$point )
        {
            return null;
        }
        list( $lat, $lon ) = $point;
        $zoom = is_numeric( self::value( $values, 'zoom' ) ) ? max( 3, min( 11, (int)$values['zoom'] ) ) : 7;
        $layer = in_array( self::value( $values, 'layer' ), self::WEATHER_LAYERS, true ) ? self::value( $values, 'layer' ) : 'wind';
        return array( 'provider' => 'windy', 'provider_name' => 'Windy',
                      'frame' => 'https://embed.windy.com/embed.html?type=map&location=coordinates&metricWind=default&metricTemp=default&zoom=' . $zoom
                                 . '&overlay=' . $layer . '&product=ecmwf&level=surface&lat=' . $lat . '&lon=' . $lon . '&detailLat=' . $lat . '&detailLon=' . $lon . '&marker=true',
                      'link' => 'https://www.windy.com/?' . $layer . ',' . $lat . ',' . $lon . ',' . $zoom );
    }

    /**
     * @param array $values
     * @return array|null array( latitude, longitude ) rounded to 6 places
     */
    private static function point( array $values )
    {
        $lat = self::value( $values, 'latitude' );
        $lon = self::value( $values, 'longitude' );
        if ( !is_numeric( $lat ) || !is_numeric( $lon ) )
        {
            return null;
        }
        $lat = round( (float)$lat, 6 );
        $lon = round( (float)$lon, 6 );
        if ( $lat < -90 || $lat > 90 || $lon < -180 || $lon > 180 )
        {
            return null;
        }
        return array( $lat, $lon );
    }

    /**
     * @param array $values
     * @param string $name
     * @return string
     */
    private static function value( array $values, $name )
    {
        return isset( $values[$name] ) && is_scalar( $values[$name] ) ? trim( (string)$values[$name] ) : '';
    }
}
