<?php
/**
 * File containing the expAppStoreApply class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * The step of a run on one node, in that node's installation (bin/php/appstore.php apply): install, update or roll
 * back one app with the tools of the installation:
 *
 *   composer  ezupdate (eZUpdateSnapshot): a snapshot of composer.json and composer.lock under the run's id, the
 *             local changes policy, composer require <package>:<version> --no-update, then a guarded update of that
 *             package and its dependencies only (refused when it would touch another installed package), the
 *             snapshot put back when anything fails; a rollback puts the snapshot back the same guarded way, never
 *             with composer install;
 *   git       git_manager (GitManagerWorkingCopy): extension/<name> cloned at the release tag, or updated to it with
 *             the local changes policy, recorded under the run's id; a rollback checks out what was there before
 *             (or moves a fresh clone aside).
 *
 * An extension that is installed is switched on (settings/override/site.ini.append.php, as Setup > Extensions does);
 * a rollback of that install switches it off again. Then the autoloads are regenerated. The node keeps what it did
 * in <var>/appstore/node/<run>.json, which its rollback reads.
 */
class expAppStoreApply
{
    /** @var callable prints a line */
    protected $out;

    public function __construct( $out )
    {
        $this->out = $out;
    }

    protected function say( $text )
    {
        call_user_func( $this->out, (string)$text );
    }

    public static function recordFile( $id )
    {
        return expAppStore::runDir() . '/node/' . $id . '.json';
    }

    /**
     * The step of a run on this node; when it succeeds, the paths it changed are listed for a tree sync
     * ([Install] SyncWriteback, see writeback()).
     *
     * @param array $spec the run's specification (expAppStoreRun), with id
     * @return bool success
     */
    public function apply( array $spec )
    {
        $root = expAppStore::root();
        $pathsBefore = self::installPaths( $root );
        $lockBefore = self::lockVersions( $root . '/composer.lock' );
        $filesBefore = array();
        foreach ( array( 'composer.json', 'composer.lock', 'settings/override/site.ini.append.php' ) as $file )
        {
            $filesBefore[$file] = @md5_file( $root . '/' . $file );
        }
        $ok = $this->applyAction( $spec );
        if ( $ok )
        {
            // only what this run changed: a path listed here overwrites the upstream copy
            $paths = array( 'autoload/' );
            foreach ( $filesBefore as $file => $md5 )
            {
                if ( @md5_file( $root . '/' . $file ) !== $md5 )
                {
                    $paths[] = $file;
                }
            }
            $pathsAfter = self::installPaths( $root );
            $lockAfter = self::lockVersions( $root . '/composer.lock' );
            if ( $lockAfter !== $lockBefore )
            {
                $paths[] = 'vendor/composer/';
                $paths[] = 'vendor/autoload.php';
            }
            foreach ( array_keys( $lockBefore + $lockAfter ) as $name )
            {
                if ( ( isset( $lockBefore[$name] ) ? $lockBefore[$name] : null ) === ( isset( $lockAfter[$name] ) ? $lockAfter[$name] : null ) )
                {
                    continue;
                }
                foreach ( array( $pathsBefore, $pathsAfter ) as $map )
                {
                    if ( isset( $map[$name] ) )
                    {
                        $paths[] = $map[$name] . '/';
                    }
                }
            }
            foreach ( array( 'extension', 'adopt' ) as $key )
            {
                if ( !empty( $spec[$key] ) && preg_match( '/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}$/', (string)$spec[$key] ) )
                {
                    $paths[] = 'extension/' . $spec[$key] . '/';
                }
            }
            if ( $spec['action'] === 'rollback' )
            {
                $record = expAppStore::readJson( self::recordFile( (string)$spec['of'] ) );
                if ( $record && !empty( $record['before']['extension'] ) )
                {
                    $paths[] = 'extension/' . $record['before']['extension'] . '/';
                }
            }
            $this->writeback( $paths );
        }
        return $ok;
    }

    /**
     * Appends the paths a run changed here (relative to the root; a directory ends in /) to the list a tree sync reads
     * ([Install] SyncWriteback, relative to the root): a node whose tree is a mirror of another (a dev tree pulled with
     * --delete) pushes these paths upstream before its next pull, so the pull does not undo the run.
     */
    protected function writeback( array $paths )
    {
        $file = expAppStoreNodes::relativeSetting( 'SyncWriteback', 'var/appstore/sync-writeback.list' );
        if ( $file === '' )
        {
            return;
        }
        $file = expAppStore::root() . '/' . $file;
        $have = is_file( $file ) ? file( $file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES ) : array();
        $new = array();
        foreach ( $paths as $path )
        {
            if ( preg_match( '#^(composer\.json|composer\.lock|vendor/[A-Za-z0-9_./-]+|extension/[A-Za-z0-9_.-]+/?|autoload/|settings/override/site\.ini\.append\.php)$#', $path )
                 && strpos( $path, '..' ) === false && !in_array( $path, $have, true ) && !in_array( $path, $new, true ) )
            {
                $new[] = $path;
            }
        }
        if ( $new )
        {
            @mkdir( dirname( $file ), 0775, true );
            file_put_contents( $file, implode( "\n", $new ) . "\n", FILE_APPEND | LOCK_EX );
            $this->say( 'Listed ' . count( $new ) . ' changed path(s) for the tree sync (' . substr( $file, strlen( expAppStore::root() ) + 1 ) . ').' );
        }
    }

    /** name => install path relative to the root (packages installed inside the root only), from installed.json */
    public static function installPaths( $root )
    {
        $installed = expAppStore::readJson( $root . '/vendor/composer/installed.json' );
        $list = isset( $installed['packages'] ) ? $installed['packages'] : ( is_array( $installed ) ? $installed : array() );
        $paths = array();
        $real = realpath( $root );
        foreach ( $list as $item )
        {
            if ( !isset( $item['name'], $item['install-path'] ) )
            {
                continue;
            }
            $path = realpath( $root . '/vendor/composer/' . $item['install-path'] );
            if ( $path === false || $real === false || strpos( $path, $real . '/' ) !== 0 )
            {
                // not there (any more): the path as installed.json says it (relative to vendor/composer), when it
                // stays inside the root
                $parts = array();
                foreach ( explode( '/', 'vendor/composer/' . $item['install-path'] ) as $part )
                {
                    if ( $part === '..' )
                    {
                        if ( !$parts )
                        {
                            $parts = null;
                            break;
                        }
                        array_pop( $parts );
                    }
                    elseif ( $part !== '' && $part !== '.' )
                    {
                        $parts[] = $part;
                    }
                }
                if ( $parts && count( $parts ) >= 2 )
                {
                    $paths[strtolower( $item['name'] )] = implode( '/', $parts );
                }
                continue;
            }
            $paths[strtolower( $item['name'] )] = substr( $path, strlen( $real ) + 1 );
        }
        return $paths;
    }

