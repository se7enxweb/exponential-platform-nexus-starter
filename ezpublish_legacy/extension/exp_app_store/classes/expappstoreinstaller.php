<?php
/**
 * File containing the expAppStoreInstaller class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * Turns what the admin asked for ("install this app", "update it") into a run's specification: the exact release
 * (the newest stable one when none was chosen), the method, and for git the repository and the directory under
 * extension/, from the source's data on the app.
 */
class expAppStoreInstaller
{
    /**
     * @return array|string the specification, or why it cannot run
     */
    public static function complete( array $spec )
    {
        $spec += array( 'action' => 'install', 'package' => '', 'version' => '', 'method' => '', 'repository' => '', 'extension' => '',
                        'key_secret' => '', 'local_changes' => '', 'adopt' => '', 'adopt_version' => '', 'license_secret' => '', 'registry' => '' );
        if ( $spec['action'] === 'remove' )
        {
            return self::completeRemove( $spec );
        }
        if ( !expAppStore::isPackageName( $spec['package'] ) )
        {
            return 'Not a package name: ' . $spec['package'];
        }
        $app = expAppStoreSources::app( $spec['package'] );
        if ( !$app )
        {
            return 'No source has ' . $spec['package'];
        }
        if ( !empty( $app['client_app'] ) )
        {
            return $spec['package'] . ' is an app for phones, desktops and the browser, not an extension: get it from its page, it is never installed into the site';
        }
        $row = self::installedRow( $spec['package'], $app );
        if ( $spec['action'] === 'install' && $row )
        {
            return $spec['package'] . ' is installed already (' . $row['version'] . '); update it instead';
        }
        if ( $spec['action'] === 'update' && !$row )
        {
            return $spec['package'] . ' is not installed; install it first';
        }
        if ( $spec['version'] === '' )
        {
            $spec['version'] = $app['latest'];
            if ( $spec['version'] === '' )
            {
                return $spec['package'] . ' has no stable release to install';
            }
        }
        $known = array_map( function ( $v ) { return $v['version']; }, $app['versions'] );
        if ( !in_array( $spec['version'], $known, true ) )
        {
            return $spec['package'] . ' has no release ' . $spec['version'];
        }
        // an older release is allowed (a downgrade), the release installed now is not
        if ( $spec['action'] === 'update' && $row && expAppStore::normalize( $spec['version'] ) === expAppStore::normalize( $row['version'] ) )
        {
            return $spec['package'] . ' ' . $row['version'] . ' is installed already';
        }
        if ( $spec['method'] === '' )
        {
            // an app that is a git working copy stays one; else the site's default
            $spec['method'] = $row && $row['method'] === 'git' ? 'git' : (string)expAppStore::setting( 'Install', 'DefaultMethod', 'composer' );
        }
        if ( $spec['method'] === 'composer' && $row && $row['method'] === 'files' && $row['extension'] !== '' )
        {
            // installed as plain files (no Composer, no git): this run adopts it into Composer
            $spec['adopt'] = $row['extension'];
            $spec['adopt_version'] = expAppStore::isVersion( (string)$row['version'] ) ? (string)$row['version'] : '';
        }
        if ( $spec['method'] === 'git' )
        {
            if ( $spec['repository'] === '' )
            {
                $spec['repository'] = $row && !empty( $row['git']['remote'] ) ? $row['git']['remote'] : $app['repository'];
            }
            if ( $spec['extension'] === '' )
            {
                $spec['extension'] = $row && $row['extension'] !== '' ? $row['extension']
                    : ( $app['installer_name'] !== '' ? $app['installer_name'] : substr( $spec['package'], strpos( $spec['package'], '/' ) + 1 ) );
            }
        }
        return $spec;
    }

    /**
     * A removal: the library row of the package (vendor/name) or of a plain extension (extension:<dir>), by what this
     * node has; refused for the store's own tools and for what another active extension or package needs. Each node
     * checks again before it changes anything.
     *
     * @return array|string
     */
    public static function completeRemove( array $spec )
    {
        $package = (string)$spec['package'];
        $package = strpos( $package, 'extension:' ) === 0 ? $package : strtolower( $package );
        $installed = expAppStoreCatalog::installed();
        $row = isset( $installed[$package] ) ? $installed[$package] : null;
        if ( !$row && expAppStore::isPackageName( $package ) )
        {
            $app = expAppStoreSources::app( $package );
            $row = $app ? self::installedRow( $package, $app ) : null;
        }
        if ( !$row )
        {
            return $package . ' is not installed';
        }
        $refusal = self::removeRefusal( $row, class_exists( 'eZExtension' ) ? eZExtension::activeExtensions() : array() );
        if ( $refusal !== '' )
        {
            return $refusal;
        }
        $spec['package'] = $row['name'];
        $spec['method'] = $row['method'];
        $spec['extension'] = $row['extension'];
        $spec['version'] = (string)$row['version'];
        return $spec;
    }

