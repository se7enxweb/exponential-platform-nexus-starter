<?php
/**
 * File containing the expAppStorePackagistSource class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * Packagist.org (or a server with its API): the catalogue of the [Source_<id>] Vendors[], search over all of it,
 * one package in detail and the newest release of a package.
 *
 * The addresses (https://packagist.org/apidoc):
 *   <URL>/packages/list.json?vendor=<v>&fields[]=type&fields[]=repository&fields[]=abandoned   names and types
 *   <URL>/search.json?q=<v>&per_page=100&page=<n>       descriptions, downloads, favers (100 a page)
 *   <URL>/packages/<name>.json                          one package: every version, downloads, stars
 *   <RepoURL>/p2/<name>.json                            the tagged versions, Composer v2 metadata (minified)
 */
class expAppStorePackagistSource extends expAppStoreSource
{
    public function repoUrl()
    {
        $url = rtrim( (string)$this->setting( 'RepoURL', '' ), '/' );
        return $url !== '' ? $url : 'https://repo.packagist.org';
    }

    public function catalogue( $refresh = false )
    {
        $apps = array();
        foreach ( $this->vendors() as $vendor )
        {
            foreach ( $this->vendorApps( $vendor, $refresh ) as $name => $app )
            {
                if ( !isset( $apps[$name] ) )
                {
                    $apps[$name] = $app;
                }
            }
        }
        return array_values( $apps );
    }

    /**
     * The packages of one vendor, as summaries keyed by name, most downloaded first.
     */
    public function vendorApps( $vendor, $refresh = false )
    {
        $vendor = strtolower( (string)$vendor );
        if ( !preg_match( '#^[a-z0-9][a-z0-9_.-]*$#', $vendor ) )
        {
            return array();
        }
        $list = expAppStoreHttp::json( $this->url() . '/packages/list.json?vendor=' . rawurlencode( $vendor )
            . '&fields%5B%5D=type&fields%5B%5D=repository&fields%5B%5D=abandoned', 'vendor', array(), $refresh );
        $known = isset( $list['packages'] ) && is_array( $list['packages'] ) ? $list['packages'] : array();

        // descriptions and downloads: the search for the vendor's name, every page
        $found = array();
        for ( $page = 1; $page <= 20; $page++ )
        {
            $result = expAppStoreHttp::json( $this->url() . '/search.json?q=' . rawurlencode( $vendor ) . '&per_page=100&page=' . $page,
                'vendor', array(), $refresh );
            if ( !isset( $result['results'] ) || !is_array( $result['results'] ) )
            {
                break;
            }
            foreach ( $result['results'] as $row )
            {
                if ( isset( $row['name'] ) && strpos( strtolower( $row['name'] ), $vendor . '/' ) === 0 )
                {
                    $found[strtolower( $row['name'] )] = $row;
                }
            }
            if ( empty( $result['next'] ) )
            {
                break;
            }
        }

        $apps = array();
        $names = $known ? array_keys( $known ) : array_keys( $found );
        foreach ( $names as $name )
        {
            $name = strtolower( $name );
            $meta = isset( $known[$name] ) ? $known[$name] : array();
            $row = isset( $found[$name] ) ? $found[$name] : array();
            $type = isset( $meta['type'] ) ? $meta['type'] : '';
            if ( $known && !$this->typeListed( $type ) )
            {
                continue;
            }
            $apps[$name] = $this->summary( array(
                'name'        => $name,
                'description' => isset( $row['description'] ) ? $row['description'] : '',
                'type'        => $type,
                'repository'  => isset( $meta['repository'] ) ? $meta['repository'] : ( isset( $row['repository'] ) ? $row['repository'] : '' ),
                'url'         => $this->url() . '/packages/' . $name,
                'downloads'   => isset( $row['downloads'] ) ? $row['downloads'] : 0,
                'favers'      => isset( $row['favers'] ) ? $row['favers'] : 0,
                'abandoned'   => !empty( $meta['abandoned'] ) || !empty( $row['abandoned'] ),
            ) );
        }
        uasort( $apps, function ( $a, $b ) { return $b['downloads'] - $a['downloads']; } );
        return $apps;
    }

