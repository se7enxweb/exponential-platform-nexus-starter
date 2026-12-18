<?php
/**
 * File containing the expAppStoreNodes class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * The nodes an install runs on: the hosts of settings/cluster.ini ([ClusterSettings] HostList[] and the
 * [Host_<name>] blocks, read by the kernel's expClusterHosts, the same hosts exp:cluster:run and exp:cluster:deploy
 * use). A site without cluster.ini, or a kernel without expClusterHosts, has one node: this installation, run
 * locally.
 *
 * Each node gets the same steps (expClusterRemote): the App Store's node step (appstore.php apply), then the
 * kernel's deploy of that host (expClusterOperations::deploySteps(): exp:velocity deploy with the host's
 * DeployOptions[], --no-velocity on an fpm host), which regenerates the autoloads, clears the caches, reloads
 * PHP-FPM and restarts Velocity where the node runs it.
 */
class expAppStoreNodes
{
    /** @var callable|null replaces the transport in the tests (expClusterRemote::setRunner) */
    public static $runner = null;

    /**
     * @return array hash hosts (name => host), settings, errors, cluster (bool: from cluster.ini)
     */
    public static function load()
    {
        if ( class_exists( 'expClusterHosts' ) && expAppStore::setting( 'Install', 'AllNodes', 'enabled' ) === 'enabled' )
        {
            $cluster = expClusterHosts::fromINI();
            if ( $cluster->hosts() )
            {
                // a step for the user that runs it already needs no sudo (which that user may not be allowed)
                $me = self::currentUser();
                $hosts = $cluster->hosts();
                foreach ( $hosts as $name => $host )
                {
                    if ( $host['user'] === $me )
                    {
                        $hosts[$name]['user'] = '';
                    }
                    if ( $host['deploy_user'] === $me )
                    {
                        $hosts[$name]['deploy_user'] = '';
                    }
                }
                return array( 'hosts' => $hosts, 'settings' => $cluster->settings(), 'errors' => $cluster->errors(), 'cluster' => true );
            }
        }
        $php = self::phpBinary();
        $host = array(
            'name' => 'local', 'ssh' => 'local', 'port' => 0, 'root' => expAppStore::root(), 'php' => $php,
            'user' => '', 'deploy_user' => '', 'engine' => self::localEngine(), 'deploy_options' => array(),
            'allow_root_user' => true,
        );
        return array( 'hosts' => array( 'local' => $host ),
                      'settings' => array( 'connect_timeout' => 20, 'timeout' => 3600, 'mode' => 'sequential', 'ssh_options' => array() ),
                      'errors' => array(), 'cluster' => false );
    }

    /** The system user this PHP process runs as */
    public static function currentUser()
    {
        if ( function_exists( 'posix_getpwuid' ) && function_exists( 'posix_geteuid' ) )
        {
            $info = posix_getpwuid( posix_geteuid() );
            if ( $info )
            {
                return (string)$info['name'];
            }
        }
        return (string)get_current_user();
    }

    /**
     * Why this process would need sudo for a run, '' when it does not: a node whose steps run as another user than
     * this process (cluster.ini User=). The site user gets no sudo; each node should run as the user that may write
     * its files, and the site user reaches the other nodes with its own ssh key.
     */
    public static function privilegeNeed( array $nodes )
    {
        if ( self::currentUser() === 'root' )
        {
            return '';
        }
        foreach ( $nodes['hosts'] as $name => $host )
        {
            if ( $host['user'] !== '' )
            {
                return 'the node ' . $name . ' runs its steps as ' . $host['user'] . ', not as ' . self::currentUser();
            }
        }
        return '';
    }

    /** The names of the nodes reached over ssh */
    public static function remoteNodes( array $nodes )
    {
        $names = array();
        foreach ( $nodes['hosts'] as $name => $host )
        {
            if ( $host['ssh'] !== 'local' )
            {
                $names[] = $name;
            }
        }
        return $names;
    }

    /** The PHP binary for a local node: ezupdate's choice when it is installed, else the one running */
    public static function phpBinary()
    {
        if ( class_exists( 'eZUpdateManager' ) )
        {
            $php = eZUpdateManager::getInstance()->phpBinary();
            if ( $php )
            {
                return $php;
            }
        }
        return PHP_SAPI === 'cli' && PHP_BINARY !== '' ? PHP_BINARY : PHP_BINDIR . '/php';
    }

