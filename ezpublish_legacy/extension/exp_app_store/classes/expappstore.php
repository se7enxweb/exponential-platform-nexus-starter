<?php
/**
 * File containing the expAppStore class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * The App Store's settings and places: appstore.ini, the mode (dynamic or static), the cache and run directories,
 * and the names an app may have. Every other class asks here, so a setting is read in one place.
 */
class expAppStore
{
    /** A Composer package name: vendor/name, lower case */
    const PACKAGE_PATTERN = '#^[a-z0-9]([_.-]?[a-z0-9]+)*/[a-z0-9](([_.]|-{1,2})?[a-z0-9]+)*$#';

    /** A version or tag as Composer and git print it: v1.2.3, 1.2.3.4, 2.0.0-beta1 */
    const VERSION_PATTERN = '#^v?[0-9][0-9A-Za-z.+_-]{0,63}$#';

    /**
     * The Composer package types of an Exponential extension: exponential-extension, and the original name
     * ezpublish-legacy-extension, which the installer (se7enxweb/exponential-legacy-installer 2.2.6 and later)
     * places in extension/ just the same. The App Store treats them as one type.
     */
    const EXTENSION_TYPES = array( 'exponential-extension', 'ezpublish-legacy-extension' );

    /** @var string|null the mode for this request, set by the view from (mode) in the address */
    protected static $mode = null;

    /** @var array|null group => name => value instead of appstore.ini (the unit tests, which run without the kernel) */
    public static $settings = null;

    public static function ini()
    {
        return eZINI::instance( 'appstore.ini' );
    }

    /**
     * A setting of appstore.ini, or $default when it is not set.
     */
    public static function setting( $group, $name, $default = null )
    {
        if ( self::$settings !== null )
        {
            return isset( self::$settings[$group][$name] ) ? self::$settings[$group][$name] : $default;
        }
        $ini = self::ini();
        return $ini->hasVariable( $group, $name ) ? $ini->variable( $group, $name ) : $default;
    }

    public static function pages()
    {
        return array_values( (array)self::setting( 'AppStore', 'Pages', array() ) );
    }

    /**
     * dynamic or static: the request's choice, else [AppStore] Mode.
     */
    public static function mode()
    {
        if ( self::$mode !== null )
        {
            return self::$mode;
        }
        return self::setting( 'AppStore', 'Mode', 'dynamic' ) === 'static' ? 'static' : 'dynamic';
    }

    public static function setMode( $mode )
    {
        self::$mode = in_array( $mode, array( 'static', 'dynamic' ), true ) ? $mode : null;
    }

    /** The installation's root, without a trailing slash */
    public static function root()
    {
        $root = class_exists( 'eZSys' ) ? eZSys::rootDir() : getcwd();
        return rtrim( $root !== '' ? $root : getcwd(), '/' );
    }

    /** extension/exp_app_store, absolute */
    public static function extensionDir()
    {
        return dirname( __DIR__ );
    }

    /**
     * Where the sources' answers are kept ([Cache] Directory; empty: <cache directory>/appstore).
     */
    public static function cacheDir()
    {
        $dir = trim( (string)self::setting( 'Cache', 'Directory', '' ) );
        if ( $dir === '' )
        {
            $dir = eZSys::cacheDirectory() . '/appstore';
        }
        return self::absolute( $dir );
    }

    /**
     * The runs (history, logs, jobs): <var directory>/appstore.
     */
    public static function runDir()
    {
        return self::absolute( eZSys::varDirectory() . '/appstore' );
    }

    /** The offline snapshot static mode reads (share/snapshot of the extension) */
    public static function snapshotDir()
    {
        return self::extensionDir() . '/share/snapshot';
    }

    public static function absolute( $path )
    {
        $path = (string)$path;
        return $path !== '' && $path[0] === '/' ? rtrim( $path, '/' ) : self::root() . '/' . trim( $path, '/' );
    }

    /** Seconds an answer of this kind is used ([Cache] TTL[<kind>]) */
    public static function ttl( $kind )
    {
        $ttl = (array)self::setting( 'Cache', 'TTL', array() );
        return isset( $ttl[$kind] ) ? max( 0, (int)$ttl[$kind] ) : 3600;
    }

    public static function isPackageName( $name )
    {
        return is_string( $name ) && strlen( $name ) <= 128 && preg_match( self::PACKAGE_PATTERN, $name ) === 1;
    }

