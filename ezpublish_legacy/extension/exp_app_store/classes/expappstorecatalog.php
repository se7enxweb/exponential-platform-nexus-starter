<?php
/**
 * File containing the expAppStoreCatalog class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * What the store's pages show, put together from the sources and the library: Discover's sections, the
 * categories, and each app marked with what this site has installed.
 */
class expAppStoreCatalog
{
    /** @var array|null name => library row */
    protected static $installed = null;

    /**
     * name => library row of this site (cached for the request).
     */
    public static function installed()
    {
        if ( self::$installed === null )
        {
            $library = new expAppStoreLibrary();
            self::$installed = $library->cachedRows();
        }
        return self::$installed;
    }

    /**
     * An app summary with installed (the version this site has, '' when none), extension and active.
     */
    public static function mark( array $app )
    {
        $installed = self::installed();
        $row = isset( $installed[$app['name']] ) ? $installed[$app['name']] : null;
        // the catalogue's summaries name no release; the update check (its cached answer) knows the newest one of
        // what this site has
        if ( ( !isset( $app['latest'] ) || $app['latest'] === '' ) && $row )
        {
            $checked = self::checked();
            if ( isset( $checked[$app['name']]['latest'] ) )
            {
                $app['latest'] = (string)$checked[$app['name']]['latest'];
            }
        }
        $app['installed'] = $row ? $row['version'] : '';
        $app['installed_method'] = $row ? $row['method'] : '';
        $app['active'] = $row ? $row['active'] : false;
        $app['has_update'] = $row && isset( $app['latest'] ) && expAppStore::isNewer( $app['latest'], $row['version'] );
        return $app;
    }

    public static function markAll( array $apps )
    {
        return array_values( array_map( array( __CLASS__, 'mark' ), $apps ) );
    }

    /**
     * Discover: featured (the [Featured] Apps[] the catalogue has), popular (most downloaded), and one row per
     * category with apps, each at most $perRow apps.
     *
     * @return array hash featured, popular, categories (list of hash id, label, apps), total, stale
     */
    public static function discover( $perRow = 12 )
    {
        $catalogue = self::visible();
        $stale = expAppStoreHttp::$stale;
        $apps = array_values( array_filter( $catalogue, function ( $app ) { return !$app['abandoned']; } ) );
        usort( $apps, array( __CLASS__, "compareListed" ) );

        $featured = array();
        foreach ( (array)expAppStore::setting( 'Featured', 'Apps', array() ) as $name )
        {
            if ( isset( $catalogue[$name] ) )
            {
                $featured[] = $catalogue[$name];
            }
        }
        // the featured row is filled with the Supported apps (most downloaded first), up to one row
        if ( expAppStoreDisplayRules::enabled() )
        {
            $named = array_map( function ( $app ) { return $app['name']; }, $featured );
            foreach ( $apps as $app )
            {
                if ( count( $featured ) >= $perRow )
                {
                    break;
                }
                if ( isset( $app['status'] ) && $app['status'] === 'supported' && !in_array( $app['name'], $named, true ) )
                {
                    $featured[] = $app;
                }
            }
        }
        $rows = array();
        foreach ( expAppStore::categories() as $id => $label )
        {
            $in = array_values( array_filter( $apps, function ( $app ) use ( $id ) { return $app['category'] === (string)$id; } ) );
            if ( $in )
            {
                $rows[] = array( 'id' => (string)$id, 'label' => $label, 'count' => count( $in ), 'apps' => self::markAll( array_slice( $in, 0, $perRow ) ) );
            }
        }
        return array(
            'featured'   => self::markAll( $featured ),
            'popular'    => self::markAll( array_slice( $apps, 0, $perRow ) ),
            'categories' => $rows,
            'total'      => count( $apps ),
            'stale'      => $stale,
            'errors'     => expAppStoreSources::$errors,
        );
    }

    /**
     * The categories with their number of apps: list of hash id, label, count, top (the most downloaded app).
     */
    public static function categories()
    {
        $counts = array();
        foreach ( self::visible() as $app )
        {
            if ( $app['abandoned'] )
            {
                continue;
            }
            if ( !isset( $counts[$app['category']] ) || $counts[$app['category']]['top']['downloads'] < $app['downloads'] )
            {
                $counts[$app['category']]['top'] = $app;
            }
            $counts[$app['category']]['count'] = isset( $counts[$app['category']]['count'] ) ? $counts[$app['category']]['count'] + 1 : 1;
        }
        $list = array();
        foreach ( expAppStore::categories() as $id => $label )
        {
            if ( isset( $counts[$id] ) )
            {
                $list[] = array( 'id' => (string)$id, 'label' => $label, 'count' => $counts[$id]['count'], 'top' => $counts[$id]['top'],
                                 'tint' => expAppStore::tint( $id ) );
            }
        }
        return $list;
    }