    /** velocity when this installation runs Velocity ([Install] LocalEngine, else velocity.ini says so), else fpm */
    protected static function localEngine()
    {
        $engine = (string)expAppStore::setting( 'Install', 'LocalEngine', '' );
        return in_array( $engine, array( 'fpm', 'velocity' ), true ) ? $engine : 'fpm';
    }

    /**
     * The steps of one node for a run: the App Store step, then the deploy (when [Install] Deploy is enabled and the
     * kernel has expClusterOperations).
     *
     * @param array $host
     * @param array $spec the run's specification (expAppStoreRun::spec())
     */
    public static function steps( array $host, array $spec )
    {
        $encoded = rtrim( strtr( base64_encode( json_encode( $spec ) ), '+/', '-_' ), '=' );
        $steps = array( array(
            'label' => self::label( $spec ),
            'shell' => '"$1" extension/exp_app_store/bin/php/appstore.php apply ' . $encoded . ' $2',
        ) );
        if ( expAppStore::setting( 'Install', 'Deploy', 'enabled' ) === 'enabled' && class_exists( 'expClusterOperations' ) )
        {
            $steps = array_merge( $steps, expClusterOperations::deploySteps( $host, self::deployOptions( $spec ) ) );
        }
        if ( self::currentUser() !== 'root' )
        {
            $steps[] = self::reloadStep();
        }
        return $steps;
    }

    /**
     * A path setting of [Install] relative to the root ('' when the setting is empty: switched off), or the default
     * when it is not a plain relative path.
     */
    public static function relativeSetting( $key, $default )
    {
        $value = trim( (string)expAppStore::setting( 'Install', $key, $default ) );
        if ( $value === '' )
        {
            return '';
        }
        if ( strpos( $value, '..' ) !== false || $value[0] === '/' || !preg_match( '#^[A-Za-z0-9_./-]+$#', $value ) )
        {
            return $default;
        }
        return $value;
    }

    /**
     * The step that holds (or releases) a tree sync on a node for the length of a run ([Install] SyncHold, relative to
     * the root): while the file holds a run's id, a sync that pulls this node's tree from another (a dev tree mirror)
     * waits, so it neither undoes the run nor copies another node's half-done state in. Released by emptying the file,
     * only when it still holds this run. Null when switched off.
     */
    public static function holdStep( $id, $on )
    {
        $hold = self::relativeSetting( 'SyncHold', 'var/appstore/sync.hold' );
        if ( $hold === '' || !expAppStoreRun::isId( $id ) )
        {
            return null;
        }
        if ( $on )
        {
            return array( 'label' => 'hold the tree sync (' . $hold . ')',
                          'shell' => 'mkdir -p ' . dirname( $hold ) . ' && echo "' . $id . ' $(date +%s)" > ' . $hold . ' && echo "Tree sync held for run ' . $id . ' (' . $hold . ')."' );
        }
        return array( 'label' => 'release the tree sync (' . $hold . ')',
                      'shell' => 'if [ -f ' . $hold . ' ] && grep -q "^' . $id . ' " ' . $hold . '; then : > ' . $hold . ' && echo "Tree sync released."; else echo "Tree sync not held by this run."; fi' );
    }

    /**
     * The step that asks the node's administrator-installed reload service to reload PHP-FPM or restart Velocity, which
     * the site user may not do itself: it touches the trigger file ([Install] ReloadTrigger, relative to the root) when
     * the file exists, and says so; without the file it says that the reload is left to an administrator.
     */
    public static function reloadStep()
    {
        $trigger = trim( (string)expAppStore::setting( 'Install', 'ReloadTrigger', 'var/appstore/reload.trigger' ) );
        if ( $trigger === '' || strpos( $trigger, '..' ) !== false || $trigger[0] === '/' || !preg_match( '#^[A-Za-z0-9_./-]+$#', $trigger ) )
        {
            $trigger = 'var/appstore/reload.trigger';
        }
        return array(
            'label' => 'reload PHP-FPM / Velocity (' . $trigger . ')',
            'shell' => 'if [ -e ' . $trigger . ' ]; then touch ' . $trigger . ' && echo "Reload requested: the reload service of this node reloads PHP-FPM or restarts Velocity."; '
                     . 'else echo "No reload trigger (' . $trigger . '): an administrator reloads PHP-FPM or restarts Velocity on this node."; fi',
        );
    }

