<?php
/**
 * File containing the expAppStoreLibrary class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * What this site has installed, read from files only (nothing is run): composer.json (what the site asks for),
 * composer.lock (the versions Composer installed), vendor/composer/installed.json (where each package went),
 * the extension directories (with their ezinfo.php version and, for a git working copy, the tag or commit checked
 * out) and the active extensions of the settings.
 *
 * A row: name (vendor/name, or extension:<dir> for an extension no package installed), title, version, type,
 * description, direct (composer.json requires it), extension (its directory under extension/, or ''), active,
 * method (composer, git or files), git (hash branch, tag, commit; for a working copy), source_url, reference.
 */
class expAppStoreLibrary
{
    /** @var string the installation root */
    protected $root;

    /** @var string[]|null active extensions (null: read them from the settings) */
    protected $active;

    /** @var array extension directory => package name of the git clones the App Store installed */
    protected $gitPackages;

    /**
     * @param string|null $root the installation's root (null: this installation)
     * @param array|null $active the active extensions (null: from the settings)
     * @param array|null $gitPackages extension directory => package of the App Store's git installs (null: its record,
     *                              <var>/appstore/git-packages.json); a clone's own composer.json may name another package
     */
    public function __construct( $root = null, array $active = null, array $gitPackages = null )
    {
        $this->root = rtrim( $root !== null ? $root : expAppStore::root(), '/' );
        $this->active = $active;
        $this->gitPackages = $gitPackages !== null ? $gitPackages : self::gitPackages();
    }

    /**
     * What the library depends on, as one key: the modification times of composer.json, composer.lock,
     * installed.json, the extension directory, each extension's .git/HEAD, the active extensions' settings and the
     * App Store's record of its git clones. Reading it costs a few dozen stat() calls, no parsing.
     */
    public function stateKey()
    {
        $parts = array();
        foreach ( array( 'composer.json', 'composer.lock', 'vendor/composer/installed.json', 'extension', 'settings/override/site.ini.append.php' ) as $file )
        {
            $parts[] = $file . ':' . @filemtime( $this->root . '/' . $file );
        }
        foreach ( glob( $this->root . '/extension/*/.git/HEAD' ) ?: array() as $head )
        {
            $parts[] = $head . ':' . @filemtime( $head );
        }
        if ( class_exists( 'eZSys' ) )
        {
            $parts[] = 'git-packages:' . @filemtime( expAppStore::runDir() . '/git-packages.json' );
        }
        $parts[] = 'active:' . implode( ',', $this->activeExtensions() );
        return sha1( implode( '|', $parts ) );
    }

    /**
     * rows(), from <var>/appstore/library.json while stateKey() is the same: a page does not parse composer.lock and
     * installed.json again until one of them, the extensions or the settings changed.
     */
    public function cachedRows()
    {
        $key = $this->stateKey();
        $file = expAppStore::runDir() . '/library.json';
        $cached = expAppStore::readJson( $file );
        if ( $cached && isset( $cached['key'], $cached['rows'] ) && $cached['key'] === $key )
        {
            return $cached['rows'];
        }
        $rows = $this->rows();
        expAppStore::writeJson( $file, array( 'key' => $key, 'time' => time(), 'rows' => $rows ) );
        return $rows;
    }

    /** extension directory => package of the git clones the App Store installed on this node */
    public static function gitPackages()
    {
        if ( !class_exists( 'eZSys' ) )
        {
            return array();
        }
        $map = expAppStore::readJson( expAppStore::runDir() . '/git-packages.json' );
        return is_array( $map ) ? $map : array();
    }

    /** Records (or with $package null forgets) which package the git clone in extension/<$extension> is */
    public static function rememberGitPackage( $extension, $package )
    {
        $map = self::gitPackages();
        if ( $package === null )
        {
            unset( $map[$extension] );
        }
        else
        {
            $map[$extension] = $package;
        }
        ksort( $map );
        return expAppStore::writeJson( expAppStore::runDir() . '/git-packages.json', $map );
    }

