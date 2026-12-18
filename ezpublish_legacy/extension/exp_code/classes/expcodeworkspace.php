<?php
/**
 * File containing the expCodeWorkspace class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The files Exponential Code can reach: the workspace roots of code.ini, paths relative to the installation, never
 * outside it ("..", absolute paths, NUL and backslashes are refused) and never an excluded folder (vendor/, var/,
 * .git, ...). Everything that touches the disk goes through normalize() first.
 */
class expCodeWorkspace
{
    /** @var string the installation, without a trailing slash */
    protected $root;
    /** @var array settings: roots, excluded_paths, excluded_segments, extension_roots, design_patterns, large, huge */
    protected $settings;

    /**
     * @param string|null $root the installation (default eZSys::rootDir())
     * @param array|null $settings default: from code.ini
     */
    public function __construct( $root = null, array $settings = null )
    {
        $root = $root === null ? eZSys::rootDir() : $root;
        $this->root = rtrim( (string)$root, '/' );
        $this->settings = $settings === null ? self::settingsFromIni() : $settings + self::defaultSettings();
    }

    /** @return array */
    public static function defaultSettings()
    {
        return array(
            'roots' => array( array( 'id' => 'installation', 'label' => 'Installation', 'path' => '' ) ),
            'excluded_paths' => array( 'vendor', 'var', 'node_modules' ),
            'excluded_segments' => array( '.git', '.svn' ),
            // active (the active extensions), all (every extension folder) or disabled
            'extension_roots' => 'all',
            'design_patterns' => array( '#^design/[^/]+/(templates|override/templates|stylesheets|javascript|images|fonts)/#',
                                        '#^extension/[^/]+/design/[^/]+/(templates|override/templates|stylesheets|javascript|images|fonts)/#' ),
            'large' => 2097152,
            'huge' => 20971520,
        );
    }

    /** @return array */
    public static function settingsFromIni()
    {
        $ini = eZINI::instance( 'code.ini' );
        $s = self::defaultSettings();
        $roots = array();
        foreach ( (array)$ini->variable( 'CodeSettings', 'Roots' ) as $line )
        {
            $parts = explode( ';', (string)$line, 3 );
            if ( count( $parts ) !== 3 )
                continue;
            $path = trim( $parts[2] );
            $roots[] = array( 'id' => trim( $parts[0] ), 'label' => trim( $parts[1] ), 'path' => $path === '.' ? '' : trim( $path, '/' ) );
        }
        if ( $roots )
            $s['roots'] = $roots;
        $s['excluded_paths'] = array_values( array_filter( (array)$ini->variable( 'CodeSettings', 'ExcludedPaths' ), 'strlen' ) );
        $s['excluded_segments'] = array_values( array_filter( (array)$ini->variable( 'CodeSettings', 'ExcludedSegments' ), 'strlen' ) );
        $s['extension_roots'] = (string)$ini->variable( 'CodeSettings', 'ExtensionRoots' );
        if ( $ini->hasVariable( 'DesignScope', 'Patterns' ) )
            $s['design_patterns'] = array_values( array_filter( (array)$ini->variable( 'DesignScope', 'Patterns' ), 'strlen' ) );
        $s['large'] = max( 1, (int)$ini->variable( 'CodeSettings', 'LargeFileSize' ) );
        $s['huge'] = max( $s['large'], (int)$ini->variable( 'CodeSettings', 'HugeFileSize' ) );
        return $s;
    }

    /** @return string */
    public function root()
    {
        return $this->root;
    }

    /** @return array */
    public function settings()
    {
        return $this->settings;
    }

    /**
     * A path relative to the installation, cleaned: no leading "./" or "/", no empty, "." or ".." segment.
     *
     * @param string $path
     * @return string "" for the installation itself
     * @throws expCodeException 400 for a path that leaves the installation or is malformed
     */
    public static function normalize( $path )
    {
        $path = (string)$path;
        if ( $path !== '' && ( strpos( $path, "\0" ) !== false || strpos( $path, '\\' ) !== false || preg_match( '/[\x00-\x1f\x7f]/', $path ) ) )
            throw new expCodeException( 400, 'The path is not valid.' );
        $path = preg_replace( '#^(\./)+#', '', $path );
        $path = trim( $path, '/' );
        if ( $path === '' || $path === '.' )
            return '';
        $parts = explode( '/', $path );
        foreach ( $parts as $part )
            if ( $part === '' || $part === '.' || $part === '..' )
                throw new expCodeException( 400, 'The path is not valid.' );
        return implode( '/', $parts );
    }