    /** name => version from a composer.lock */
    public static function lockVersions( $file )
    {
        $lock = is_file( $file ) ? json_decode( (string)file_get_contents( $file ), true ) : null;
        $versions = array();
        foreach ( array( 'packages', 'packages-dev' ) as $section )
        {
            foreach ( isset( $lock[$section] ) && is_array( $lock[$section] ) ? $lock[$section] : array() as $package )
            {
                if ( isset( $package['name'], $package['version'] ) )
                {
                    $versions[strtolower( $package['name'] )] = (string)$package['version'] . '#' . ( isset( $package['dist']['reference'] ) ? $package['dist']['reference'] : '' );
                }
            }
        }
        return $versions;
    }

    protected function applyAction( array $spec )
    {
        $id = isset( $spec['id'] ) ? (string)$spec['id'] : '';
        if ( !expAppStoreRun::isId( $id ) )
        {
            $this->say( 'FAIL no run id' );
            return false;
        }
        if ( $spec['action'] === 'rollback' )
        {
            return $this->rollback( $id, (string)$spec['of'] );
        }
        $checked = expAppStoreRun::validate( $spec );
        if ( !is_array( $checked ) )
        {
            $this->say( 'FAIL ' . $checked );
            return false;
        }
        $spec = $checked + array( 'id' => $id );
        $spec['id'] = $id;
        if ( $spec['action'] === 'remove' )
        {
            return $this->remove( $spec );
        }
        $before = $this->installed( $spec['package'], $spec['extension'] );
        $record = array( 'id' => $id, 'action' => $spec['action'], 'package' => $spec['package'], 'method' => $spec['method'],
                         'version' => $spec['version'], 'before' => $before, 'after' => null, 'activated' => '', 'ok' => false, 'time' => time(),
                         'node' => php_uname( 'n' ) );
        $this->say( 'Node ' . php_uname( 'n' ) . ', ' . expAppStore::root() );
        $this->say( 'Installed before: ' . ( $before ? $before['version'] : 'nothing' ) );

        $ok = $spec['method'] === 'git' ? $this->viaGit( $spec ) : $this->viaComposerLicensed( $spec );
        if ( $ok && $spec['method'] === 'git' )
        {
            // the clone's own composer.json may name another package (an upstream fork): remember whose it is
            expAppStoreLibrary::rememberGitPackage( $spec['extension'], $spec['package'] );
            $record['extension'] = $spec['extension'];
        }
        if ( $ok )
        {
            $after = $this->installed( $spec['package'], $spec['extension'] );
            $record['after'] = $after;
            $extension = $after && $after['extension'] !== '' ? $after['extension'] : ( $spec['method'] === 'git' ? $spec['extension'] : '' );
            if ( $extension !== '' && !in_array( $extension, $this->activeExtensions(), true ) )
            {
                if ( $this->switchExtension( $extension, true ) )
                {
                    $record['activated'] = $extension;
                }
            }
            $ok = $this->autoloads();
            $this->say( 'Installed now: ' . ( $after ? $after['version'] : '?' ) );
        }
        $record['ok'] = $ok;
        expAppStore::writeJson( self::recordFile( $id ), $record );
        $this->say( ( $ok ? 'PASS ' : 'FAIL ' ) . expAppStoreNodes::label( $spec ) . ' on ' . php_uname( 'n' ) );
        return $ok;
    }

    /**
     * Removes an app on this node, by what this node has of it (its own library row): the extension is switched off
     * first (refused when another active extension or installed package needs it), then
     *   composer      a snapshot (ezupdate), composer remove <package> --no-update and a guarded update: only the
     *                 package goes, with the dependencies nothing else needs; refused when any other installed
     *                 package would move. A copy of its folder is kept in the snapshot;
     *   git, files    extension/<name> moves into the run's folder (<var>/appstore/removed/<run>/<name>).
     * Nothing is deleted that a rollback cannot put back. A node that does not have the app passes.
     */
    protected function remove( array $spec )
    {
        $id = $spec['id'];
        $before = $this->installed( $spec['package'], $spec['extension'] );
        $record = array( 'id' => $id, 'action' => 'remove', 'package' => $spec['package'], 'method' => $before ? $before['method'] : $spec['method'],
                         'version' => $before ? $before['version'] : $spec['version'], 'before' => $before, 'after' => null,
                         'deactivated' => '', 'moved' => null, 'composer' => false, 'ok' => false, 'time' => time(), 'node' => php_uname( 'n' ) );
        $this->say( 'Node ' . php_uname( 'n' ) . ', ' . expAppStore::root() );
        if ( !$before )
        {
            $this->say( 'Not installed on this node: nothing to remove here.' );
            $record['ok'] = true;
            expAppStore::writeJson( self::recordFile( $id ), $record );
            $this->say( 'PASS ' . expAppStoreNodes::label( $spec ) . ' on ' . php_uname( 'n' ) );
            return true;
        }
        $this->say( 'Installed before: ' . ( $before['version'] !== '' ? $before['version'] : 'no version' ) . ' (' . $before['method']
            . ( $before['extension'] !== '' ? ', extension/' . $before['extension'] . ( $before['active'] ? ', active' : ', not active' ) : '' ) . ')' );
        $refusal = expAppStoreInstaller::removeRefusal( $before, $this->activeExtensions() );
        if ( $refusal !== '' )
        {
            $this->say( 'FAIL ' . $refusal . '. Nothing was changed.' );
            expAppStore::writeJson( self::recordFile( $id ), $record );
            return false;
        }
        $extension = $before['extension'];
        if ( $extension !== '' && in_array( $extension, $this->activeExtensions(), true ) )
        {
            if ( !$this->switchExtension( $extension, false ) )
            {
                $this->say( 'FAIL could not switch extension ' . $extension . ' off; nothing else was changed.' );
                expAppStore::writeJson( self::recordFile( $id ), $record );
                return false;
            }
            $record['deactivated'] = $extension;
        }
        $ok = $before['method'] === 'composer' ? $this->removeViaComposer( $spec, $before, $record ) : $this->removeFolder( $spec, $before, $record );
        if ( !$ok && $record['deactivated'] !== '' )
        {
            $this->switchExtension( $record['deactivated'], true );
            $record['deactivated'] = '';
        }
        if ( $ok )
        {
            $ok = $this->autoloads();
            $after = $this->installed( $spec['package'], $extension );
            $record['after'] = $after;
            $this->say( 'Installed now: ' . ( $after ? $after['version'] . ' (still there)' : 'nothing' ) );
        }
        $record['ok'] = $ok;
        expAppStore::writeJson( self::recordFile( $id ), $record );
        $this->say( ( $ok ? 'PASS ' : 'FAIL ' ) . expAppStoreNodes::label( $spec ) . ' on ' . php_uname( 'n' ) );
        return $ok;
    }