    /**
     * Every installed package and extension, keyed by name, sorted by title.
     */
    public function rows()
    {
        $json = $this->readJson( 'composer.json' );
        $direct = array_merge( isset( $json['require'] ) ? (array)$json['require'] : array(),
                               isset( $json['require-dev'] ) ? (array)$json['require-dev'] : array() );
        $direct = array_change_key_case( $direct, CASE_LOWER );
        $paths = $this->installPaths();
        $active = $this->activeExtensions();
        $extensionDir = $this->root . '/extension';

        $rows = array();
        $lock = $this->readJson( 'composer.lock' );
        foreach ( array( 'packages', 'packages-dev' ) as $section )
        {
            foreach ( isset( $lock[$section] ) && is_array( $lock[$section] ) ? $lock[$section] : array() as $package )
            {
                if ( !isset( $package['name'] ) )
                {
                    continue;
                }
                $name = strtolower( (string)$package['name'] );
                $path = isset( $paths[$name] ) ? $paths[$name] : '';
                $extension = '';
                if ( $path !== '' && strpos( $path, $extensionDir . '/' ) === 0 )
                {
                    $extension = basename( $path );
                }
                $git = $path !== '' && is_dir( $path . '/.git' ) ? self::gitHead( $path ) : null;
                $rows[$name] = array(
                    'name'        => $name,
                    'title'       => expAppStore::title( $name ),
                    'version'     => isset( $package['version'] ) ? (string)$package['version'] : '',
                    'type'        => isset( $package['type'] ) ? (string)$package['type'] : '',
                    'description' => isset( $package['description'] ) ? (string)$package['description'] : '',
                    'direct'      => isset( $direct[$name] ),
                    'constraint'  => isset( $direct[$name] ) ? (string)$direct[$name] : '',
                    'dev'         => $section === 'packages-dev',
                    'extension'   => $extension,
                    'active'      => $extension !== '' && in_array( $extension, $active, true ),
                    'method'      => 'composer',
                    'git'         => $git,
                    'source_url'  => isset( $package['source']['url'] ) ? (string)$package['source']['url'] : '',
                    'reference'   => isset( $package['source']['reference'] ) ? (string)$package['source']['reference'] : '',
                    'time'        => isset( $package['time'] ) ? (int)strtotime( (string)$package['time'] ) : 0,
                    'tint'        => expAppStore::tint( $name ),
                );
            }
        }

        // extension directories no package installed: git working copies (git_manager) and plain copies
        $byExtension = array();
        foreach ( $rows as $name => $row )
        {
            if ( $row['extension'] !== '' )
            {
                $byExtension[$row['extension']] = $name;
            }
        }
        foreach ( is_dir( $extensionDir ) ? scandir( $extensionDir ) : array() as $dir )
        {
            // a clone a rollback moved aside (<name>.rolled-back-<run>) is not installed
            if ( $dir[0] === '.' || !is_dir( $extensionDir . '/' . $dir ) || isset( $byExtension[$dir] ) || strpos( $dir, '.rolled-back-' ) !== false )
            {
                continue;
            }
            $git = is_dir( $extensionDir . '/' . $dir . '/.git' ) ? self::gitHead( $extensionDir . '/' . $dir ) : null;
            $package = $this->readJson( 'extension/' . $dir . '/composer.json' );
            if ( isset( $this->gitPackages[$dir] ) && expAppStore::isPackageName( $this->gitPackages[$dir] ) )
            {
                $name = $this->gitPackages[$dir];
            }
            else
            {
                $name = isset( $package['name'] ) && expAppStore::isPackageName( strtolower( $package['name'] ) )
                    ? strtolower( $package['name'] ) : 'extension:' . $dir;
            }
            if ( isset( $rows[$name] ) )
            {
                $name = 'extension:' . $dir;
            }
            $version = self::extensionVersion( $extensionDir . '/' . $dir );
            if ( $git && $git['tag'] !== '' )
            {
                $version = $git['tag'];
            }
            $rows[$name] = array(
                'name'        => $name,
                'title'       => expAppStore::title( strpos( $name, ':' ) !== false ? $dir : $name ),
                'version'     => $version,
                'type'        => isset( $package['type'] ) && expAppStore::isExtensionType( $package['type'] ) ? (string)$package['type'] : 'exponential-extension',
                'description' => isset( $package['description'] ) ? (string)$package['description'] : '',
                'direct'      => false,
                'constraint'  => '',
                'dev'         => false,
                'extension'   => $dir,
                'active'      => in_array( $dir, $active, true ),
                'method'      => $git ? 'git' : 'files',
                'git'         => $git,
                'source_url'  => $git ? $git['remote'] : '',
                'reference'   => $git ? $git['commit'] : '',
                'time'        => 0,
                'tint'        => expAppStore::tint( $name ),
            );
        }
        uasort( $rows, function ( $a, $b ) { return strcasecmp( $a['title'], $b['title'] ); } );
        return $rows;
    }

    /**
     * Counts for the Library's figures.
     */
    public static function summary( array $rows )
    {
        $s = array( 'total' => count( $rows ), 'extensions' => 0, 'active' => 0, 'direct' => 0, 'git' => 0, 'libraries' => 0 );
        foreach ( $rows as $row )
        {
            $s['extensions'] += $row['extension'] !== '' ? 1 : 0;
            $s['active'] += $row['active'] ? 1 : 0;
            $s['direct'] += $row['direct'] ? 1 : 0;
            $s['git'] += $row['method'] === 'git' || $row['git'] ? 1 : 0;
            $s['libraries'] += $row['extension'] === '' ? 1 : 0;
        }
        return $s;
    }

    /**
     * name => absolute install path, from vendor/composer/installed.json (Composer 1 and 2).
     */
    protected function installPaths()
    {
        $installed = $this->readJson( 'vendor/composer/installed.json' );
        $list = isset( $installed['packages'] ) ? $installed['packages'] : ( is_array( $installed ) ? $installed : array() );
        $paths = array();
        foreach ( $list as $package )
        {
            if ( !isset( $package['name'] ) )
            {
                continue;
            }
            $path = isset( $package['install-path'] ) ? (string)$package['install-path'] : '';
            if ( $path === '' )
            {
                continue;
            }
            $absolute = $path[0] === '/' ? $path : $this->root . '/vendor/composer/' . $path;
            $real = realpath( $absolute );
            $paths[strtolower( $package['name'] )] = $real !== false ? $real : $absolute;
        }
        return $paths;
    }

