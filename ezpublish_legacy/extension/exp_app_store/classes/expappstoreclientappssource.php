<?php
/**
 * File containing the expAppStoreClientAppsSource class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * Apps, not extensions: programs for phones, desktops and the browser that work with an Exponential site (the
 * Exponential App first). They are listed and described like every app, but they are never installed into the site:
 * their page links to the stores and downloads of each platform instead of an Install button.
 *
 * The list is a JSON feed: a file of the extension (share/client-apps.json) or an https address (Feed=), the same
 * shape either way:
 *
 *   { "apps": [ { "name": "se7enxweb/exponential-app", "title": "Exponential App", "description": "...",
 *                 "repository": "https://github.com/...", "url": "https://...", "license": "GPL-2.0-or-later",
 *                 "status": "supported", "latest": "0.1.0", "latest_time": 1797465600, "keywords": [...],
 *                 "platforms": [ { "id": "android", "label": "Android", "url": "https://...", "kind": "download" } ] } ] }
 *
 * The summaries have type exponential-client-app and client_app true; the display rules let that type through
 * ([DisplayRules] AllowClientApps, enabled by default), the installer refuses it.
 */
class expAppStoreClientAppsSource extends expAppStoreSource
{
    /** The Composer-style type of a client app */
    const TYPE = 'exponential-client-app';

    /** The platform ids, in the order a page lists them */
    const PLATFORMS = array( 'ios', 'android', 'macos', 'windows', 'linux', 'web' );

    /** @var array|null the feed's apps of this request */
    protected $apps = null;

    /**
     * The apps of the feed, keyed by name.
     */
    protected function feed( $refresh = false )
    {
        if ( $this->apps !== null && !$refresh )
        {
            return $this->apps;
        }
        $feed = (string)$this->setting( 'Feed', 'share/client-apps.json' );
        if ( preg_match( '#^https://#i', $feed ) )
        {
            $data = expAppStoreHttp::json( $feed, 'package', array(), $refresh );
        }
        else
        {
            $path = $feed !== '' && $feed[0] === '/' ? $feed : dirname( __DIR__ ) . '/' . $feed;
            $data = is_file( $path ) ? json_decode( (string)file_get_contents( $path ), true ) : null;
        }
        $apps = array();
        foreach ( is_array( $data ) && isset( $data['apps'] ) ? (array)$data['apps'] : array() as $entry )
        {
            if ( !is_array( $entry ) || !isset( $entry['name'] ) || !expAppStore::isPackageName( strtolower( (string)$entry['name'] ) ) )
            {
                continue;
            }
            $apps[strtolower( (string)$entry['name'] )] = $entry;
        }
        return $this->apps = $apps;
    }

    public function catalogue( $refresh = false )
    {
        $out = array();
        foreach ( $this->feed( $refresh ) as $entry )
        {
            $out[] = $this->clientSummary( $entry );
        }
        return $out;
    }

    public function search( $query, $page = 1, $perPage = 24, $refresh = false, $type = '' )
    {
        $query = strtolower( trim( (string)$query ) );
        $hits = array();
        if ( $type === '' || $type === self::TYPE )
        {
            foreach ( $this->catalogue( $refresh ) as $app )
            {
                $text = strtolower( $app['name'] . ' ' . $app['title'] . ' ' . $app['description'] . ' ' . implode( ' ', $app['keywords'] ) );
                if ( $query === '' || strpos( $text, $query ) !== false )
                {
                    $hits[] = $app;
                }
            }
        }
        $perPage = max( 1, (int)$perPage );
        $page = max( 1, (int)$page );
        return array( 'results' => array_slice( $hits, ( $page - 1 ) * $perPage, $perPage ), 'total' => count( $hits ),
                      'page' => $page, 'pages' => max( 1, (int)ceil( count( $hits ) / $perPage ) ), 'error' => '' );
    }