    /**
     * composer remove of one package the site's composer.json requires: a snapshot first, composer remove --no-update,
     * a dry run; any installed package that would be installed, updated or downgraded stops the run, the packages
     * only the removed one needed go with it (listed first). Never composer install or a full update.
     */
    protected function removeViaComposer( array $spec, array $before, array &$record )
    {
        if ( !class_exists( 'eZUpdateSnapshot' ) || !method_exists( 'eZUpdateSnapshot', 'guardedUpdate' ) )
        {
            $this->say( 'FAIL removing with Composer needs ezupdate 1.1.30 or later (eZUpdateSnapshot::guardedUpdate)' );
            return false;
        }
        $package = $before['name'];
        $root = expAppStore::root();
        $composer = expAppStore::readJson( $root . '/composer.json' );
        $required = isset( $composer['require'] ) ? array_change_key_case( (array)$composer['require'], CASE_LOWER ) : array();
        $requiredDev = isset( $composer['require-dev'] ) ? array_change_key_case( (array)$composer['require-dev'], CASE_LOWER ) : array();
        if ( !isset( $required[$package] ) && !isset( $requiredDev[$package] ) )
        {
            $this->say( 'FAIL ' . $package . ' is not required by the site\'s composer.json itself (another package brings it); nothing was changed' );
            return false;
        }
        $locked = eZUpdateSnapshot::lockVersions( $root . '/composer.lock' );
        $taken = eZUpdateSnapshot::take( $spec['id'], 'App Store: ' . expAppStoreNodes::label( $spec ), $root );
        if ( !is_array( $taken ) )
        {
            $this->say( 'FAIL ' . $taken );
            return false;
        }
        $record['composer'] = true;
        $snap = eZUpdateSnapshot::directory() . '/' . $spec['id'];
        $this->say( 'Snapshot ' . $spec['id'] . ': composer.json and composer.lock as they were before this run.' );
        $path = $this->installPath( $package );
        if ( $path !== '' && is_dir( $path ) )
        {
            // what Composer deletes is kept: local edits made in place are never lost
            $copy = $this->exec( array( 'cp', '-a', $path, $snap . '/kept-' . basename( $path ) ), $root );
            if ( $copy['exit'] !== 0 )
            {
                $this->say( 'FAIL could not keep a copy of ' . $path . ': ' . trim( $copy['output'] ) );
                return false;
            }
            $this->say( 'Kept a copy of ' . substr( $path, strlen( $root ) + 1 ) . ' in ' . $snap . '/kept-' . basename( $path ) . '.' );
        }
        $write = function ( $chunk ) { $this->say( rtrim( $chunk, "\n" ) ); };
        $manager = eZUpdateManager::getInstance();
        $this->say( '$ composer remove ' . $package . ' --no-update' . ( isset( $requiredDev[$package] ) && !isset( $required[$package] ) ? ' --dev' : '' ) );
        $arguments = array( 'remove', $package, '--no-update', '--no-ansi' );
        if ( isset( $requiredDev[$package] ) && !isset( $required[$package] ) )
        {
            $arguments[] = '--dev';
        }
        $removed = $manager->run( $arguments, null, $write );
        if ( $removed['exit'] !== 0 )
        {
            $this->putBack( $spec['id'] );
            $this->say( 'FAIL composer remove --no-update (exit ' . $removed['exit'] . ')' );
            return false;
        }
        $this->say( '$ composer update ' . $package . ' --with-dependencies --dry-run' );
        $dry = $manager->run( array( 'update', $package, '--with-dependencies', '--dry-run', '--no-ansi', '--no-progress' ) );
        $operations = eZUpdateSnapshot::parseOperations( $dry['output'] );
        $foreign = array();
        $orphans = array();
        foreach ( $operations as $name => $kind )
        {
            if ( $name === $package )
            {
                continue;
            }
            if ( $kind === 'remove' && isset( $locked[$name] ) )
            {
                $orphans[] = $name;
            }
            else
            {
                $foreign[] = $name . ' (' . $kind . ')';
            }
        }
        if ( $dry['exit'] !== 0 || $foreign || !isset( $operations[$package] ) )
        {
            $this->say( trim( $dry['output'] ) );
            $this->putBack( $spec['id'] );
            $this->say( 'FAIL ' . ( $foreign ? 'removing ' . $package . ' would also change other packages: ' . implode( ', ', $foreign )
                    : ( $dry['exit'] !== 0 ? 'composer cannot remove ' . $package . ' (exit ' . $dry['exit'] . ')'
                    : 'Composer would not remove ' . $package . ' (another package still requires it)' ) )
                . '. Nothing was changed.' );
            return false;
        }
        if ( $orphans )
        {
            $this->say( 'Also removes, needed by nothing else: ' . implode( ', ', $orphans ) );
        }
        $list = array_merge( array( $package ), $orphans );
        $result = eZUpdateSnapshot::guardedUpdate( $list, array_diff_key( $locked, array_flip( $list ) ), $write );
        if ( $result['foreign'] || $result['exit'] !== 0 )
        {
            $this->putBack( $spec['id'] );
            $this->say( 'FAIL composer update ' . $package . ( $result['foreign'] ? ': it would also change ' . implode( ', ', $result['foreign'] ) : ' (exit ' . $result['exit'] . ')' ) );
            return false;
        }
        return true;
    }

    /** A git working copy or a plain folder: extension/<name> moves into <var>/appstore/removed/<run>/<name> */
    protected function removeFolder( array $spec, array $before, array &$record )
    {
        $dir = $before['extension'];
        if ( $dir === '' || !preg_match( '/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}$/', $dir ) )
        {
            $this->say( 'FAIL ' . $before['name'] . ' has no extension folder to remove' );
            return false;
        }
        $src = expAppStore::root() . '/extension/' . $dir;
        if ( is_link( $src ) )
        {
            $this->say( 'FAIL extension/' . $dir . ' is a symbolic link; remove it by hand' );
            return false;
        }
        $kept = expAppStore::runDir() . '/removed/' . $spec['id'];
        if ( !is_dir( $kept ) && !@mkdir( $kept, 0775, true ) )
        {
            $this->say( 'FAIL could not create ' . $kept );
            return false;
        }
        if ( !@rename( $src, $kept . '/' . $dir ) )
        {
            $this->say( 'FAIL could not move extension/' . $dir . ' to ' . $kept . '/' . $dir );
            return false;
        }
        $record['moved'] = array( 'from' => 'extension/' . $dir, 'to' => $kept . '/' . $dir );
        $this->say( 'Moved extension/' . $dir . ' (' . $before['method'] . ') to ' . $kept . '/' . $dir . ' (a rollback puts it back).' );
        return true;
    }

