<?php
/**
 * File containing the expAppStoreSources class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * The sources of appstore.ini [Sources] SourceList[], and what the pages ask of all of them together: the
 * catalogue, a search, one app, the newest release of a package.
 */
class expAppStoreSources
{
    /** @var expAppStoreSource[] id => source, per request */
    protected static $sources = null;

    /** @var string[] what could not be loaded, one text each */
    public static $errors = array();

    /**
     * @return expAppStoreSource[] id => source, in the order of SourceList[]
     */
    public static function all()
    {
        if ( self::$sources !== null )
        {
            return self::$sources;
        }
        self::$sources = array();
        self::$errors = array();
        // appstore.ini, or expAppStore::$settings when set (the unit tests)
        $ini = expAppStore::$settings === null ? expAppStore::ini() : null;
        $types = (array)expAppStore::setting( 'SourceTypes', 'Types', array() );
        foreach ( (array)expAppStore::setting( 'Sources', 'SourceList', array() ) as $id )
        {
            $id = (string)$id;
            $has = $ini ? $ini->hasGroup( 'Source_' . $id ) : isset( expAppStore::$settings['Source_' . $id] );
            if ( !preg_match( '/^[A-Za-z0-9_-]+$/', $id ) || !$has )
            {
                self::$errors[] = 'No [Source_' . $id . '] block in appstore.ini';
                continue;
            }
            $settings = $ini ? $ini->group( 'Source_' . $id ) : (array)expAppStore::$settings['Source_' . $id];
            $type = isset( $settings['Type'] ) ? (string)$settings['Type'] : '';
            $class = isset( $types[$type] ) ? (string)$types[$type] : '';
            if ( $class === '' || !class_exists( $class ) || !is_subclass_of( $class, 'expAppStoreSource' ) )
            {
                self::$errors[] = 'Source ' . $id . ': no class for the type "' . $type . '"';
                continue;
            }
            self::$sources[$id] = new $class( $id, $settings );
        }
        return self::$sources;
    }

    /** Forgets the sources (the tests, a settings change within one process) */
    public static function reset()
    {
        self::$sources = null;
        self::$catalogue = null;
    }

    public static function get( $id )
    {
        $all = self::all();
        return isset( $all[$id] ) ? $all[$id] : null;
    }

    /**
     * Every app of every source's catalogue, keyed by name (the first source that has a name wins).
     */
    public static function catalogue( $refresh = false )
    {
        // the pages read it from <var>/appstore/catalogue.json until the next refresh of the sources (or a change of
        // appstore.ini); within one request it is built once
        $key = '';
        if ( !$refresh && class_exists( 'eZSys' ) && expAppStore::$settings === null )
        {
            if ( self::$catalogue !== null )
            {
                return self::$catalogue;
            }
            $key = sha1( @filemtime( expAppStore::runDir() . '/refresh.json' ) . '|' . expAppStore::mode() . '|'
                . serialize( expAppStore::setting( 'Sources', 'SourceList', array() ) ) . '|' . serialize( expAppStore::categoryConfiguration() ) );
            $cached = expAppStore::readJson( expAppStore::runDir() . '/catalogue.json' );
            if ( $cached && isset( $cached['key'], $cached['apps'] ) && $cached['key'] === $key && $cached['apps'] )
            {
                return self::$catalogue = $cached['apps'];
            }
        }
        $apps = self::build( $refresh );
        if ( $key !== '' )
        {
            expAppStore::writeJson( expAppStore::runDir() . '/catalogue.json', array( 'key' => $key, 'time' => time(), 'apps' => $apps ) );
            self::$catalogue = $apps;
        }
        return $apps;
    }

    /** @var array|null the catalogue of this request */
    protected static $catalogue = null;

    protected static function build( $refresh )
    {
        $apps = array();
        foreach ( self::all() as $source )
        {
            foreach ( $source->catalogue( $refresh ) as $app )
            {
                if ( !isset( $apps[$app['name']] ) )
                {
                    $apps[$app['name']] = $app;
                }
            }
        }
        return $apps;
    }

    /**
     * One app in detail from the first source that has it ($sourceID: only that source).
     */
    public static function app( $name, $sourceID = '', $refresh = false )
    {
        foreach ( self::all() as $id => $source )
        {
            if ( $sourceID !== '' && $sourceID !== $id )
            {
                continue;
            }
            $app = $source->app( $name, $refresh );
            if ( $app !== null )
            {
                $app['stale'] = $source->isStale();
                return $app;
            }
        }
        // a private app no source lists: read from the registry of the license key this site holds for it
        if ( $sourceID === '' && class_exists( 'expAppStoreMarket' ) )
        {
            return expAppStoreMarket::licensedApp( $name, $refresh );
        }
        return null;
    }

    /**
     * A search in the first source (or $sourceID).
     */
    public static function search( $query, $page = 1, $perPage = 24, $sourceID = '', $type = '' )
    {
        foreach ( self::all() as $id => $source )
        {
            if ( $sourceID === '' || $sourceID === $id )
            {
                $result = $source->search( $query, $page, $perPage, false, $type );
                $result['source'] = $id;
                $result['source_name'] = $source->name();
                return $result;
            }
        }
        return array( 'results' => array(), 'total' => 0, 'page' => 1, 'pages' => 1, 'error' => 'No source is set up', 'source' => '', 'source_name' => '' );
    }

    /**
     * The newest stable release of a package in any source: hash version, time, source, source_url ...; null.
     */
    public static function latest( $name, $refresh = false )
    {
        foreach ( self::all() as $id => $source )
        {
            if ( !method_exists( $source, 'versions' ) )
            {
                continue;
            }
            $versions = $source->versions( $name, $refresh );
            $best = expAppStore::newestStable( array_map( function ( $v ) { return $v['version']; }, $versions ) );
            foreach ( $versions as $v )
            {
                if ( $v['version'] === $best )
                {
                    $v['source'] = $id;
                    return $v;
                }
            }
        }
        return null;
    }
}