    public function app( $name, $refresh = false )
    {
        $feed = $this->feed( $refresh );
        $name = strtolower( (string)$name );
        if ( !isset( $feed[$name] ) )
        {
            return null;
        }
        $entry = $feed[$name];
        $app = $this->clientSummary( $entry );
        $app += array( 'daily' => 0, 'stars' => 0, 'forks' => 0, 'open_issues' => 0, 'dependents' => 0, 'created' => 0 );
        $app['homepage'] = isset( $entry['url'] ) ? (string)$entry['url'] : '';
        $app['license'] = isset( $entry['license'] ) ? array( (string)$entry['license'] ) : array();
        $app['authors'] = isset( $entry['authors'] ) ? (array)$entry['authors'] : array( array( 'name' => '7x' ) );
        $app['php'] = '';
        $app['support'] = isset( $entry['support'] ) ? (array)$entry['support'] : array();
        // no versions to install: the page offers the platforms' stores and downloads instead
        $app['versions'] = array();
        $app['stable_versions'] = array();
        return $app;
    }

    /** A client app has no Composer versions */
    public function versions( $name, $refresh = false )
    {
        return array();
    }

    /**
     * The summary of a feed entry: the common keys, plus client_app and the platforms.
     */
    public function clientSummary( array $entry )
    {
        $summary = $this->summary( array(
            'name'        => $entry['name'],
            'description' => isset( $entry['description'] ) ? $entry['description'] : '',
            'type'        => self::TYPE,
            'repository'  => isset( $entry['repository'] ) ? $entry['repository'] : '',
            'url'         => isset( $entry['url'] ) ? $entry['url'] : '',
            'keywords'    => isset( $entry['keywords'] ) ? (array)$entry['keywords'] : array(),
            'latest'      => isset( $entry['latest'] ) ? $entry['latest'] : '',
            'latest_time' => isset( $entry['latest_time'] ) ? $entry['latest_time'] : 0,
            'status'      => isset( $entry['status'] ) ? $entry['status'] : 'supported',
        ) );
        if ( !empty( $entry['title'] ) )
        {
            $summary['title'] = (string)$entry['title'];
        }
        $summary['client_app'] = true;
        $summary['platforms'] = self::platforms( isset( $entry['platforms'] ) ? (array)$entry['platforms'] : array() );
        return $summary;
    }

    /**
     * The platform links of an entry: known platforms in PLATFORMS order, https addresses only, each with
     * id, label, url and kind (store, download, web).
     */
    public static function platforms( array $list )
    {
        $byId = array();
        foreach ( $list as $p )
        {
            if ( !is_array( $p ) || !isset( $p['id'], $p['url'] ) || !preg_match( '#^https://#i', (string)$p['url'] ) )
            {
                continue;
            }
            $id = strtolower( (string)$p['id'] );
            if ( !in_array( $id, self::PLATFORMS, true ) )
            {
                continue;
            }
            $byId[$id][] = array(
                'id'    => $id,
                'label' => isset( $p['label'] ) ? (string)$p['label'] : $id,
                'url'   => (string)$p['url'],
                'kind'  => isset( $p['kind'] ) && in_array( $p['kind'], array( 'store', 'download', 'web' ), true ) ? (string)$p['kind'] : 'download',
                'note'  => isset( $p['note'] ) ? (string)$p['note'] : '',
            );
        }
        $out = array();
        foreach ( self::PLATFORMS as $id )
        {
            if ( isset( $byId[$id] ) )
            {
                foreach ( $byId[$id] as $row )
                {
                    $out[] = $row;
                }
            }
        }
        return $out;
    }

    /** No GitHub release notes lookup by Composer tag; the feed's release page is linked instead */
    public function releaseNotes( array $app, $version, $refresh = false )
    {
        return expAppStoreGitHub::releaseNotes( isset( $app['repository'] ) ? $app['repository'] : '', 'v' . ltrim( (string)$version, 'v' ), $refresh );
    }
}