    /** Puts back what remove() did on this node, from its record */
    protected function rollbackRemove( array $record, $of )
    {
        $ok = true;
        if ( !empty( $record['composer'] ) )
        {
            if ( !class_exists( 'eZUpdateSnapshot' ) || !eZUpdateSnapshot::fetch( $of ) )
            {
                $this->say( 'FAIL no ezupdate snapshot ' . $of . ' on this node' );
                return false;
            }
            $ok = $this->putBack( $of );
        }
        elseif ( !empty( $record['moved'] ) )
        {
            $dst = expAppStore::root() . '/' . $record['moved']['from'];
            if ( file_exists( $dst ) )
            {
                $this->say( 'FAIL ' . $record['moved']['from'] . ' exists again; the removed folder stays in ' . $record['moved']['to'] );
                return false;
            }
            $ok = @rename( $record['moved']['to'], $dst );
            $this->say( $ok ? 'Put ' . $record['moved']['from'] . ' back.' : 'FAIL could not move ' . $record['moved']['to'] . ' back to ' . $record['moved']['from'] );
        }
        if ( $ok && !empty( $record['deactivated'] ) )
        {
            $ok = $this->switchExtension( $record['deactivated'], true );
        }
        return $ok;
    }

    /** The absolute install path of an installed Composer package ('' when unknown) */
    protected function installPath( $package )
    {
        $installed = expAppStore::readJson( expAppStore::root() . '/vendor/composer/installed.json' );
        $list = isset( $installed['packages'] ) ? $installed['packages'] : ( is_array( $installed ) ? $installed : array() );
        foreach ( $list as $item )
        {
            if ( isset( $item['name'], $item['install-path'] ) && strtolower( $item['name'] ) === $package )
            {
                $path = realpath( expAppStore::root() . '/vendor/composer/' . $item['install-path'] );
                return $path === false ? '' : $path;
            }
        }
        return '';
    }

    /**
     * viaComposer() for a licensed app (spec license_secret and registry, an app bought from a store): the registry
     * joins the site's composer.json repositories when it is not there (registry-<host>; it stays after a rollback),
     * and Composer gets the license key in COMPOSER_AUTH (http-basic token:<key>) for this run only: never in a file,
     * never in the run's log, and taken out of the environment again however the run ends.
     */
    protected function viaComposerLicensed( array $spec )
    {
        if ( empty( $spec['license_secret'] ) || !in_array( $spec['action'], array( 'install', 'update' ), true ) )
        {
            return $this->viaComposer( $spec );
        }
        $auth = expAppStoreMarket::composerAuth( $spec['license_secret'], $spec['registry'] );
        if ( $auth === null )
        {
            $this->say( 'FAIL the license key ' . $spec['license_secret'] . ' is not in the secret store (Setup > Secrets)' );
            return false;
        }
        $root = expAppStore::root();
        $composer = json_decode( (string)@file_get_contents( $root . '/composer.json' ), true );
        $url = 'https://' . $spec['registry'];
        $known = false;
        foreach ( is_array( $composer ) && isset( $composer['repositories'] ) ? (array)$composer['repositories'] : array() as $repository )
        {
            if ( is_array( $repository ) && isset( $repository['url'] ) && rtrim( (string)$repository['url'], '/' ) === $url )
            {
                $known = true;
            }
        }
        $previous = getenv( 'COMPOSER_AUTH' );
        putenv( 'COMPOSER_AUTH=' . $auth );
        try
        {
            if ( !$known )
            {
                $name = expAppStoreMarket::repositoryName( $spec['registry'] );
                $this->say( '$ composer config repositories.' . $name . ' composer ' . $url );
                $result = eZUpdateManager::getInstance()->run( array( 'config', 'repositories.' . $name, 'composer', $url, '--no-ansi' ) );
                if ( $result['exit'] !== 0 )
                {
                    $this->say( 'FAIL composer config (exit ' . $result['exit'] . ')' );
                    return false;
                }
            }
            $this->say( 'Licensed install: the key ' . $spec['license_secret'] . ' opens ' . $url . ' for this run.' );
            return $this->viaComposer( $spec );
        }
        finally
        {
            putenv( $previous === false ? 'COMPOSER_AUTH' : 'COMPOSER_AUTH=' . $previous );
        }
    }

    /**
     * composer require <package>:<version> --no-update, then a guarded update of that package and its dependencies
     * only (eZUpdateSnapshot::guardedUpdate(): a dry run first; when it would touch any other installed package, the
     * run stops and composer.json and composer.lock go back). Never a composer install or a full update: on a live
     * site the other packages stay exactly as they are. Before: the snapshot of the run and the local changes policy.
     */
    protected function viaComposer( array $spec )
    {
        if ( !class_exists( 'eZUpdateSnapshot' ) || !method_exists( 'eZUpdateSnapshot', 'guardedUpdate' ) )
        {
            $this->say( 'FAIL installing with Composer needs ezupdate 1.1.30 or later (eZUpdateSnapshot::guardedUpdate)' );
            return false;
        }
        $manager = eZUpdateManager::getInstance();
        if ( !eZUpdateManager::isPackageName( $spec['package'] ) || !eZUpdateManager::isConstraint( $spec['version'] ) )
        {
            $this->say( 'FAIL not a package or version Composer takes' );
            return false;
        }
        $root = expAppStore::root();
        $before = eZUpdateSnapshot::lockVersions( $root . '/composer.lock' );
        $taken = eZUpdateSnapshot::take( $spec['id'], 'App Store: ' . expAppStoreNodes::label( $spec ), $root );
        if ( !is_array( $taken ) )
        {
            $this->say( 'FAIL ' . $taken );
            return false;
        }
        $this->say( 'Snapshot ' . $spec['id'] . ': composer.json and composer.lock as they were before this run.' );
        $write = function ( $chunk ) { $this->say( rtrim( $chunk, "\n" ) ); };
        $adopt = null;
        if ( !empty( $spec['adopt'] ) )
        {
            $adopt = $this->adoptPrepare( $spec );
            if ( $adopt === false )
            {
                return false;
            }
        }

        $this->say( '$ composer require ' . $spec['package'] . ':' . $spec['version'] . ' --no-update' );
        $require = $manager->run( array( 'require', $spec['package'] . ':' . $spec['version'], '--no-update', '--no-ansi' ), null, $write );
        if ( $require['exit'] !== 0 )
        {
            $this->putBack( $spec['id'] );
            $this->say( 'FAIL composer require --no-update (exit ' . $require['exit'] . ')' );
            return false;
        }
        // packages whose lock fell behind what composer.json requires already come along, to the newest version their
        // constraint allows (owner decision): otherwise the targeted update cannot resolve; nothing else may move
        $list = array( $spec['package'] );
        foreach ( expAppStoreConstraint::staleLocked( $root ) as $name => $info )
        {
            if ( $name !== $spec['package'] )
            {
                $list[] = $name;
                $this->say( 'Also brings up to composer.json: ' . $name . ' ' . $info[0] . ' -> the newest version of ' . $info[1] . ' (the lock is behind composer.json)' );
            }
        }
        // local changes matter only in the packages this run changes: the other packages of a live site may be working
        // copies with changes of their own, which the run leaves alone
        $dry = $manager->run( array_merge( array( 'update' ), $list, array( '--with-dependencies', '--dry-run', '--no-ansi', '--no-progress' ) ) );
        $touched = array_intersect_key( eZUpdateSnapshot::parseOperations( $dry['output'] ), $before );
        if ( !$this->localChangesOf( array_keys( $touched ), $spec ) )
        {
            $this->putBack( $spec['id'] );
            return false;
        }
        $this->say( '$ composer update ' . implode( ' ', $list ) . ' --with-dependencies (a dry run first)' );
        $result = eZUpdateSnapshot::guardedUpdate( $list, array_diff_key( $before, array_flip( $list ) ), $write );
        if ( $result['foreign'] )
        {
            $this->putBack( $spec['id'] );
            $this->say( 'FAIL this would also change installed packages besides ' . $spec['package'] . ': ' . implode( ', ', $result['foreign'] )
                . '. vendor/ or the lock differ from what is installed, or a dependency would move. Nothing was changed; '
                . 'update those packages on purpose first (a full composer update, with a backup), then install again.' );
            return false;
        }
        if ( $result['exit'] !== 0 )
        {
            $this->say( 'FAIL composer update ' . $spec['package'] . ' (exit ' . $result['exit'] . ')' );
            $this->putBack( $spec['id'] );
            return false;
        }
        if ( $adopt && $adopt['size'] > 0 && !$this->adoptApplyPatch( $spec, $adopt ) )
        {
            $this->putBack( $spec['id'] );
            return false;
        }
        return true;
    }