    public static function isVersion( $version )
    {
        return is_string( $version ) && preg_match( self::VERSION_PATTERN, $version ) === 1;
    }

    /**
     * Whether the current user may install, update and roll back (the policy appstore/install).
     */
    public static function canInstall()
    {
        $user = eZUser::currentUser();
        $access = $user->hasAccessTo( 'appstore', 'install' );
        return $access['accessWord'] !== 'no';
    }

    /**
     * Whether the current user may buy apps from a store and claim their keys (the policy appstore/buy).
     */
    public static function canBuy()
    {
        $access = eZUser::currentUser()->hasAccessTo( 'appstore', 'buy' );
        return $access['accessWord'] !== 'no';
    }

    /**
     * Writes $data as JSON to $file through a temporary file, so a reader never sees half a file.
     */
    public static function writeJson( $file, $data )
    {
        $dir = dirname( $file );
        if ( !is_dir( $dir ) && !@mkdir( $dir, 0775, true ) && !is_dir( $dir ) )
        {
            return false;
        }
        $tmp = $file . '.' . getmypid() . '.tmp';
        if ( file_put_contents( $tmp, json_encode( $data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) ) === false )
        {
            return false;
        }
        return rename( $tmp, $file );
    }

    public static function readJson( $file )
    {
        if ( !is_file( $file ) )
        {
            return null;
        }
        $data = json_decode( (string)file_get_contents( $file ), true );
        return is_array( $data ) ? $data : null;
    }

    /**
     * A readable title from a package name: se7enxweb/exp_request_shield -> Exp Request Shield.
     */
    public static function title( $name )
    {
        $short = strpos( $name, '/' ) !== false ? substr( $name, strpos( $name, '/' ) + 1 ) : $name;
        $words = preg_split( '/[_.-]+/', $short, -1, PREG_SPLIT_NO_EMPTY );
        return implode( ' ', array_map( 'ucfirst', $words ) );
    }

    /**
     * A count as people read it: 950, 30.1k, 1.2M.
     */
    public static function compact( $number )
    {
        $number = (int)$number;
        if ( $number >= 1000000 )
        {
            return rtrim( rtrim( number_format( $number / 1000000, 1, '.', '' ), '0' ), '.' ) . 'M';
        }
        if ( $number >= 1000 )
        {
            return rtrim( rtrim( number_format( $number / 1000, 1, '.', '' ), '0' ), '.' ) . 'k';
        }
        return (string)$number;
    }

    /**
     * The tint of an app's icon (1 to 8: the chart colours of admin4), the same for a name everywhere.
     */
    public static function tint( $name )
    {
        return ( crc32( (string)$name ) % 8 ) + 1;
    }

    /**
     * The newest stable version of a list of version strings (highest by version_compare), '' when none.
     */
    public static function newestStable( array $versions )
    {
        $best = '';
        foreach ( $versions as $version )
        {
            $version = (string)$version;
            if ( !self::isStable( $version ) )
            {
                continue;
            }
            if ( $best === '' || version_compare( self::normalize( $version ), self::normalize( $best ), '>' ) )
            {
                $best = $version;
            }
        }
        return $best;
    }

    /** A tagged release, not a branch (dev-*, *-dev) or a pre-release (alpha, beta, RC) */
    public static function isStable( $version )
    {
        return $version !== '' && stripos( $version, 'dev' ) === false
            && preg_match( '/(alpha|beta|rc|pre)/i', $version ) === 0 && preg_match( '/^v?\d/', $version ) === 1;
    }

    /** v1.2.3 -> 1.2.3, for version_compare() */
    public static function normalize( $version )
    {
        return ltrim( (string)$version, 'vV' );
    }

    /**
     * Whether $latest is newer than $installed (both release versions; '' or a branch is never older).
     */
    public static function isNewer( $latest, $installed )
    {
        if ( $latest === '' || $installed === '' || !self::isStable( $latest ) || !preg_match( '/^v?\d/', $installed ) )
        {
            return false;
        }
        return version_compare( self::normalize( $latest ), self::normalize( $installed ), '>' );
    }

