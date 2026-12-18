<?php
/**
 * File containing the expAppStoreUpdates class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * The installed version of each app against its newest release in the sources.
 *
 * Which rows are checked: everything composer.json requires, every extension, and every package of a vendor of
 * the catalogue (se7enxweb ...): the apps, not each library deep in the dependency tree.
 *
 * Each checked row gets: latest (the newest stable release, '' when the sources have none), latest_time, state:
 *   update   a newer release exists
 *   current  the installed version is the newest
 *   branch   installed from a branch (dev-main, a commit): no release to compare with
 *   unknown  no source has the package
 */
class expAppStoreUpdates
{
    /**
     * @param array $rows the Library's rows
     * @param callable|null $latest function( $name ) => version row|null (default: expAppStoreSources::latest)
     * @return array hash rows (checked rows with latest and state), counts (state => n)
     */
    public static function check( array $rows, $latest = null, $refresh = false )
    {
        if ( $latest === null )
        {
            $latest = function ( $name ) use ( $refresh ) { return expAppStoreSources::latest( $name, $refresh ); };
        }
        $vendors = array();
        foreach ( expAppStoreSources::all() as $source )
        {
            $vendors = array_merge( $vendors, $source->vendors() );
        }
        return self::compare( $rows, $latest, $vendors );
    }

    /**
     * check() for the pages, from <var>/appstore/updates.json while the library (its state key) and the last refresh
     * of the sources are the same: a page does not read the metadata of every installed package again.
     */
    public static function cached( expAppStoreLibrary $library )
    {
        $key = sha1( $library->stateKey() . '|' . @filemtime( expAppStore::runDir() . '/refresh.json' ) . '|' . expAppStore::mode() );
        $file = expAppStore::runDir() . '/updates.json';
        $cached = expAppStore::readJson( $file );
        if ( $cached && isset( $cached['key'], $cached['result'] ) && $cached['key'] === $key )
        {
            return $cached['result'];
        }
        $result = self::check( $library->cachedRows() );
        expAppStore::writeJson( $file, array( 'key' => $key, 'time' => time(), 'result' => $result ) );
        return $result;
    }

    /**
     * The comparison itself, without settings (the tests call it directly).
     */
    public static function compare( array $rows, $latest, array $vendors )
    {
        $checked = array();
        $counts = array( 'update' => 0, 'current' => 0, 'branch' => 0, 'unknown' => 0 );
        foreach ( $rows as $name => $row )
        {
            if ( strpos( $name, 'extension:' ) === 0 )
            {
                continue;
            }
            $vendor = substr( $name, 0, (int)strpos( $name, '/' ) );
            if ( !$row['direct'] && $row['extension'] === '' && !in_array( $vendor, $vendors, true ) )
            {
                continue;
            }
            $release = call_user_func( $latest, $name );
            $installed = (string)$row['version'];
            $row['latest'] = $release ? (string)$release['version'] : '';
            $row['latest_time'] = $release ? (int)$release['time'] : 0;
            if ( !preg_match( '/^v?\d/', $installed ) || stripos( $installed, 'dev' ) !== false )
            {
                $row['state'] = 'branch';
            }
            elseif ( $row['latest'] === '' )
            {
                $row['state'] = 'unknown';
            }
            elseif ( expAppStore::isNewer( $row['latest'], $installed ) )
            {
                $row['state'] = 'update';
            }
            else
            {
                $row['state'] = 'current';
            }
            $counts[$row['state']]++;
            $checked[$name] = $row;
        }
        uasort( $checked, function ( $a, $b )
        {
            $order = array( 'update' => 0, 'branch' => 1, 'unknown' => 2, 'current' => 3 );
            return $order[$a['state']] - $order[$b['state']] ?: strcasecmp( $a['title'], $b['title'] );
        } );
        return array( 'rows' => $checked, 'counts' => $counts );
    }
}