    /**
     * Whether a (normalized) path is outside what may be shown.
     *
     * @param string $path
     * @return bool
     */
    public function isExcluded( $path )
    {
        if ( $path === '' )
            return false;
        $parts = explode( '/', $path );
        if ( in_array( $parts[0], $this->settings['excluded_paths'], true ) )
            return true;
        foreach ( $parts as $part )
            if ( in_array( $part, $this->settings['excluded_segments'], true ) )
                return true;
        return false;
    }

    /**
     * The absolute path of an allowed path.
     *
     * @param string $path
     * @return string
     * @throws expCodeException 400, or 404 for an excluded path
     */
    public function absolute( $path )
    {
        $path = self::normalize( $path );
        if ( $this->isExcluded( $path ) )
            throw new expCodeException( 404, 'The file is not part of the workspace.' );
        return $path === '' ? $this->root : $this->root . '/' . $path;
    }

    /**
     * Whether the path is a design file (the limitation Scope=design).
     *
     * @param string $path normalized
     * @return bool
     */
    public function isDesignFile( $path )
    {
        foreach ( $this->settings['design_patterns'] as $pattern )
            if ( @preg_match( $pattern, $path ) === 1 )
                return true;
        return false;
    }

    /**
     * The workspace roots that exist: id, label, path (relative, "" for the installation).
     *
     * @return array[]
     */
    public function roots()
    {
        $roots = array();
        foreach ( $this->settings['roots'] as $root )
        {
            if ( $this->isExcluded( $root['path'] ) || !is_dir( $this->root . ( $root['path'] === '' ? '' : '/' . $root['path'] ) ) )
                continue;
            $roots[] = $root;
        }
        $mode = $this->settings['extension_roots'];
        if ( in_array( $mode, array( 'active', 'all', 'enabled' ), true ) && is_dir( $this->root . '/extension' ) )
        {
            $active = $mode === 'active' && class_exists( 'eZExtension' ) ? eZExtension::activeExtensions() : null;
            $names = array();
            foreach ( (array)scandir( $this->root . '/extension' ) as $name )
                if ( $name !== '.' && $name !== '..' && is_dir( $this->root . '/extension/' . $name . '/design' ) && !$this->isExcluded( 'extension/' . $name )
                     && ( $active === null || in_array( $name, $active, true ) ) )
                    $names[] = $name;
            sort( $names, SORT_STRING );
            foreach ( $names as $name )
                $roots[] = array( 'id' => 'ext:' . $name, 'label' => $name, 'path' => 'extension/' . $name );
        }
        return $roots;
    }

    /**
     * The entries of a folder: name, path, type (dir|file), size; folders first, by name. Excluded entries are left out.
     *
     * @param string $path
     * @return array[]
     * @throws expCodeException 404 when it is not a folder
     */
    public function listDir( $path )
    {
        $path = self::normalize( $path );
        $abs = $this->absolute( $path );
        if ( !is_dir( $abs ) || !is_readable( $abs ) )
            throw new expCodeException( 404, 'The folder does not exist.' );
        $dirs = array();
        $files = array();
        foreach ( (array)scandir( $abs ) as $name )
        {
            if ( $name === '.' || $name === '..' )
                continue;
            $rel = $path === '' ? $name : $path . '/' . $name;
            if ( $this->isExcluded( $rel ) )
                continue;
            $full = $abs . '/' . $name;
            if ( is_dir( $full ) )
                $dirs[] = array( 'name' => $name, 'path' => $rel, 'type' => 'dir' );
            else if ( is_file( $full ) )
                $files[] = array( 'name' => $name, 'path' => $rel, 'type' => 'file', 'size' => (int)@filesize( $full ) );
        }
        $byName = function ( $a, $b ) { return strnatcasecmp( $a['name'], $b['name'] ); };
        usort( $dirs, $byName );
        usort( $files, $byName );
        return array_merge( $dirs, $files );
    }