    /**
     * Adopting an extension installed as plain files into Composer, before Composer runs: the folder moves into the
     * run's snapshot (<snapshot>/b, the backup, put back by a rollback), the package's dist of the SAME installed
     * version is fetched (<snapshot>/a), and the difference between the two is the site's local edits
     * (<snapshot>/adopt.patch, shown in the log). With local changes refused, edits stop the run and the folder goes
     * back; with stash they are applied on top of the new version after Composer (adoptApplyPatch()).
     *
     * @return array|false hash dir, patch (file), size (bytes, 0: no local edits)
     */
    protected function adoptPrepare( array $spec )
    {
        $dir = $spec['adopt'];
        $root = expAppStore::root();
        $src = $root . '/extension/' . $dir;
        $snap = eZUpdateSnapshot::directory() . '/' . $spec['id'];
        if ( !file_exists( $src ) && !is_link( $src ) )
        {
            // the app is a plain folder on another node, not on this one: a fresh install here
            $this->say( 'extension/' . $dir . ' is not on this node: Composer installs ' . $spec['package'] . ' here fresh, nothing to adopt.' );
            return array( 'dir' => $dir, 'patch' => '', 'size' => 0 );
        }
        if ( !is_dir( $src ) || is_link( $src ) )
        {
            $this->say( 'FAIL extension/' . $dir . ' is not a folder to adopt' );
            return false;
        }
        if ( file_exists( $src . '/.git' ) )
        {
            $this->say( 'FAIL extension/' . $dir . ' is a git working copy; update it with the git method' );
            return false;
        }
        if ( self::countFiles( $src ) === 0 )
        {
            // an empty folder (a copy that never arrived, or was emptied) holds no edits: it is set aside, so a
            // rollback puts it back as it was, and Composer installs fresh; never read as "every file deleted"
            expAppStore::writeJson( $snap . '/adopt.json', array( 'dir' => $dir, 'version' => $spec['adopt_version'], 'time' => time(), 'empty' => true ) );
            if ( !@rename( $src, $snap . '/b' ) )
            {
                $this->say( 'FAIL could not move the empty folder extension/' . $dir . ' into the snapshot' );
                return false;
            }
            $this->say( 'extension/' . $dir . ' is an empty folder on this node: set aside (' . $snap . '/b), Composer installs ' . $spec['package'] . ' here fresh.' );
            return array( 'dir' => $dir, 'patch' => '', 'size' => 0 );
        }
        $this->say( 'Adopting extension/' . $dir . ' (installed as files, version ' . ( $spec['adopt_version'] !== '' ? $spec['adopt_version'] : 'unknown' ) . ') into Composer.' );
        // the dist of the version installed now, to tell the site's own edits from the release
        $distUrl = '';
        $app = expAppStoreSources::app( $spec['package'] );
        foreach ( $app ? $app['versions'] : array() as $v )
        {
            if ( $spec['adopt_version'] !== '' && expAppStore::normalize( $v['version'] ) === expAppStore::normalize( $spec['adopt_version'] ) && $v['dist_url'] !== '' )
            {
                $distUrl = $v['dist_url'];
                break;
            }
        }
        if ( $distUrl === '' )
        {
            $this->say( 'FAIL no release ' . $spec['adopt_version'] . ' of ' . $spec['package'] . ' to compare extension/' . $dir . ' with, so its local edits are unknown; nothing was changed' );
            return false;
        }
        expAppStore::writeJson( $snap . '/adopt.json', array( 'dir' => $dir, 'version' => $spec['adopt_version'], 'time' => time() ) );
        if ( !@rename( $src, $snap . '/b' ) )
        {
            $this->say( 'FAIL could not move extension/' . $dir . ' into the snapshot' );
            return false;
        }
        $this->say( 'Moved extension/' . $dir . ' aside: ' . $snap . '/b (the backup a rollback puts back).' );
        $zip = $snap . '/dist.zip';
        if ( !$this->download( $distUrl, $zip ) || !$this->unzip( $zip, $snap . '/dist' ) )
        {
            $this->adoptRestore( $spec['id'] );
            $this->say( 'FAIL could not fetch the dist of ' . $spec['package'] . ' ' . $spec['adopt_version'] . ' (' . $distUrl . ')' );
            return false;
        }
        $top = glob( $snap . '/dist/*', GLOB_ONLYDIR ) ?: array();
        @rename( count( $top ) === 1 ? $top[0] : $snap . '/dist', $snap . '/a' );
        $diff = $this->exec( array( 'diff', '-ruN', '--exclude=.git', 'a', 'b' ), $snap );
        if ( $diff['exit'] > 1 )
        {
            $this->adoptRestore( $spec['id'] );
            $this->say( 'FAIL diff could not compare the folder with the release: ' . $diff['output'] );
            return false;
        }
        file_put_contents( $snap . '/adopt-full.patch', $diff['output'] );
        $split = self::splitPatch( $diff['output'], $snap . '/b' );
        if ( $split['missing'] )
        {
            // a file of the release that the folder lacks is never "deleted" on top of the new release
            $this->say( count( $split['missing'] ) . ' file(s) of release ' . $spec['adopt_version'] . ' are missing in extension/' . $dir
                . '; they are not removed from the new release: ' . implode( ', ', array_slice( $split['missing'], 0, 30 ) )
                . ( count( $split['missing'] ) > 30 ? ' ...' : '' ) );
        }
        file_put_contents( $snap . '/adopt.patch', $split['patch'] );
        $size = strlen( $split['patch'] ) + count( $split['binary'] );
        if ( $size === 0 )
        {
            $this->say( 'Local edits: none; extension/' . $dir . ' has no changes of its own against release ' . $spec['adopt_version'] . '.' );
            return array( 'dir' => $dir, 'patch' => $snap . '/adopt.patch', 'size' => 0, 'binary' => array() );
        }
        preg_match_all( '/^\+\+\+ b\/(\S+)/m', $split['patch'], $files );
        $this->say( 'Local edits against release ' . $spec['adopt_version'] . ': ' . ( count( $files[1] ) + count( $split['binary'] ) ) . ' file(s), patch ' . $snap . '/adopt.patch:' );
        $this->say( implode( "\n", array_slice( explode( "\n", rtrim( $split['patch'] ) ), 0, 120 ) ) );
        if ( $split['binary'] )
        {
            $this->say( 'Binary files changed or added here (copied over the new release): ' . implode( ', ', $split['binary'] ) );
        }
        if ( $spec['local_changes'] !== 'stash' )
        {
            $this->adoptRestore( $spec['id'] );
            $this->say( 'FAIL extension/' . $dir . ' has local edits; with local changes stashed they are applied on top of the new version' );
            return false;
        }
        return array( 'dir' => $dir, 'patch' => $snap . '/adopt.patch', 'size' => $size, 'binary' => $split['binary'] );
    }