    /**
     * The category of an app: the first [Categories] Keywords[<id>] word in its name, description or keywords,
     * else the category of its type.
     */
    public static function category( $name, $description, array $keywords, $type )
    {
        // an app the store places by name ([Categories] Packages[]) goes there, whatever its words say
        $placed = self::placement( $name );
        if ( $placed[0] !== '' )
        {
            return $placed[0];
        }
        // a word in the package name counts most, then the package's keywords, then the description
        $parts = array( 3 => strtolower( $name ), 2 => strtolower( implode( ' ', $keywords ) ), 1 => strtolower( $description ) );
        $best = '';
        $bestScore = 0;
        foreach ( (array)self::setting( 'Categories', 'Keywords', array() ) as $id => $words )
        {
            $score = 0;
            foreach ( explode( ';', (string)$words ) as $word )
            {
                $word = trim( $word );
                if ( $word === '' )
                {
                    continue;
                }
                foreach ( $parts as $weight => $text )
                {
                    if ( preg_match( '/(^|[^a-z0-9])' . preg_quote( $word, '/' ) . '/', $text ) )
                    {
                        $score += $weight;
                    }
                }
            }
            if ( $score > $bestScore )
            {
                $best = (string)$id;
                $bestScore = $score;
            }
        }
        if ( $best !== '' )
        {
            return $best;
        }
        $byType = (array)self::setting( 'Categories', 'TypeCategory', array() );
        foreach ( self::typeAliases( $type ) as $alias )
        {
            if ( isset( $byType[$alias] ) )
            {
                return (string)$byType[$alias];
            }
        }
        return 'extensions';
    }

    /**
     * Whether a Composer package type is an Exponential extension (either name).
     */
    public static function isExtensionType( $type )
    {
        return in_array( (string)$type, self::EXTENSION_TYPES, true );
    }

    /**
     * The types a filter by $type has to match: both extension type names for either of them, else $type itself.
     *
     * @return string[]
     */
    public static function typeAliases( $type )
    {
        return self::isExtensionType( $type ) ? self::EXTENSION_TYPES : array( (string)$type );
    }

    /** id => label of [Categories] List[] */
    public static function categories()
    {
        return (array)self::setting( 'Categories', 'List', array() );
    }

    /**
     * Where [Categories] Packages[<vendor/name>] places an app: array( category id, subcategory id ). The value is a
     * subcategory id (SubcategoryOf[] names its category) or a category id of List[]; array( '', '' ) when the app is
     * not placed by name (or its value names neither), so the keywords decide.
     *
     * @return string[]
     */
    public static function placement( $name )
    {
        $packages = (array)self::setting( 'Categories', 'Packages', array() );
        $key = strtolower( (string)$name );
        if ( !isset( $packages[$key] ) )
        {
            return array( '', '' );
        }
        $value = (string)$packages[$key];
        $parents = (array)self::setting( 'Categories', 'SubcategoryOf', array() );
        $list = self::categories();
        if ( isset( $parents[$value] ) && isset( $list[(string)$parents[$value]] ) )
        {
            return array( (string)$parents[$value], $value );
        }
        if ( isset( $list[$value] ) )
        {
            return array( $value, '' );
        }
        return array( '', '' );
    }

    /** The subcategory id of an app ([Categories] Packages[]), '' when it has none. */
    public static function subcategory( $name )
    {
        $placed = self::placement( $name );
        return $placed[1];
    }

    /**
     * id => label of the subcategories of one category ([Categories] SubcategoryList[] whose SubcategoryOf[] is
     * $category), in the order of SubcategoryList[]; every subcategory of every category when $category is null.
     *
     * @return string[]
     */
    public static function subcategories( $category = null )
    {
        $parents = (array)self::setting( 'Categories', 'SubcategoryOf', array() );
        $list = array();
        foreach ( (array)self::setting( 'Categories', 'SubcategoryList', array() ) as $id => $label )
        {
            if ( $category === null || ( isset( $parents[$id] ) && (string)$parents[$id] === (string)$category ) )
            {
                $list[(string)$id] = (string)$label;
            }
        }
        return $list;
    }

    /** What the category of every app depends on, for the keys of cached catalogues. */
    public static function categoryConfiguration()
    {
        return array( self::categories(), (array)self::setting( 'Categories', 'Packages', array() ),
                      (array)self::setting( 'Categories', 'SubcategoryOf', array() ),
                      (array)self::setting( 'Categories', 'Keywords', array() ) );
    }
}