    /**
     * File names containing all the words of the query (case-insensitive), for "Go to file": walks the roots
     * breadth first, within a time and count budget.
     *
     * @param string $query
     * @param int $limit
     * @param float $seconds
     * @return string[] paths
     */
    public function findFiles( $query, $limit = 50, $seconds = 5.0 )
    {
        $words = preg_split( '/\s+/', strtolower( trim( (string)$query ) ), -1, PREG_SPLIT_NO_EMPTY );
        if ( !$words )
            return array();
        $deadline = microtime( true ) + $seconds;
        $queue = array();
        foreach ( $this->roots() as $root )
            $queue[] = $root['path'];
        $seen = array();
        $found = array();
        $visited = 0;
        while ( $queue && count( $found ) < $limit && microtime( true ) < $deadline && $visited < 200000 )
        {
            $dir = array_shift( $queue );
            if ( isset( $seen[$dir] ) )
                continue;
            $seen[$dir] = true;
            $abs = $dir === '' ? $this->root : $this->root . '/' . $dir;
            $names = @scandir( $abs );
            if ( !$names )
                continue;
            foreach ( $names as $name )
            {
                if ( $name === '.' || $name === '..' )
                    continue;
                $visited++;
                $rel = $dir === '' ? $name : $dir . '/' . $name;
                if ( $this->isExcluded( $rel ) )
                    continue;
                if ( is_dir( $abs . '/' . $name ) )
                {
                    // a folder whose name holds a word of the query is searched first
                    $lower = strtolower( $name );
                    $hit = false;
                    foreach ( $words as $word )
                        if ( strpos( $lower, $word ) !== false )
                        {
                            $hit = true;
                            break;
                        }
                    if ( $hit )
                        array_unshift( $queue, $rel );
                    else
                        $queue[] = $rel;
                    continue;
                }
                $hay = strtolower( $rel );
                $all = true;
                foreach ( $words as $word )
                    if ( strpos( $hay, $word ) === false )
                    {
                        $all = false;
                        break;
                    }
                if ( $all && !isset( $found[$rel] ) )
                {
                    $found[$rel] = true;
                    if ( count( $found ) >= $limit )
                        break;
                }
            }
        }
        $paths = array_keys( $found );
        // the file name matching beats the folder matching
        $last = end( $words );
        usort( $paths, function ( $a, $b ) use ( $last ) {
            $ia = strpos( strtolower( basename( $a ) ), $last ) !== false ? 0 : 1;
            $ib = strpos( strtolower( basename( $b ) ), $last ) !== false ? 0 : 1;
            return $ia === $ib ? strlen( $a ) - strlen( $b ) : $ia - $ib;
        } );
        return $paths;
    }

    /**
     * The editor language of a file name.
     *
     * @param string $path
     * @return string a Monaco language id
     */
    public static function language( $path )
    {
        $name = strtolower( basename( (string)$path ) );
        if ( preg_match( '/\.ini(\.append(\.php)?)?$/', $name ) || $name === '.env' || strpos( $name, '.env.' ) === 0 )
            return 'ini';
        $map = array( 'tpl' => 'exptpl', 'stpl' => 'smarty', 'php' => 'php', 'css' => 'css', 'scss' => 'scss', 'less' => 'less', 'js' => 'javascript',
                      'mjs' => 'javascript', 'ts' => 'xml', 'json' => 'json', 'html' => 'html', 'htm' => 'html', 'xml' => 'xml',
                      'svg' => 'xml', 'md' => 'markdown', 'yml' => 'yaml', 'yaml' => 'yaml', 'twig' => 'twig', 'sh' => 'shell',
                      'sql' => 'sql', 'dba' => 'php', 'txt' => 'plaintext' );
        $ext = pathinfo( $name, PATHINFO_EXTENSION );
        return isset( $map[$ext] ) ? $map[$ext] : 'plaintext';
    }

    /**
     * How big a file is for the editor: normal, large (read-only, no highlighting) or huge (not opened).
     *
     * @param int $size
     * @return string
     */
    public function sizeClass( $size )
    {
        if ( $size > $this->settings['huge'] )
            return 'huge';
        if ( $size > $this->settings['large'] )
            return 'large';
        return 'normal';
    }
}