    /**
     * The apps of one category, most downloaded first, one page.
     *
     * @return array hash apps, total, page, pages
     */
    public static function category( $id, $page = 1, $perPage = 24 )
    {
        $apps = array_values( array_filter( self::visible(), function ( $app ) use ( $id ) { return !$app['abandoned'] && $app['category'] === $id; } ) );
        usort( $apps, array( __CLASS__, "compareListed" ) );
        $page = max( 1, (int)$page );
        return array( 'apps' => self::markAll( array_slice( $apps, ( $page - 1 ) * $perPage, $perPage ) ), 'total' => count( $apps ),
                      'page' => $page, 'pages' => max( 1, (int)ceil( count( $apps ) / $perPage ) ) );
    }

    /**
     * Downloads: the catalogue's apps with their download counts, most downloaded first ($limit 0: all of them).
     */
    public static function downloads( $limit = 50 )
    {
        $apps = array_values( self::visible() );
        usort( $apps, function ( $a, $b ) { return $b['downloads'] - $a['downloads']; } );
        if ( $limit > 0 )
        {
            $apps = array_slice( $apps, 0, $limit );
        }
        $total = 0;
        foreach ( self::visible() as $app )
        {
            $total += $app['downloads'];
        }
        return array( 'apps' => self::markAll( $apps ), 'total_downloads' => $total, 'count' => count( self::visible() ) );
    }

    /** @var array|null name => row of the update check's cached answer */
    protected static $checked = null;

    /**
     * name => row of the update check's last answer (updates.json; nothing is fetched), for the newest release.
     */
    public static function checked()
    {
        if ( self::$checked === null )
        {
            $cached = expAppStore::readJson( expAppStore::runDir() . '/updates.json' );
            self::$checked = $cached && isset( $cached['result']['rows'] ) && is_array( $cached['result']['rows'] ) ? $cached['result']['rows'] : array();
        }
        return self::$checked;
    }

    /** @var array|null the catalogue after the display rules, for this request */
    protected static $visible = null;

    /**
     * The catalogue of every source after the display rules (appstore.ini [DisplayRules]): what Discover,
     * Categories, Downloads and Search may show, keyed by name, each app with its status.
     */
    public static function visible()
    {
        if ( self::$visible === null )
        {
            $apps = expAppStoreSources::catalogue();
            $apps += self::approvedExtras( $apps );
            self::$visible = expAppStoreDisplayRules::filter( $apps );
        }
        return self::$visible;
    }

    /**
     * The order of the store's lists: Supported apps before Approved ones before the rest, then the most downloaded.
     */
    public static function compareListed( array $a, array $b )
    {
        $rank = array( 'supported' => 0, 'approved' => 1 );
        $ra = isset( $a['status'], $rank[$a['status']] ) ? $rank[$a['status']] : 2;
        $rb = isset( $b['status'], $rank[$b['status']] ) ? $rank[$b['status']] : 2;
        return $ra !== $rb ? $ra - $rb : (int)$b['downloads'] - (int)$a['downloads'];
    }

    /** The keys of an app summary (expAppStoreSource::summary()), what an extra entry keeps */
    const SUMMARY_KEYS = array( 'name', 'vendor', 'title', 'description', 'type', 'repository', 'url', 'downloads', 'monthly', 'favers',
                                'abandoned', 'source', 'source_name', 'keywords', 'category', 'subcategory', 'tint', 'latest', 'latest_time', 'downloads_text',
                                'status', 'replaced_by', 'paid', 'price_text' );

