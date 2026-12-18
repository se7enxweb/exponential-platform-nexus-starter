<?php
/**
 * File containing the expAppStoreComposerRepositorySource class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * A Composer repository (Satis, Private Packagist, Repman, the coming packages.exponential.earth registry): its
 * packages.json, with the packages inline (Satis) or listed in "available-packages" and served one by one at its
 * "metadata-url" (Composer v2, /p2/%package%.json).
 *
 * [Source_<id>] URL= is the repository's address; TokenSecret= names a secret (Setup > Secrets) whose value is
 * sent as a bearer token. Vendors[] limits the catalogue to those vendors (empty: every package).
 */
class expAppStoreComposerRepositorySource extends expAppStoreSource
{
    protected function headers()
    {
        $secret = (string)$this->setting( 'TokenSecret', '' );
        if ( $secret !== '' && class_exists( 'expSecrets' ) )
        {
            $token = expSecrets::get( $secret );
            if ( $token !== null && $token !== '' )
            {
                return array( 'Authorization: Bearer ' . $token );
            }
        }
        return array();
    }

    protected function root( $refresh = false )
    {
        return expAppStoreHttp::json( $this->url() . '/packages.json', 'vendor', $this->headers(), $refresh );
    }

    /**
     * Every package name the repository has, with its versions when packages.json carries them inline.
     *
     * @return array name => list of version rows (empty when they are served one by one)
     */
    protected function packages( $refresh = false )
    {
        $root = $this->root( $refresh );
        $packages = array();
        if ( isset( $root['packages'] ) && is_array( $root['packages'] ) )
        {
            foreach ( $root['packages'] as $name => $versions )
            {
                $rows = array();
                foreach ( (array)$versions as $v )
                {
                    if ( is_array( $v ) )
                    {
                        $rows[] = expAppStorePackagistSource::versionRow( $v );
                    }
                }
                $packages[strtolower( $name )] = $rows;
            }
        }
        if ( isset( $root['available-packages'] ) && is_array( $root['available-packages'] ) )
        {
            foreach ( $root['available-packages'] as $name )
            {
                if ( !isset( $packages[strtolower( $name )] ) )
                {
                    $packages[strtolower( $name )] = array();
                }
            }
        }
        $vendors = $this->vendors();
        if ( $vendors )
        {
            $packages = array_filter( $packages, function ( $name ) use ( $vendors )
            {
                return in_array( substr( $name, 0, (int)strpos( $name, '/' ) ), $vendors, true );
            }, ARRAY_FILTER_USE_KEY );
        }
        return $packages;
    }

    public function versions( $name, $refresh = false )
    {
        $name = strtolower( (string)$name );
        $packages = $this->packages( $refresh );
        if ( !empty( $packages[$name] ) )
        {
            return $packages[$name];
        }
        $root = $this->root( $refresh );
        if ( !isset( $root['metadata-url'] ) || !expAppStore::isPackageName( $name ) )
        {
            return array();
        }
        $path = str_replace( '%package%', $name, (string)$root['metadata-url'] );
        $url = preg_match( '#^https://#', $path ) ? $path : $this->url() . '/' . ltrim( $path, '/' );
        $data = expAppStoreHttp::json( $url, 'package', $this->headers(), $refresh );
        return isset( $data['packages'][$name] ) && is_array( $data['packages'][$name] )
            ? expAppStorePackagistSource::expandMinified( $data['packages'][$name] ) : array();
    }

    public function catalogue( $refresh = false )
    {
        $apps = array();
        foreach ( $this->packages( $refresh ) as $name => $versions )
        {
            $apps[] = $this->summaryFromVersions( $name, $versions );
        }
        return $apps;
    }

    protected function summaryFromVersions( $name, array $versions )
    {
        $latest = expAppStore::newestStable( array_map( function ( $v ) { return $v['version']; }, $versions ) );
        $row = $versions ? $versions[0] : array();
        foreach ( $versions as $v )
        {
            if ( $v['version'] === $latest )
            {
                $row = $v;
            }
        }
        return $this->summary( array(
            'name'        => $name,
            'description' => isset( $row['description'] ) ? $row['description'] : '',
            'repository'  => isset( $row['source_url'] ) ? $row['source_url'] : '',
            'url'         => isset( $row['homepage'] ) ? $row['homepage'] : '',
            'keywords'    => isset( $row['keywords'] ) ? $row['keywords'] : array(),
            'latest'      => $latest,
            'latest_time' => isset( $row['time'] ) ? $row['time'] : 0,
            'type'        => isset( $row['type'] ) ? $row['type'] : '',
            'status'      => isset( $row['status'] ) ? $row['status'] : '',
            'replaced_by' => isset( $row['replaced_by'] ) ? $row['replaced_by'] : '',
        ) );
    }

    public function search( $query, $page = 1, $perPage = 24, $refresh = false, $type = '' )
    {
        $query = strtolower( trim( (string)$query ) );
        $hits = array_values( array_filter( $this->catalogue( $refresh ), function ( $app ) use ( $query )
        {
            return $query === '' || strpos( $app['name'] . ' ' . strtolower( $app['description'] ), $query ) !== false;
        } ) );
        $page = max( 1, (int)$page );
        return array( 'results' => array_slice( $hits, ( $page - 1 ) * $perPage, $perPage ), 'total' => count( $hits ),
                      'page' => $page, 'pages' => max( 1, (int)ceil( count( $hits ) / max( 1, $perPage ) ) ), 'error' => null );
    }

    public function app( $name, $refresh = false )
    {
        $name = strtolower( (string)$name );
        $versions = $this->versions( $name, $refresh );
        if ( !$versions )
        {
            return null;
        }
        usort( $versions, function ( $a, $b ) { return $b['time'] - $a['time']; } );
        $app = $this->summaryFromVersions( $name, $versions );
        $show = $versions[0];
        foreach ( $versions as $v )
        {
            if ( $v['version'] === $app['latest'] )
            {
                $show = $v;
            }
        }
        $app += array( 'daily' => 0, 'stars' => 0, 'forks' => 0, 'open_issues' => 0, 'dependents' => 0, 'created' => 0 );
        $app['homepage'] = $show['homepage'];
        $app['license'] = $show['license'];
        $app['authors'] = $show['authors'];
        $app['support'] = $show['support'];
        $app['php'] = $show['php'];
        $app['requires'] = $show['requires'];
        $app['installer_name'] = $show['installer_name'];
        $app['type'] = $app['type'] !== '' ? $app['type'] : '';
        $app['versions'] = $versions;
        $app['stable_versions'] = array_values( array_filter( $versions, function ( $v ) { return expAppStore::isStable( $v['version'] ); } ) );
        return $app;
    }
}