    public function search( $query, $page = 1, $perPage = 24, $refresh = false, $type = '' )
    {
        // Packagist filters by one type: an extension search asks once per extension type name and merges
        if ( expAppStore::isExtensionType( $type ) )
        {
            $merged = array( 'results' => array(), 'total' => 0, 'page' => max( 1, (int)$page ), 'pages' => 1, 'error' => null );
            $seen = array();
            $errors = array();
            foreach ( expAppStore::EXTENSION_TYPES as $one )
            {
                $part = $this->searchType( $query, $page, $perPage, $refresh, $one );
                foreach ( $part['results'] as $app )
                {
                    if ( !isset( $seen[$app['name']] ) )
                    {
                        $seen[$app['name']] = true;
                        $merged['results'][] = $app;
                    }
                }
                $merged['total'] += $part['total'];
                $merged['pages'] = max( $merged['pages'], $part['pages'] );
                $errors[] = $part['error'];
            }
            // an error only when no request answered (static mode: a snapshot may hold one of the two)
            $merged['error'] = in_array( null, $errors, true ) ? null : $errors[0];
            return $merged;
        }
        return $this->searchType( $query, $page, $perPage, $refresh, $type );
    }

    /**
     * One search.json request, filtered by at most one type.
     */
    protected function searchType( $query, $page, $perPage, $refresh, $type )
    {
        $query = trim( (string)$query );
        $page = max( 1, (int)$page );
        $perPage = min( 100, max( 1, (int)$perPage ) );
        $result = expAppStoreHttp::json( $this->url() . '/search.json?q=' . rawurlencode( $query ) . '&per_page=' . $perPage . '&page=' . $page
            . ( preg_match( '/^[a-z0-9-]{1,64}$/', (string)$type ) ? '&type=' . $type : '' ),
            'search', array(), $refresh );
        $apps = array();
        if ( isset( $result['results'] ) && is_array( $result['results'] ) )
        {
            foreach ( $result['results'] as $row )
            {
                if ( empty( $row['name'] ) || !expAppStore::isPackageName( strtolower( $row['name'] ) ) )
                {
                    continue;
                }
                $apps[] = $this->summary( array(
                    'name'        => $row['name'],
                    'description' => isset( $row['description'] ) ? $row['description'] : '',
                    'repository'  => isset( $row['repository'] ) ? $row['repository'] : '',
                    'url'         => isset( $row['url'] ) ? $row['url'] : $this->url() . '/packages/' . $row['name'],
                    'downloads'   => isset( $row['downloads'] ) ? $row['downloads'] : 0,
                    'favers'      => isset( $row['favers'] ) ? $row['favers'] : 0,
                    'abandoned'   => !empty( $row['abandoned'] ),
                    // asked for one type: every result is of it (the display rules' type gate needs the type)
                    'type'        => preg_match( '/^[a-z0-9-]{1,64}$/', (string)$type ) ? (string)$type : '',
                ) );
            }
        }
        $total = isset( $result['total'] ) ? (int)$result['total'] : count( $apps );
        return array( 'results' => $apps, 'total' => $total, 'page' => $page, 'pages' => max( 1, (int)ceil( $total / $perPage ) ),
                      'error' => $result === null ? expAppStoreHttp::$error : null );
    }

    public function app( $name, $refresh = false )
    {
        $name = strtolower( (string)$name );
        if ( !expAppStore::isPackageName( $name ) )
        {
            return null;
        }
        // the counters (downloads, favers, stars) come from /packages/<name>.json; its versions and type do not: that
        // answer is held by Packagist's CDN for 12 hours (s-maxage=43200), so a package registered a moment before is
        // served there without a type or a version until the copy expires, and its page was refused as hidden. The
        // tagged versions and everything read from them (type, license, installer name, latest) come from the
        // Composer v2 metadata (p2/<name>.json), the answer the catalogue and Updates already read, updated with
        // every crawl
        $data = expAppStoreHttp::json( $this->url() . '/packages/' . $name . '.json', 'package', array(), $refresh );
        $package = isset( $data['package'] ) && is_array( $data['package'] ) ? $data['package'] : null;
        $tagged = $this->versions( $name, $refresh );
        if ( !$package && !$tagged )
        {
            return null;
        }
        return self::detailFromPackage( $this, $package ? $package : array( 'name' => $name ), $tagged ? $tagged : null );
    }

    /**
     * The tagged versions of a package from the Composer v2 metadata (p2/<name>.json), newest first: the light
     * way to know the newest release of many packages (Updates, the refresh timer).
     *
     * @return array list of hash version, time, source_url, source_reference, dist_url
     */
    public function versions( $name, $refresh = false )
    {
        $name = strtolower( (string)$name );
        if ( !expAppStore::isPackageName( $name ) )
        {
            return array();
        }
        $data = expAppStoreHttp::json( $this->repoUrl() . '/p2/' . $name . '.json', 'package', array(), $refresh );
        if ( !isset( $data['packages'][$name] ) || !is_array( $data['packages'][$name] ) )
        {
            return array();
        }
        return self::expandMinified( $data['packages'][$name] );
    }