    /**
     * The approved apps ([DisplayRules] ApprovedPackages[] with RequireApproval=enabled) that no source's catalogue
     * holds: a package of another vendor (from the sources' app detail, Packagist's /packages/<name>.json) or a paid
     * app a store sells but no public source lists (from the store's answer, [Market] Stores). Kept in
     * <var>/appstore/approved-extras.json: a page uses what is there, however old, and builds it only when the list of
     * missing names changed; the refresh timer ($refresh) renews it. name => summary.
     */
    public static function approvedExtras( array $catalogue, $refresh = false )
    {
        if ( !expAppStoreDisplayRules::enabled() || !expAppStoreDisplayRules::requireApproval() )
        {
            return array();
        }
        $missing = array_values( array_diff( expAppStoreDisplayRules::approved(), array_keys( $catalogue ) ) );
        if ( !$missing )
        {
            return array();
        }
        sort( $missing );
        $key = sha1( implode( ',', $missing ) . '|' . expAppStore::mode() . '|' . serialize( expAppStore::categoryConfiguration() ) );
        $file = class_exists( 'eZSys' ) ? expAppStore::runDir() . '/approved-extras.json' : '';
        $cached = $file !== '' ? expAppStore::readJson( $file ) : null;
        if ( !$refresh && $cached && isset( $cached['key'], $cached['entries'] ) && $cached['key'] === $key )
        {
            return (array)$cached['entries'];
        }
        $entries = array();
        foreach ( $missing as $name )
        {
            $app = expAppStoreSources::app( $name, '', $refresh );
            $entry = null;
            if ( $app )
            {
                $entry = array_intersect_key( $app, array_flip( self::SUMMARY_KEYS ) );
            }
            elseif ( class_exists( 'expAppStoreMarket' ) )
            {
                $entry = expAppStoreMarket::catalogueEntry( $name );
            }
            if ( $entry )
            {
                $entries[$name] = $entry;
            }
        }
        if ( $file !== '' )
        {
            expAppStore::writeJson( $file, array( 'key' => $key, 'time' => time(), 'entries' => $entries ) );
        }
        return $entries;
    }

    /**
     * The detail of an approved app that no source can give (a paid app a store sells, delivered from a registry with a
     * license key): its catalogue entry (approvedExtras()) with every key an app page reads, empty where nothing is
     * known. null when the app is not such an entry.
     */
    public static function extraDetail( $name )
    {
        $extras = self::approvedExtras( expAppStoreSources::catalogue() );
        if ( !isset( $extras[$name] ) )
        {
            return null;
        }
        $app = $extras[$name] + array( 'name' => $name, 'title' => expAppStore::title( $name ), 'description' => '', 'type' => '',
                                       'repository' => '', 'url' => '', 'downloads' => 0, 'monthly' => 0, 'favers' => 0, 'abandoned' => false,
                                       'source' => '', 'source_name' => '', 'keywords' => array(), 'category' => '', 'subcategory' => '', 'tint' => 1,
                                       'latest' => '', 'latest_time' => 0, 'downloads_text' => '0', 'status' => '', 'replaced_by' => '' );
        return $app + array( 'daily' => 0, 'stars' => 0, 'forks' => 0, 'open_issues' => 0, 'dependents' => 0, 'created' => 0,
                             'homepage' => $app['url'], 'license' => array(), 'authors' => array(), 'support' => array(), 'php' => '',
                             'requires' => array(), 'installer_name' => '', 'versions' => array(), 'stable_versions' => array(),
                             'stale' => false, 'from_store' => true );
    }

    /**
     * Whether an app may be shown on the store's lists and its page; an app this site has installed is always
     * reachable from Library and Updates.
     */
    public static function isVisible( array $app )
    {
        return expAppStoreDisplayRules::isShown( $app );
    }

    /**
     * A search over the visible catalogue (the display rules on): the words in the name, title or description,
     * most downloaded first, one page.
     *
     * @return array hash results, total, page, pages, error, source, source_name
     */
    public static function search( $query, $page = 1, $perPage = 24 )
    {
        $words = preg_split( '/\s+/', strtolower( trim( (string)$query ) ), -1, PREG_SPLIT_NO_EMPTY );
        $hits = array_values( array_filter( self::visible(), function ( $app ) use ( $words )
        {
            $text = strtolower( $app['name'] . ' ' . $app['title'] . ' ' . $app['description'] . ' ' . implode( ' ', (array)$app['keywords'] ) );
            foreach ( $words as $word )
            {
                if ( strpos( $text, $word ) === false )
                {
                    return false;
                }
            }
            return true;
        } ) );
        usort( $hits, array( __CLASS__, "compareListed" ) );
        $page = max( 1, (int)$page );
        $perPage = max( 1, (int)$perPage );
        return array( 'results' => array_slice( $hits, ( $page - 1 ) * $perPage, $perPage ), 'total' => count( $hits ), 'page' => $page,
                      'pages' => max( 1, (int)ceil( count( $hits ) / $perPage ) ), 'error' => null, 'source' => '',
                      'source_name' => 'the App Store' );
    }

    /** Forgets the installed rows (after a run in the same request) */
    public static function reset()
    {
        self::$installed = null;
        self::$checked = null;
        self::$visible = null;
        if ( class_exists( 'expAppStoreDisplayRules' ) )
        {
            expAppStoreDisplayRules::reset();
        }
    }
}