    protected function activeExtensions()
    {
        if ( $this->active !== null )
        {
            return $this->active;
        }
        return class_exists( 'eZExtension' ) ? array_values( eZExtension::activeExtensions() ) : array();
    }

    protected function readJson( $relative )
    {
        $file = $this->root . '/' . $relative;
        if ( !is_file( $file ) )
        {
            return array();
        }
        $data = json_decode( (string)file_get_contents( $file ), true );
        return is_array( $data ) ? $data : array();
    }

    /**
     * The version an extension states (extension.xml <version>, else ezinfo.php 'Version'), '' when none.
     */
    public static function extensionVersion( $path )
    {
        if ( is_file( $path . '/extension.xml' ) && preg_match( '#<version>\s*([^<\s]+)\s*</version>#', (string)file_get_contents( $path . '/extension.xml' ), $m )
             && $m[1] !== '//autogentag//' )
        {
            return $m[1];
        }
        if ( is_file( $path . '/ezinfo.php' ) && preg_match( '#[\'"]Version[\'"]\s*=>\s*[\'"]([^\'"]+)[\'"]#', (string)file_get_contents( $path . '/ezinfo.php' ), $m ) )
        {
            return $m[1];
        }
        return '';
    }

    /**
     * A working copy's branch, commit, the tag on that commit and the origin address, read from .git without
     * running git: hash branch, commit, tag, remote.
     */
    public static function gitHead( $path )
    {
        $git = $path . '/.git';
        if ( is_file( $git ) && preg_match( '/^gitdir:\s*(.+)$/m', (string)file_get_contents( $git ), $m ) )
        {
            $git = $m[1][0] === '/' ? trim( $m[1] ) : $path . '/' . trim( $m[1] );
        }
        $head = is_file( $git . '/HEAD' ) ? trim( (string)file_get_contents( $git . '/HEAD' ) ) : '';
        $branch = '';
        $commit = '';
        if ( strpos( $head, 'ref: ' ) === 0 )
        {
            $ref = substr( $head, 5 );
            $branch = preg_replace( '#^refs/heads/#', '', $ref );
            $commit = self::resolveRef( $git, $ref );
        }
        else
        {
            $commit = $head;
        }
        $tag = '';
        if ( $commit !== '' )
        {
            foreach ( self::tags( $git ) as $name => $sha )
            {
                if ( $sha === $commit )
                {
                    $tag = $name;
                    break;
                }
            }
        }
        $remote = '';
        if ( is_file( $git . '/config' ) && preg_match( '/\[remote "origin"\][^\[]*?url\s*=\s*(\S+)/s', (string)file_get_contents( $git . '/config' ), $m ) )
        {
            $remote = preg_replace( '#(https?://)[^/@\s]+@#', '$1', $m[1] );
        }
        return array( 'branch' => $branch, 'commit' => $commit, 'tag' => $tag, 'remote' => $remote );
    }

    protected static function resolveRef( $git, $ref )
    {
        if ( is_file( $git . '/' . $ref ) )
        {
            return trim( (string)file_get_contents( $git . '/' . $ref ) );
        }
        if ( is_file( $git . '/packed-refs' ) && preg_match( '/^([0-9a-f]{40}) ' . preg_quote( $ref, '/' ) . '$/m', (string)file_get_contents( $git . '/packed-refs' ), $m ) )
        {
            return $m[1];
        }
        return '';
    }

    /**
     * tag => commit (peeled for annotated tags) from refs/tags and packed-refs.
     */
    protected static function tags( $git )
    {
        $tags = array();
        if ( is_file( $git . '/packed-refs' ) )
        {
            $last = '';
            foreach ( explode( "\n", (string)file_get_contents( $git . '/packed-refs' ) ) as $line )
            {
                if ( preg_match( '#^([0-9a-f]{40}) refs/tags/(.+)$#', $line, $m ) )
                {
                    $tags[$m[2]] = $m[1];
                    $last = $m[2];
                }
                elseif ( $last !== '' && preg_match( '#^\^([0-9a-f]{40})$#', $line, $m ) )
                {
                    $tags[$last] = $m[1];
                }
            }
        }
        if ( is_dir( $git . '/refs/tags' ) )
        {
            foreach ( scandir( $git . '/refs/tags' ) as $name )
            {
                if ( $name[0] !== '.' && is_file( $git . '/refs/tags/' . $name ) )
                {
                    $sha = trim( (string)file_get_contents( $git . '/refs/tags/' . $name ) );
                    // an annotated tag points at a tag object; a lightweight one at the commit
                    $tags[$name] = $sha;
                }
            }
        }
        return $tags;
    }
}