    /**
     * Composer v2 minified metadata: each entry carries only what differs from the one before; "__unset" removes a key.
     *
     * @return array list of hash version, time, description, source_url, source_reference, dist_url, php
     */
    public static function expandMinified( array $entries )
    {
        $versions = array();
        $current = array();
        foreach ( $entries as $entry )
        {
            if ( !is_array( $entry ) )
            {
                continue;
            }
            foreach ( $entry as $key => $value )
            {
                if ( $value === '__unset' )
                {
                    unset( $current[$key] );
                }
                else
                {
                    $current[$key] = $value;
                }
            }
            $versions[] = self::versionRow( $current );
        }
        return $versions;
    }

    /**
     * One version of Composer metadata in the App Store's shape.
     */
    public static function versionRow( array $v )
    {
        $require = isset( $v['require'] ) && is_array( $v['require'] ) ? $v['require'] : array();
        return array(
            'version'          => isset( $v['version'] ) ? (string)$v['version'] : '',
            'time'             => isset( $v['time'] ) ? (int)strtotime( (string)$v['time'] ) : 0,
            'description'      => isset( $v['description'] ) ? (string)$v['description'] : '',
            'source_url'       => isset( $v['source']['url'] ) ? (string)$v['source']['url'] : '',
            'source_reference' => isset( $v['source']['reference'] ) ? (string)$v['source']['reference'] : '',
            'dist_url'         => isset( $v['dist']['url'] ) ? (string)$v['dist']['url'] : '',
            'php'              => isset( $require['php'] ) ? (string)$require['php'] : '',
            'requires'         => $require,
            'license'          => isset( $v['license'] ) ? array_values( (array)$v['license'] ) : array(),
            'keywords'         => isset( $v['keywords'] ) ? array_values( (array)$v['keywords'] ) : array(),
            'homepage'         => isset( $v['homepage'] ) ? (string)$v['homepage'] : '',
            'authors'          => isset( $v['authors'] ) && is_array( $v['authors'] ) ? $v['authors'] : array(),
            'support'          => isset( $v['support'] ) && is_array( $v['support'] ) ? $v['support'] : array(),
            'installer_name'   => self::installerName( isset( $v['extra'] ) && is_array( $v['extra'] ) ? $v['extra'] : array() ),
            'type'             => isset( $v['type'] ) ? (string)$v['type'] : '',
        ) + self::statusOf( isset( $v['extra'] ) && is_array( $v['extra'] ) ? $v['extra'] : array() );
    }

    /**
     * The official status a version's extra states (extra.exponential.status, replaced-by): hash status, replaced_by.
     */
    public static function statusOf( array $extra )
    {
        $exp = isset( $extra['exponential'] ) && is_array( $extra['exponential'] ) ? $extra['exponential'] : array();
        $replaced = '';
        foreach ( array( 'replaced-by', 'replaced_by' ) as $key )
        {
            if ( isset( $exp[$key] ) && is_string( $exp[$key] ) )
            {
                $replaced = trim( $exp[$key] );
                break;
            }
        }
        return array( 'status' => isset( $exp['status'] ) && is_string( $exp['status'] ) ? strtolower( trim( $exp['status'] ) ) : '',
                      'replaced_by' => $replaced );
    }

    /**
     * The extension directory a version's extra names: installer-name, exponential-extension-name or the original
     * ezpublish-legacy-extension-name, the first one set ('' for none).
     */
    public static function installerName( array $extra )
    {
        foreach ( array( 'installer-name', 'exponential-extension-name', 'ezpublish-legacy-extension-name' ) as $key )
        {
            if ( isset( $extra[$key] ) && is_string( $extra[$key] ) && $extra[$key] !== '' )
            {
                return $extra[$key];
            }
        }
        return '';
    }

    /**
     * The newest stable release of a package ('' when it has none), from p2.
     */
    public function latestVersion( $name, $refresh = false )
    {
        $versions = $this->versions( $name, $refresh );
        $best = expAppStore::newestStable( array_map( function ( $v ) { return $v['version']; }, $versions ) );
        foreach ( $versions as $v )
        {
            if ( $v['version'] === $best )
            {
                return $v;
            }
        }
        return null;
    }