    /** Options of exp:velocity deploy for a run: --kernel when the kernel package itself changes */
    protected static function deployOptions( array $spec )
    {
        $options = array();
        if ( self::currentUser() !== 'root' )
        {
            // the site user may not reload PHP-FPM or restart Velocity: files changed in place reach PHP-FPM through
            // OPcache's timestamp check; Velocity's workers keep their classes until an administrator restarts them
            $options[] = '--no-fpm';
            $options[] = '--no-velocity';
        }
        foreach ( (array)expAppStore::setting( 'Install', 'DeployOptions', array() ) as $option )
        {
            if ( preg_match( '/^--[a-z][a-z0-9-]*$/', (string)$option ) )
            {
                $options[] = (string)$option;
            }
        }
        return $options;
    }

    public static function label( array $spec )
    {
        switch ( $spec['action'] )
        {
            case 'rollback':
                return 'roll back run ' . $spec['of'];
            case 'remove':
                return 'remove ' . $spec['package'] . ( $spec['version'] !== '' ? ' ' . $spec['version'] : '' ) . ' (' . $spec['method'] . ')';
            case 'update':
                return 'update ' . $spec['package'] . ' to ' . $spec['version'] . ' (' . $spec['method'] . ')';
            default:
                return 'install ' . $spec['package'] . ' ' . $spec['version'] . ' (' . $spec['method'] . ')';
        }
    }

    /**
     * Runs the steps on one node.
     *
     * @return array the host's result (expClusterRemote::run(): ok, exit, ms, steps)
     */
    public static function runOn( array $nodes, $name, array $steps )
    {
        if ( !class_exists( 'expClusterRemote' ) )
        {
            return self::runLocally( $nodes['hosts'][$name], $steps );
        }
        $remote = new expClusterRemote( $nodes['settings'] );
        if ( self::$runner !== null )
        {
            expClusterRemote::setRunner( self::$runner );
        }
        try
        {
            $results = $remote->run( array( $name => $nodes['hosts'][$name] ), array( $name => $steps ) );
        }
        finally
        {
            if ( self::$runner !== null )
            {
                expClusterRemote::setRunner( null );
            }
        }
        return $results[$name];
    }

    /**
     * A kernel without expClusterRemote: the steps with sh -c here, as the user running this.
     */
    protected static function runLocally( array $host, array $steps )
    {
        $started = microtime( true );
        $result = array( 'host' => $host['name'], 'ok' => true, 'exit' => 0, 'ms' => 0, 'steps' => array() );
        foreach ( $steps as $step )
        {
            $t = microtime( true );
            $command = array( 'sh', '-c', 'cd "$0" && ' . ( isset( $step['shell'] ) ? $step['shell'] : 'exec "$1" bin/php/console "$@"' ), $host['root'], $host['php'], '--allow-root-user' );
            $pipes = array();
            $process = proc_open( $command, array( 0 => array( 'pipe', 'r' ), 1 => array( 'pipe', 'w' ), 2 => array( 'pipe', 'w' ) ), $pipes, $host['root'] );
            if ( !is_resource( $process ) )
            {
                $result['steps'][] = array( 'label' => $step['label'], 'exit' => -1, 'stdout' => '', 'stderr' => 'could not start', 'ms' => 0 );
                $result['ok'] = false;
                $result['exit'] = -1;
                break;
            }
            fclose( $pipes[0] );
            $stdout = stream_get_contents( $pipes[1] );
            $stderr = stream_get_contents( $pipes[2] );
            fclose( $pipes[1] );
            fclose( $pipes[2] );
            $exit = proc_close( $process );
            $result['steps'][] = array( 'label' => $step['label'], 'exit' => $exit, 'stdout' => (string)$stdout, 'stderr' => (string)$stderr,
                                        'ms' => (int)round( ( microtime( true ) - $t ) * 1000 ) );
            if ( $exit !== 0 )
            {
                $result['ok'] = false;
                $result['exit'] = $exit;
                break;
            }
        }
        $result['ms'] = (int)round( ( microtime( true ) - $started ) * 1000 );
        return $result;
    }
}