    /** Regular files under $dir, counted (0: an empty folder, or one of empty folders only) */
    public static function countFiles( $dir )
    {
        $count = 0;
        $iterator = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $dir, FilesystemIterator::SKIP_DOTS ) );
        foreach ( $iterator as $file )
        {
            if ( !$file->isDir() )
            {
                $count++;
            }
        }
        return $count;
    }

    /**
     * Splits the output of diff -ruN a b into what is applied on top of the new release and what is not:
     *   patch    the files changed or added in b (the site's edits), as patch -p1 takes them
     *   missing  the files of the release that b lacks: never turned into deletions on the new release
     *   binary   the binary files changed or added in b (patch cannot carry them; they are copied over)
     */
    public static function splitPatch( $output, $bDir )
    {
        $result = array( 'patch' => '', 'missing' => array(), 'binary' => array() );
        $chunks = preg_split( '/^(?=diff -ruN )/m', (string)$output, -1, PREG_SPLIT_NO_EMPTY );
        foreach ( $chunks as $chunk )
        {
            if ( !preg_match( '#^diff -ruN (?:\S+ )*?a/(\S+) b/(\S+)\s*$#m', $chunk, $m ) )
            {
                continue;
            }
            $file = $m[2];
            if ( !file_exists( $bDir . '/' . $file ) )
            {
                $result['missing'][] = $file;
            }
            elseif ( preg_match( '/^Binary files /m', $chunk ) )
            {
                $result['binary'][] = $file;
            }
            else
            {
                $result['patch'] .= $chunk;
            }
        }
        return $result;
    }

    /**
     * Splits an adopt patch by the state of the target: a file whose content already equals the edited file ($bDir,
     * the folder as it was: release plus the site's edits) is applied already; the rest is the patch still to apply.
     *
     * @return array patch (string), applied (file names)
     */
    public static function pendingPatch( $patch, $targetDir, $bDir )
    {
        $result = array( 'patch' => '', 'applied' => array() );
        foreach ( preg_split( '/^(?=diff -ruN )/m', (string)$patch, -1, PREG_SPLIT_NO_EMPTY ) as $chunk )
        {
            if ( preg_match( '#^diff -ruN (?:\S+ )*?a/(\S+) b/(\S+)\s*$#m', $chunk, $m )
                 && is_file( $targetDir . '/' . $m[2] ) && is_file( $bDir . '/' . $m[2] )
                 && md5_file( $targetDir . '/' . $m[2] ) === md5_file( $bDir . '/' . $m[2] ) )
            {
                $result['applied'][] = $m[2];
                continue;
            }
            $result['patch'] .= $chunk;
        }
        return $result;
    }

    /** The site's local edits on top of the version Composer installed (patch -p1, never forcing) */
    protected function adoptApplyPatch( array $spec, array $adopt )
    {
        $target = expAppStore::root() . '/extension/' . $adopt['dir'];
        $b = dirname( $adopt['patch'] ) . '/b';
        if ( $adopt['patch'] !== '' && @filesize( $adopt['patch'] ) > 0 )
        {
            // a file that already is the edited one (the edit was there already: copied in by a tree sync, or the new
            // release carries it) counts as applied; only the rest goes to patch
            $rest = self::pendingPatch( (string)file_get_contents( $adopt['patch'] ), $target, $b );
            if ( $rest['applied'] )
            {
                $this->say( 'Already as edited here (counted as applied): ' . implode( ', ', $rest['applied'] ) );
            }
            file_put_contents( $adopt['patch'] . '.pending', $rest['patch'] );
            $adopt['patch_pending'] = $adopt['patch'] . '.pending';
        }
        if ( !empty( $adopt['patch_pending'] ) && filesize( $adopt['patch_pending'] ) > 0 )
        {
            $adopt['patch'] = $adopt['patch_pending'];
            $this->say( '$ patch -p1 --forward --batch -d extension/' . $adopt['dir'] . ' -i ' . $adopt['patch'] );
            $result = $this->exec( array( 'patch', '-p1', '--forward', '--batch', '--no-backup-if-mismatch', '-d', $target, '-i', $adopt['patch'] ), $target );
            $this->say( trim( $result['output'] ) );
            if ( $result['exit'] !== 0 )
            {
                $this->say( 'FAIL the local edits do not apply to ' . $spec['package'] . ' ' . $spec['version'] . '; the run is rolled back, the edits stay in ' . $adopt['patch'] );
                return false;
            }
        }
        foreach ( !empty( $adopt['binary'] ) ? $adopt['binary'] : array() as $file )
        {
            if ( is_file( $target . '/' . $file ) && md5_file( $target . '/' . $file ) === md5_file( $b . '/' . $file ) )
            {
                continue;
            }
            @mkdir( dirname( $target . '/' . $file ), 0775, true );
            if ( !@copy( $b . '/' . $file, $target . '/' . $file ) )
            {
                $this->say( 'FAIL could not copy the local binary file ' . $file . ' over the new release' );
                return false;
            }
            $this->say( 'Copied the local binary file ' . $file . '.' );
        }
        $this->say( 'Applied the local edits on top of ' . $spec['package'] . ' ' . $spec['version'] . '.' );
        return true;
    }

    /**
     * The adopted folder back in extension/<dir> (from <snapshot>/b); what Composer installed there is moved into the
     * snapshot first. Nothing is deleted.
     */
    protected function adoptRestore( $id )
    {
        $snap = eZUpdateSnapshot::directory() . '/' . $id;
        $info = expAppStore::readJson( $snap . '/adopt.json' );
        if ( !$info || !is_dir( $snap . '/b' ) )
        {
            return true;
        }
        $dst = expAppStore::root() . '/extension/' . $info['dir'];
        if ( file_exists( $dst ) )
        {
            @rename( $dst, $snap . '/composer-' . $info['dir'] . '-' . time() );
        }
        if ( !@rename( $snap . '/b', $dst ) )
        {
            $this->say( 'FAIL could not put extension/' . $info['dir'] . ' back from ' . $snap . '/b' );
            return false;
        }
        $this->say( 'Put the plain folder extension/' . $info['dir'] . ' back.' );
        return true;
    }

    protected function download( $url, $file )
    {
        if ( !preg_match( '#^https://#', $url ) || !function_exists( 'curl_init' ) )
        {
            return false;
        }
        $out = fopen( $file, 'w' );
        $curl = curl_init( $url );
        curl_setopt_array( $curl, array( CURLOPT_FILE => $out, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 5,
            CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_TIMEOUT => 120,
            CURLOPT_USERAGENT => 'Exponential-AppStore/1.0 (+https://github.com/se7enxweb/exp_app_store)' ) );
        $ok = curl_exec( $curl );
        $status = (int)curl_getinfo( $curl, CURLINFO_RESPONSE_CODE );
        fclose( $out );
        return $ok && $status >= 200 && $status < 300 && filesize( $file ) > 0;
    }

    protected function unzip( $zip, $dir )
    {
        if ( class_exists( 'ZipArchive' ) )
        {
            $archive = new ZipArchive();
            if ( $archive->open( $zip ) !== true )
            {
                return false;
            }
            $ok = $archive->extractTo( $dir );
            $archive->close();
            return $ok;
        }
        return $this->exec( array( 'unzip', '-q', $zip, '-d', $dir ), dirname( $zip ) )['exit'] === 0;
    }

    /** A program without a shell: exit, output (stdout and stderr) */
    protected function exec( array $command, $cwd )
    {
        $pipes = array();
        $process = proc_open( $command, array( 0 => array( 'pipe', 'r' ), 1 => array( 'pipe', 'w' ), 2 => array( 'pipe', 'w' ) ), $pipes, $cwd );
        if ( !is_resource( $process ) )
        {
            return array( 'exit' => -1, 'output' => $command[0] . ' could not start' );
        }
        fclose( $pipes[0] );
        $output = (string)stream_get_contents( $pipes[1] ) . (string)stream_get_contents( $pipes[2] );
        fclose( $pipes[1] );
        fclose( $pipes[2] );
        return array( 'exit' => proc_close( $process ), 'output' => $output );
    }

    /**
     * The local changes policy for the installed packages a run changes: a package installed as a git working copy
     * with local changes stops the run (refuse) or gets them stashed (stash). Packages the run does not change are not
     * looked at. Returns whether the run may go on.
     */
    protected function localChangesOf( array $packages, array $spec )
    {
        if ( !$packages )
        {
            $this->say( 'Local changes: the run changes no installed package.' );
            return true;
        }
        $installed = expAppStore::readJson( expAppStore::root() . '/vendor/composer/installed.json' );
        $list = isset( $installed['packages'] ) ? $installed['packages'] : ( is_array( $installed ) ? $installed : array() );
        foreach ( $list as $package )
        {
            if ( !isset( $package['name'], $package['install-path'] ) || !in_array( strtolower( $package['name'] ), $packages, true )
                 || !class_exists( 'GitManagerWorkingCopy' ) )
            {
                continue;
            }
            $path = realpath( expAppStore::root() . '/vendor/composer/' . $package['install-path'] );
            $copy = new GitManagerWorkingCopy( (string)$path, $this->out );
            if ( $path === false || !$copy->isWorkingCopy() )
            {
                continue;
            }
            $changes = $copy->localChanges();
            if ( !$changes )
            {
                continue;
            }
            if ( $spec['local_changes'] !== 'stash' )
            {
                $this->say( 'FAIL ' . $package['name'] . ' (' . $path . ') has ' . count( $changes ) . ' local change(s) this run would overwrite; commit or stash them, or run with local changes stashed:' );
                $this->say( implode( "\n", array_slice( $changes, 0, 20 ) ) );
                return false;
            }
            $stash = $copy->stash( 'App Store: before run ' . $spec['id'] );
            if ( $stash === false )
            {
                $this->say( 'FAIL ' . $copy->error );
                return false;
            }
            $this->say( 'Stashed the local changes of ' . $package['name'] . ' as ' . $stash );
        }
        $this->say( 'Local changes: none in the ' . count( $packages ) . ' installed package(s) this run changes.' );
        return true;
    }

    /**
     * After a failed Composer step: composer.json and composer.lock of the run's snapshot, and a guarded update of
     * the packages that differ (none when Composer changed nothing yet).
     */
    protected function putBack( $id )
    {
        $this->say( 'Putting snapshot ' . $id . ' back.' );
        $back = eZUpdateSnapshot::restoreTargeted( $id, function ( $chunk ) { $this->say( rtrim( $chunk, "\n" ) ); } );
        if ( $back['exit'] !== 0 )
        {
            $this->say( 'FAIL putting the snapshot back failed too' . ( $back['foreign'] ? ' (it would touch ' . implode( ', ', $back['foreign'] ) . ')' : '' )
                . '; composer.json and composer.lock are the snapshot\'s, vendor/ needs a look' );
            $this->adoptRestore( $id );
            return false;
        }
        // an adopted extension: its plain folder goes back where Composer had put the package
        return $this->adoptRestore( $id );
    }

    protected function viaGit( array $spec )
    {
        if ( !class_exists( 'GitManagerWorkingCopy' ) )
        {
            $this->say( 'FAIL installing with git needs git_manager 2.0.31 or later (GitManagerWorkingCopy)' );
            return false;
        }
        $path = expAppStore::root() . '/extension/' . $spec['extension'];
        $copy = new GitManagerWorkingCopy( $path, $this->out );
        if ( !file_exists( $path ) )
        {
            $head = $copy->cloneAt( $spec['repository'], $spec['version'], $spec['key_secret'], $spec['id'] );
        }
        elseif ( $copy->isWorkingCopy() )
        {
            $head = $copy->update( $spec['version'], $spec['id'], $spec['local_changes'], $spec['key_secret'] );
        }
        else
        {
            $this->say( 'FAIL extension/' . $spec['extension'] . ' exists and is not a git working copy (installed by Composer or by hand); update it with the Composer method' );
            return false;
        }
        if ( $head === false )
        {
            $this->say( 'FAIL ' . $copy->error );
            return false;
        }
        return true;
    }

    /**
     * Undoes run $of on this node, from its node record.
     */
    protected function rollback( $id, $of )
    {
        $record = expAppStore::readJson( self::recordFile( $of ) );
        if ( !$record )
        {
            $this->say( 'Nothing to roll back here: run ' . $of . ' left no record on this node (it did not get this far).' );
            return true;
        }
        if ( !empty( $record['rolled_back'] ) )
        {
            $this->say( 'Run ' . $of . ' was rolled back on this node already.' );
            return true;
        }
        $this->say( 'Rolling back run ' . $of . ' (' . $record['action'] . ' ' . $record['package'] . ' ' . $record['version'] . ', ' . $record['method'] . ') on ' . php_uname( 'n' ) );
        $ok = false;
        if ( $record['action'] === 'remove' )
        {
            $ok = $this->rollbackRemove( $record, $of );
        }
        elseif ( $record['method'] === 'git' )
        {
            if ( !class_exists( 'GitManagerWorkingCopy' ) )
            {
                $this->say( 'FAIL the rollback needs git_manager (GitManagerWorkingCopy)' );
                return false;
            }
            if ( GitManagerWorkingCopy::readRecord( $of ) === null )
            {
                $this->say( 'git_manager has no record of run ' . $of . ' here: nothing changed in git.' );
                $ok = true;
            }
            else
            {
                $result = GitManagerWorkingCopy::rollback( $of, $this->out );
                $ok = $result['ok'];
                if ( $ok && isset( $result['record']['kind'] ) && $result['record']['kind'] === 'clone' )
                {
                    expAppStoreLibrary::rememberGitPackage( basename( $result['record']['path'] ), null );
                }
                if ( !$ok )
                {
                    $this->say( 'FAIL ' . $result['error'] );
                }
            }
        }
        else
        {
            if ( !class_exists( 'eZUpdateSnapshot' ) || !eZUpdateSnapshot::fetch( $of ) )
            {
                $this->say( 'FAIL no ezupdate snapshot ' . $of . ' on this node' );
                return false;
            }
            // the snapshot's composer.json and composer.lock, and a guarded update of the packages that differ:
            // never composer install, which would touch every other package of a live site
            $ok = $this->putBack( $of );
        }
        if ( $ok && !empty( $record['activated'] ) && empty( $record['before'] ) )
        {
            $this->switchExtension( $record['activated'], false );
        }
        if ( $ok )
        {
            $ok = $this->autoloads();
        }
        if ( $ok )
        {
            $record['rolled_back'] = $id;
            expAppStore::writeJson( self::recordFile( $of ), $record );
            $now = $this->installed( $record['package'], isset( $record['before']['extension'] ) ? $record['before']['extension'] : '' );
            $this->say( 'Installed now: ' . ( $now ? $now['version'] : 'nothing' ) );
        }
        expAppStore::writeJson( self::recordFile( $id ), array( 'id' => $id, 'action' => 'rollback', 'of' => $of, 'ok' => $ok, 'time' => time(),
                                                                 'package' => $record['package'], 'method' => $record['method'] ) );
        $this->say( ( $ok ? 'PASS' : 'FAIL' ) . ' rollback of run ' . $of . ' on ' . php_uname( 'n' ) );
        return $ok;
    }

    /**
     * The library row of a package (or of extension/<name>), null when it is not installed.
     */
    protected function installed( $package, $extension = '' )
    {
        $library = new expAppStoreLibrary( null, $this->activeExtensions() );
        foreach ( $library->rows() as $name => $row )
        {
            if ( $name === $package || ( $extension !== '' && $row['extension'] === $extension ) )
            {
                return $row;
            }
        }
        return null;
    }

    protected function activeExtensions()
    {
        if ( class_exists( 'ezpActiveExtensions' ) )
        {
            return ezpActiveExtensions::current();
        }
        return class_exists( 'eZExtension' ) ? eZExtension::activeExtensions() : array();
    }

    /**
     * Switches an extension on (appended to ActiveExtensions) or off, in settings/override/site.ini.append.php,
     * with the kernel's ezpActiveExtensions (the file is checked after the write and put back when it differs).
     */
    protected function switchExtension( $extension, $on )
    {
        if ( !class_exists( 'ezpActiveExtensions' ) )
        {
            $this->say( 'This kernel cannot switch extensions on from here: switch ' . $extension . ' ' . ( $on ? 'on' : 'off' ) . ' in Setup > Extensions.' );
            return false;
        }
        $list = ezpActiveExtensions::current();
        $list = $on ? array_values( array_unique( array_merge( $list, array( $extension ) ) ) ) : array_values( array_diff( $list, array( $extension ) ) );
        $writer = new ezpActiveExtensions();
        if ( !$writer->write( $list ) )
        {
            $this->say( 'Could not switch ' . $extension . ' ' . ( $on ? 'on' : 'off' ) . ': ' . $writer->error );
            return false;
        }
        $this->say( 'Extension ' . $extension . ' switched ' . ( $on ? 'on' : 'off' ) . ' (settings/override/site.ini.append.php).' );
        return true;
    }

    /**
     * bin/php/ezpgenerateautoloads.php --extension, so the classes of the new code are found.
     */
    protected function autoloads()
    {
        $root = expAppStore::root();
        $php = expAppStoreNodes::phpBinary();
        $command = array( $php, 'bin/php/ezpgenerateautoloads.php', '--extension' );
        $pipes = array();
        $process = proc_open( $command, array( 0 => array( 'pipe', 'r' ), 1 => array( 'pipe', 'w' ), 2 => array( 'pipe', 'w' ) ), $pipes, $root );
        if ( !is_resource( $process ) )
        {
            $this->say( 'FAIL the autoload generator could not start' );
            return false;
        }
        fclose( $pipes[0] );
        $out = stream_get_contents( $pipes[1] ) . stream_get_contents( $pipes[2] );
        fclose( $pipes[1] );
        fclose( $pipes[2] );
        $exit = proc_close( $process );
        $this->say( '$ php bin/php/ezpgenerateautoloads.php --extension' );
        $this->say( trim( preg_replace( '/\x1b\[[0-9;]*m/', '', (string)$out ) ) );
        return $exit === 0 || $exit === -1;
    }
}