    /**
     * The repository address of a version (its source URL without .git), for a package Packagist's detail does not
     * answer yet.
     */
    public static function repositoryOf( array $version )
    {
        $url = isset( $version['source_url'] ) ? (string)$version['source_url'] : '';
        return preg_replace( '/\.git$/', '', $url );
    }

    /**
     * The detail of an app from Packagist's /packages/<name>.json "package" object. $tagged: the tagged versions from
     * the Composer v2 metadata (versions()); when given, they replace the object's tagged versions (its dev branches
     * are kept), and the type is the newest release's.
     */
    public static function detailFromPackage( expAppStoreSource $source, array $package, array $tagged = null )
    {
        $versions = array();
        foreach ( isset( $package['versions'] ) && is_array( $package['versions'] ) ? $package['versions'] : array() as $v )
        {
            if ( is_array( $v ) && ( $tagged === null || strpos( isset( $v['version'] ) ? (string)$v['version'] : '', 'dev-' ) === 0 ) )
            {
                $versions[] = self::versionRow( $v );
            }
        }
        if ( $tagged !== null )
        {
            $versions = array_merge( $versions, $tagged );
        }
        usort( $versions, function ( $a, $b ) { return $b['time'] - $a['time']; } );
        $latest = expAppStore::newestStable( array_map( function ( $v ) { return $v['version']; }, $versions ) );
        $latestRow = null;
        foreach ( $versions as $v )
        {
            if ( $v['version'] === $latest )
            {
                $latestRow = $v;
                break;
            }
        }
        $show = $latestRow ? $latestRow : ( $versions ? $versions[0] : array() );
        $downloads = isset( $package['downloads'] ) && is_array( $package['downloads'] ) ? $package['downloads'] : array();

        $app = $source->summary( array(
            'name'        => $package['name'],
            'description' => isset( $package['description'] ) && (string)$package['description'] !== ''
                ? $package['description'] : ( isset( $show['description'] ) ? $show['description'] : '' ),
            'type'        => $tagged !== null && isset( $show['type'] ) && $show['type'] !== ''
                ? $show['type'] : ( isset( $package['type'] ) ? $package['type'] : '' ),
            'repository'  => isset( $package['repository'] ) && (string)$package['repository'] !== ''
                ? $package['repository'] : self::repositoryOf( $show ),
            'url'         => $source->url() . '/packages/' . strtolower( $package['name'] ),
            'downloads'   => isset( $downloads['total'] ) ? $downloads['total'] : 0,
            'monthly'     => isset( $downloads['monthly'] ) ? $downloads['monthly'] : 0,
            'favers'      => isset( $package['favers'] ) ? $package['favers'] : 0,
            'abandoned'   => !empty( $package['abandoned'] ),
            'keywords'    => isset( $show['keywords'] ) ? $show['keywords'] : array(),
            'latest'      => $latest,
            'latest_time' => $latestRow ? $latestRow['time'] : 0,
            'status'      => isset( $show['status'] ) ? $show['status'] : '',
            'replaced_by' => isset( $show['replaced_by'] ) ? $show['replaced_by'] : '',
        ) );
        $app['daily'] = isset( $downloads['daily'] ) ? (int)$downloads['daily'] : 0;
        $app['stars'] = isset( $package['github_stars'] ) ? (int)$package['github_stars'] : 0;
        $app['forks'] = isset( $package['github_forks'] ) ? (int)$package['github_forks'] : 0;
        $app['open_issues'] = isset( $package['github_open_issues'] ) ? (int)$package['github_open_issues'] : 0;
        $app['dependents'] = isset( $package['dependents'] ) ? (int)$package['dependents'] : 0;
        $app['created'] = isset( $package['time'] ) ? (int)strtotime( (string)$package['time'] ) : 0;
        $app['homepage'] = isset( $show['homepage'] ) ? $show['homepage'] : '';
        $app['license'] = isset( $show['license'] ) ? $show['license'] : array();
        $app['authors'] = isset( $show['authors'] ) ? $show['authors'] : array();
        $app['support'] = isset( $show['support'] ) ? $show['support'] : array();
        $app['php'] = isset( $show['php'] ) ? $show['php'] : '';
        $app['requires'] = isset( $show['requires'] ) ? $show['requires'] : array();
        $app['installer_name'] = isset( $show['installer_name'] ) ? $show['installer_name'] : '';
        $app['versions'] = $versions;
        $app['stable_versions'] = array_values( array_filter( $versions, function ( $v ) { return expAppStore::isStable( $v['version'] ); } ) );
        return $app;
    }
}