    /**
     * Why a library row may not be removed ('' when it may): one of [Install] KeepInstalled[] (the store's own tools,
     * the kernel), a folder the site's own git repository tracks (shipped with Exponential), or something another
     * active extension or installed package needs.
     */
    public static function removeRefusal( array $row, array $active, $root = null )
    {
        $root = $root !== null ? $root : expAppStore::root();
        $keep = array_map( 'strtolower', (array)expAppStore::setting( 'Install', 'KeepInstalled', array() ) );
        if ( in_array( strtolower( $row['name'] ), $keep, true ) || ( $row['extension'] !== '' && in_array( strtolower( $row['extension'] ), $keep, true ) ) )
        {
            return $row['name'] . ' is kept installed (appstore.ini [Install] KeepInstalled[]): the App Store or the system needs it';
        }
        if ( $row['method'] === 'files' && $row['extension'] !== '' && is_dir( $root . '/.git' ) )
        {
            $tracked = @shell_exec( 'git -C ' . escapeshellarg( $root ) . ' ls-files -- ' . escapeshellarg( 'extension/' . $row['extension'] ) . ' 2>/dev/null | head -1' );
            if ( is_string( $tracked ) && trim( $tracked ) !== '' )
            {
                return 'extension/' . $row['extension'] . ' is part of the site\'s own repository (shipped with Exponential), not an app to remove';
            }
        }
        $needs = self::dependents( $row, $active, $root );
        if ( $needs )
        {
            return $row['name'] . ' is needed by ' . implode( ', ', $needs ) . '; remove or switch those off first';
        }
        return '';
    }

    /**
     * What needs this app: active extensions whose extension.xml requires or extends its extension, and installed
     * Composer packages that require its package.
     *
     * @return string[]
     */
    public static function dependents( array $row, array $active, $root = null )
    {
        $root = $root !== null ? $root : expAppStore::root();
        $found = array();
        if ( $row['extension'] !== '' )
        {
            foreach ( $active as $extension )
            {
                $file = $root . '/extension/' . $extension . '/extension.xml';
                if ( $extension === $row['extension'] || !is_file( $file ) )
                {
                    continue;
                }
                $xml = @simplexml_load_file( $file );
                if ( !$xml || !isset( $xml->dependencies ) )
                {
                    continue;
                }
                foreach ( array( 'requires', 'extends' ) as $kind )
                {
                    if ( !isset( $xml->dependencies->{$kind} ) )
                    {
                        continue;
                    }
                    foreach ( $xml->dependencies->{$kind}->extension as $needed )
                    {
                        if ( (string)$needed['name'] === $row['extension'] )
                        {
                            $found[] = 'extension ' . $extension . ' (' . $kind . ' ' . $row['extension'] . ')';
                        }
                    }
                }
            }
        }
        if ( expAppStore::isPackageName( $row['name'] ) )
        {
            $installed = expAppStore::readJson( $root . '/vendor/composer/installed.json' );
            $list = isset( $installed['packages'] ) ? $installed['packages'] : ( is_array( $installed ) ? $installed : array() );
            foreach ( $list as $package )
            {
                if ( !isset( $package['name'] ) || strtolower( $package['name'] ) === $row['name'] || empty( $package['require'] ) )
                {
                    continue;
                }
                $requires = array_change_key_case( (array)$package['require'], CASE_LOWER );
                if ( isset( $requires[$row['name']] ) )
                {
                    $found[] = 'package ' . strtolower( $package['name'] );
                }
            }
        }
        return array_values( array_unique( $found ) );
    }

    /**
     * What the site has of an app: its library row by package name, else the row of a plain extension directory with
     * the app's installer name (an extension copied by hand whose composer.json names no package, or another one).
     */
    public static function installedRow( $package, array $app )
    {
        $installed = expAppStoreCatalog::installed();
        if ( isset( $installed[$package] ) )
        {
            return $installed[$package];
        }
        $dir = $app['installer_name'] !== '' ? $app['installer_name'] : substr( $package, strpos( $package, '/' ) + 1 );
        foreach ( $installed as $row )
        {
            if ( $row['extension'] === $dir && $row['method'] === 'files' )
            {
                return $row;
            }
        }
        return null;
    }
}
