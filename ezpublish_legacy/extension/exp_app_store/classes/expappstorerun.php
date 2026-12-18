<?php
/**
 * File containing the expAppStoreRun class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * One install, update or rollback of one app, on every node of the site: what to do, who asked, the state, the
 * result of each node and the log. Stored as <var>/appstore/runs/<id>.json with <id>.log beside it; the History
 * pages and the progress of a run read them.
 *
 * The specification:
 *   action         install, update, remove or rollback
 *   package        vendor/name
 *   version        the exact release (install, update)
 *   method         composer or git
 *   extension      the directory under extension/ (git)
 *   repository     the repository address (git)
 *   key_secret     the name of a secret with an SSH key or token for a private repository (git), never its value
 *   local_changes  refuse or stash
 *   of             the run a rollback undoes
 *
 * execute() runs the node step on each node in the order of cluster.ini, then the deploy of that node. When a node
 * fails, the node step there has already put that node back (a composer snapshot, a git checkout); the nodes done
 * before are rolled back by the same run, so the site never stays half updated.
 */
class expAppStoreRun
{
    const ID_PATTERN = '/^[0-9]{8}-[0-9]{6}-[a-f0-9]{8}$/';

    const ACTIONS = array( 'install', 'update', 'remove', 'rollback' );

    /** @var array */
    public $data;

    protected function __construct( array $data )
    {
        $this->data = $data;
    }

    public static function directory()
    {
        return expAppStore::runDir() . '/runs';
    }

    public static function isId( $id )
    {
        return is_string( $id ) && preg_match( self::ID_PATTERN, $id ) === 1;
    }

    public static function newId()
    {
        return date( 'Ymd-His' ) . '-' . bin2hex( random_bytes( 4 ) );
    }

    /**
     * Checks a specification and fills in its defaults.
     *
     * @return array|string the specification, or why it cannot run
     */
    public static function validate( array $spec )
    {
        $spec += array( 'action' => '', 'package' => '', 'version' => '', 'method' => '', 'extension' => '', 'repository' => '',
                        'key_secret' => '', 'local_changes' => '', 'of' => '', 'adopt' => '', 'adopt_version' => '',
                        'license_secret' => '', 'registry' => '' );
        if ( !in_array( $spec['action'], self::ACTIONS, true ) )
        {
            return 'Unknown action: ' . $spec['action'];
        }
        if ( $spec['action'] === 'rollback' )
        {
            $of = self::fetch( $spec['of'] );
            if ( !$of )
            {
                return 'No run ' . $spec['of'] . ' to roll back';
            }
            if ( $of->data['action'] === 'rollback' )
            {
                return 'A rollback is not rolled back; install the version you want instead';
            }
            foreach ( array( 'package', 'method', 'extension', 'repository', 'key_secret', 'adopt', 'adopt_version', 'license_secret', 'registry' ) as $key )
            {
                $spec[$key] = isset( $of->data['spec'][$key] ) ? $of->data['spec'][$key] : '';
            }
            $spec['version'] = $of->data['spec']['version'];
            return $spec;
        }
        if ( $spec['action'] === 'remove' )
        {
            // a package (vendor/name) or a plain extension (extension:<dir>); the version is only what was installed
            $plain = preg_match( '/^extension:([A-Za-z0-9_][A-Za-z0-9_.-]{0,63})$/', $spec['package'], $m ) === 1;
            if ( !$plain && !expAppStore::isPackageName( $spec['package'] ) )
            {
                return 'Not a package or extension name: ' . $spec['package'];
            }
            if ( !in_array( $spec['method'], array( 'composer', 'git', 'files' ), true ) )
            {
                return 'Not a way an app is installed: ' . $spec['method'];
            }
            if ( $plain && $spec['extension'] === '' )
            {
                $spec['extension'] = $m[1];
            }
            if ( $spec['extension'] !== '' && !preg_match( '/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}$/', $spec['extension'] ) )
            {
                return 'Not an extension directory name: ' . $spec['extension'];
            }
            if ( $spec['method'] !== 'composer' && $spec['extension'] === '' )
            {
                return 'Removing a ' . $spec['method'] . ' install needs its extension directory';
            }
            if ( !preg_match( '/^[A-Za-z0-9_.+-]{0,64}$/', (string)$spec['version'] ) )
            {
                $spec['version'] = '';
            }
            return $spec;
        }
        if ( !expAppStore::isPackageName( $spec['package'] ) )
        {
            return 'Not a package name: ' . $spec['package'];
        }
        if ( !expAppStore::isVersion( $spec['version'] ) )
        {
            return 'Not a release version: ' . $spec['version'];
        }
        $methods = (array)expAppStore::setting( 'Install', 'Methods', array( 'composer', 'git' ) );
        if ( $spec['method'] === '' )
        {
            $spec['method'] = (string)expAppStore::setting( 'Install', 'DefaultMethod', 'composer' );
        }
        if ( !in_array( $spec['method'], $methods, true ) )
        {
            return 'Not an install method of this site: ' . $spec['method'];
        }
        if ( $spec['local_changes'] === '' )
        {
            $spec['local_changes'] = (string)expAppStore::setting( 'Install', 'LocalChanges', 'refuse' );
        }
        if ( !in_array( $spec['local_changes'], array( 'refuse', 'stash' ), true ) )
        {
            return 'Local changes: refuse or stash';
        }
        // adopt: an extension installed as plain files (extension/<adopt>, version adopt_version) that this run brings
        // under Composer
        if ( $spec['adopt'] !== '' )
        {
            if ( $spec['method'] !== 'composer' || !preg_match( '/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}$/', $spec['adopt'] )
                 || ( $spec['adopt_version'] !== '' && !expAppStore::isVersion( $spec['adopt_version'] ) ) )
            {
                return 'Adopting into Composer: an extension directory name and its installed version, with the Composer method';
            }
        }
        if ( $spec['method'] === 'git' )
        {
            if ( $spec['extension'] === '' )
            {
                $spec['extension'] = substr( $spec['package'], strpos( $spec['package'], '/' ) + 1 );
            }
            if ( !preg_match( '/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}$/', $spec['extension'] ) )
            {
                return 'Not an extension directory name: ' . $spec['extension'];
            }
            if ( !preg_match( '#^(https://|ssh://|[A-Za-z0-9._-]+@)[^\s]+$#', $spec['repository'] ) )
            {
                return 'Installing with git needs the repository address (https or ssh)';
            }
            if ( $spec['key_secret'] === '' )
            {
                $spec['key_secret'] = self::keySecretFor( $spec['repository'] );
            }
            if ( $spec['key_secret'] !== '' && !preg_match( '/^[A-Za-z0-9_.:-]{1,128}$/', $spec['key_secret'] ) )
            {
                return 'Not a secret name: ' . $spec['key_secret'];
            }
        }
        if ( $spec['method'] === 'composer' && in_array( $spec['action'], array( 'install', 'update' ), true ) )
        {
            // a licensed app (bought from a store, its key in the secret store): Composer gets the key for this run
            if ( $spec['license_secret'] === '' && class_exists( 'expAppStoreMarket' ) && ( $license = expAppStoreMarket::license( $spec['package'] ) ) )
            {
                $spec['license_secret'] = $license['secret'];
                $spec['registry'] = $license['registry'];
            }
            if ( $spec['license_secret'] !== '' && ( !preg_match( '/^[A-Za-z0-9_.:-]{1,128}$/', $spec['license_secret'] )
                 || !preg_match( '/^[a-z0-9.-]+(:\d+)?$/', $spec['registry'] ) ) )
            {
                return 'A licensed install needs a secret name and the registry host';
            }
        }
        return $spec;
    }

    /** The secret of [Install] KeySecret[<host>] for a repository's host, '' when none */
    public static function keySecretFor( $repository )
    {
        $host = '';
        if ( preg_match( '#^(?:https://|ssh://(?:[^@/]+@)?|[A-Za-z0-9._-]+@)([A-Za-z0-9.-]+)#', (string)$repository, $m ) )
        {
            $host = strtolower( $m[1] );
        }
        $secrets = (array)expAppStore::setting( 'Install', 'KeySecret', array() );
        return $host !== '' && isset( $secrets[$host] ) ? (string)$secrets[$host] : '';
    }

    /**
     * Writes a new run, queued.
     *
     * @return expAppStoreRun|string the run, or why it cannot run
     */
    public static function create( array $spec, $userLogin = '' )
    {
        $spec = self::validate( $spec );
        if ( !is_array( $spec ) )
        {
            return $spec;
        }
        $nodes = expAppStoreNodes::load();
        if ( $nodes['errors'] )
        {
            return "settings/cluster.ini has errors:\n" . implode( "\n", $nodes['errors'] );
        }
        $id = self::newId();
        $spec['id'] = $id;
        $run = new self( array(
            'id'       => $id,
            'action'   => $spec['action'],
            'package'  => $spec['package'],
            'version'  => $spec['version'],
            'method'   => $spec['method'],
            'spec'     => $spec,
            'label'    => expAppStoreNodes::label( $spec ),
            'nodes'    => array_keys( $nodes['hosts'] ),
            'cluster'  => $nodes['cluster'],
            'status'   => 'queued',
            'runner'   => '',
            'queue_job' => '',
            'user'     => $userLogin !== '' ? $userLogin : self::currentLogin(),
            'created'  => time(),
            'started'  => null,
            'finished' => null,
            'results'  => array(),
            'progress' => array( 'done' => 0, 'total' => count( $nodes['hosts'] ), 'message' => 'Queued' ),
            'rolled_back_by' => '',
        ) );
        $run->store();
        $run->write( '' );
        self::prune();
        return $run;
    }

    /**
     * Where runs live: the database (the kernel's key/value table ezsite_data, rows appstore.run.<id> and
     * appstore.log.<id>), which every node and the queue's worker share, so a run started on one node and run by a
     * worker on another is the same run. The unit tests (no kernel) use <var>/appstore/runs instead. Runs from before
     * this version, kept as files on the node that started them, are still read there.
     */
    protected static function inDatabase()
    {
        return expAppStore::$settings === null && class_exists( 'eZSiteData' ) && class_exists( 'eZDB' );
    }

    protected static function row( $name )
    {
        $row = eZSiteData::fetchByName( $name );
        return $row instanceof eZSiteData ? $row : null;
    }

    protected static function save( $name, $value )
    {
        $row = self::row( $name );
        if ( $row )
        {
            $row->setAttribute( 'value', $value );
        }
        else
        {
            $row = eZSiteData::create( $name, $value );
        }
        $row->store();
    }

    public static function fetch( $id )
    {
        if ( !self::isId( $id ) )
        {
            return null;
        }
        if ( self::inDatabase() )
        {
            $row = self::row( 'appstore.run.' . $id );
            $data = $row ? json_decode( (string)$row->attribute( 'value' ), true ) : null;
            if ( is_array( $data ) )
            {
                $run = new self( $data );
                $run->syncQueueState();
                return $run;
            }
        }
        $data = expAppStore::readJson( self::directory() . '/' . $id . '.json' );
        if ( !$data )
        {
            return null;
        }
        // a run from before the database: a dead job makes it failed, and the database keeps it from then on
        $run = new self( $data );
        $run->syncQueueState();
        return $run;
    }

    /**
     * The runs, newest first; $package: only those of one package.
     *
     * @return array list of run data
     */
    public static function fetchList( $limit = 50, $package = '' )
    {
        $all = array();
        if ( self::inDatabase() )
        {
            foreach ( eZSiteData::fetchList( 'appstore.run.*', 0, 100000 ) as $row )
            {
                $data = json_decode( (string)$row->attribute( 'value' ), true );
                if ( is_array( $data ) && isset( $data['id'] ) )
                {
                    $all[$data['id']] = $data;
                }
            }
        }
        foreach ( glob( self::directory() . '/*.json' ) ?: array() as $file )
        {
            $data = expAppStore::readJson( $file );
            if ( $data && isset( $data['id'] ) && !isset( $all[$data['id']] ) )
            {
                $all[$data['id']] = $data;
            }
        }
        krsort( $all );
        $runs = array();
        foreach ( $all as $data )
        {
            if ( $package === '' || $data['package'] === $package )
            {
                $runs[] = $data;
                if ( count( $runs ) >= $limit )
                {
                    break;
                }
            }
        }
        return $runs;
    }

    public static function logFile( $id )
    {
        return self::directory() . '/' . $id . '.log';
    }

    public function log()
    {
        if ( self::inDatabase() )
        {
            $row = self::row( 'appstore.log.' . $this->data['id'] );
            if ( $row )
            {
                return (string)$row->attribute( 'value' );
            }
        }
        return is_file( self::logFile( $this->data['id'] ) ) ? (string)file_get_contents( self::logFile( $this->data['id'] ) ) : '';
    }

    public function store()
    {
        if ( self::inDatabase() )
        {
            self::save( 'appstore.run.' . $this->data['id'], json_encode( $this->data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) );
            return true;
        }
        return expAppStore::writeJson( self::directory() . '/' . $this->data['id'] . '.json', $this->data );
    }

    public function write( $text )
    {
        if ( self::inDatabase() )
        {
            self::save( 'appstore.log.' . $this->data['id'], $this->log() . $text );
            return;
        }
        $dir = self::directory();
        if ( !is_dir( $dir ) )
        {
            @mkdir( $dir, 0775, true );
        }
        file_put_contents( self::logFile( $this->data['id'] ), $text, FILE_APPEND );
    }

    /**
     * A queued run whose expqueue job ended without running it (the job is dead or cancelled) becomes failed, with
     * the queue's reason in its log: a page never shows "waiting" for a job that will not come.
     */
    public function syncQueueState()
    {
        if ( !in_array( $this->data['status'], array( 'queued', 'running' ), true ) || empty( $this->data['queue_job'] ) || !class_exists( 'expQueue' ) )
        {
            return;
        }
        try
        {
            $job = expQueue::fetch( $this->data['queue_job'] );
        }
        catch ( Exception $e )
        {
            return;
        }
        if ( !$job )
        {
            return;
        }
        $state = (string)$job->attribute( 'state' );
        if ( !in_array( $state, array( 'dead', 'cancelled' ), true ) )
        {
            return;
        }
        $reason = '';
        foreach ( array( 'last_error', 'error', 'error_message' ) as $attribute )
        {
            if ( $job->hasAttribute( $attribute ) && (string)$job->attribute( $attribute ) !== '' )
            {
                $reason = (string)$job->attribute( $attribute );
                break;
            }
        }
        $this->data['status'] = 'failed';
        $this->data['finished'] = time();
        $this->data['progress']['message'] = 'The job queue gave up: ' . ( $reason !== '' ? $reason : $state );
        $this->write( "\nFAIL the job queue marked the job " . $this->data['queue_job'] . ' ' . $state . ( $reason !== '' ? ': ' . $reason : '' ) . "\n" );
        $this->store();
    }

    /**
     * Runs it: on each node the App Store step and the deploy, one node after the other; when a node fails, the
     * nodes done before are rolled back. $progress( done, total, message ) is told after each node.
     *
     * @return bool success
     */
    public function execute( $progress = null )
    {
        if ( $this->data['status'] !== 'queued' )
        {
            return $this->data['status'] === 'finished';
        }
        if ( !is_dir( self::directory() ) )
        {
            @mkdir( self::directory(), 0775, true );
        }
        $lock = fopen( self::directory() . '/.lock', 'c' );
        if ( !$lock || !flock( $lock, LOCK_EX | LOCK_NB ) )
        {
            $this->write( "Another App Store run is in progress; this one waits in the queue.\n" );
            return false;
        }
        $this->data['status'] = 'running';
        $this->data['started'] = time();
        $this->data['pid'] = getmypid();
        $this->store();

        $nodes = expAppStoreNodes::load();
        $names = array_values( array_intersect( $this->data['nodes'], array_keys( $nodes['hosts'] ) ) );
        $spec = $this->data['spec'];
        $this->write( '== ' . $this->data['label'] . ' on ' . count( $names ) . ' node(s): ' . implode( ', ', $names ) . ' ==' . "\n" );
        $done = array();
        $ok = true;
        // a tree sync between the nodes (a dev tree mirror) waits until the run is over on every node
        $this->holdSync( $nodes, $names, true );
        try
        {
            foreach ( $names as $i => $name )
            {
                $this->setProgress( $i, count( $names ), 'Node ' . $name . ': ' . $this->data['label'], $progress );
                $this->write( "\n-- node " . $name . " --\n" );
                $result = expAppStoreNodes::runOn( $nodes, $name, expAppStoreNodes::steps( $nodes['hosts'][$name], $spec ) );
                $this->writeResult( $name, $result );
                $this->data['results'][$name] = self::shortResult( $result );
                $this->store();
                if ( !$result['ok'] )
                {
                    $ok = false;
                    break;
                }
                $done[] = $name;
            }

            if ( !$ok && $done && $spec['action'] !== 'rollback' )
            {
                $this->write( "\n== A node failed: rolling back the node(s) done before: " . implode( ', ', $done ) . " ==\n" );
                $back = $spec;
                $back['action'] = 'rollback';
                $back['of'] = $this->data['id'];
                foreach ( array_reverse( $done ) as $name )
                {
                    $this->write( "\n-- node " . $name . " (rollback) --\n" );
                    $result = expAppStoreNodes::runOn( $nodes, $name, expAppStoreNodes::steps( $nodes['hosts'][$name], $back ) );
                    $this->writeResult( $name, $result );
                    $this->data['results'][$name]['rolled_back'] = $result['ok'];
                }
            }
        }
        finally
        {
            $this->holdSync( $nodes, $names, false );
        }

        $this->data['status'] = $ok ? 'finished' : 'failed';
        $this->data['finished'] = time();
        $this->setProgress( count( $names ), count( $names ), $ok ? 'Finished' : 'Failed', $progress );
        if ( $ok && $spec['action'] === 'rollback' )
        {
            $of = self::fetch( $spec['of'] );
            if ( $of )
            {
                $of->data['rolled_back_by'] = $this->data['id'];
                $of->store();
            }
        }
        $this->write( "\n" . ( $ok ? 'PASS' : 'FAIL' ) . ' ' . $this->data['label'] . ' (' . ( $this->data['finished'] - $this->data['started'] ) . " s)\n" );
        $this->store();
        flock( $lock, LOCK_UN );
        fclose( $lock );
        return $ok;
    }

    /**
     * Holds (or releases) the tree sync on every node of the run ([Install] SyncHold). A node where this fails is
     * named in the log; the run goes on (its own step on that node reports the real trouble).
     */
    protected function holdSync( array $nodes, array $names, $on )
    {
        $step = expAppStoreNodes::holdStep( $this->data['id'], $on );
        if ( !$step )
        {
            return;
        }
        $said = array();
        foreach ( $names as $name )
        {
            $result = expAppStoreNodes::runOn( $nodes, $name, array( $step ) );
            $said[] = $name . ( $result['ok'] ? '' : ' (failed: exit ' . $result['exit'] . ')' );
        }
        $this->write( ( $on ? 'Tree sync held on: ' : "\nTree sync released on: " ) . implode( ', ', $said ) . "\n" );
    }

    protected function setProgress( $done, $total, $message, $progress )
    {
        $this->data['progress'] = array( 'done' => $done, 'total' => $total, 'message' => $message );
        $this->store();
        if ( $progress )
        {
            call_user_func( $progress, $done, $total, $message );
        }
    }

    protected function writeResult( $name, array $result )
    {
        foreach ( $result['steps'] as $step )
        {
            $this->write( '$ ' . $step['label'] . "\n" );
            $out = trim( $step['stdout'] . ( trim( $step['stderr'] ) !== '' ? "\n" . $step['stderr'] : '' ) );
            if ( $out !== '' )
            {
                $this->write( $out . "\n" );
            }
            $this->write( ( $step['exit'] === 0 ? 'PASS' : 'FAIL (exit ' . $step['exit'] . ')' ) . ' ' . $step['label'] . ' on ' . $name
                . sprintf( ', %.1f s', $step['ms'] / 1000 ) . "\n" );
        }
        if ( !$result['steps'] )
        {
            $this->write( 'FAIL ' . $name . ': nothing ran (exit ' . $result['exit'] . ")\n" );
        }
    }

    protected static function shortResult( array $result )
    {
        $steps = array();
        foreach ( $result['steps'] as $step )
        {
            $steps[] = array( 'label' => $step['label'], 'exit' => $step['exit'], 'ms' => $step['ms'] );
        }
        return array( 'ok' => $result['ok'], 'exit' => $result['exit'], 'ms' => $result['ms'], 'steps' => $steps );
    }

    /**
     * How a run is started ([Install] Runner):
     *   expqueue  a job of the queue (appstore.run): its worker (or its cron part) runs it as the site user, which
     *             reaches the other nodes with its own ssh key (settings/cluster.ini Ssh=, its ~/.ssh/config)
     *   sync      within the request, or on the command line
     *   auto      on the command line: sync; from the admin: sync when every node is this machine and needs no other
     *             user, else expqueue when it is active, else none (the run is refused with the reason)
     *
     * A run never uses sudo for the user it runs as already, and never tries sudo from a web request.
     *
     * @return string expqueue, sync or blocked
     */
    public static function runner( array $nodes = null )
    {
        $setting = (string)expAppStore::setting( 'Install', 'Runner', 'auto' );
        $queue = class_exists( 'expQueue' ) && in_array( 'expqueue', eZExtension::activeExtensions(), true );
        if ( $setting === 'sync' || ( $setting === 'auto' && PHP_SAPI === 'cli' ) )
        {
            return 'sync';
        }
        if ( $setting === 'expqueue' )
        {
            return $queue ? 'expqueue' : 'blocked';
        }
        $nodes = $nodes !== null ? $nodes : expAppStoreNodes::load();
        if ( expAppStoreNodes::privilegeNeed( $nodes ) === '' && !expAppStoreNodes::remoteNodes( $nodes ) )
        {
            return 'sync';
        }
        return $queue ? 'expqueue' : 'blocked';
    }

    /** Why runs are blocked here, for the pages ('' when they are not) */
    public static function blockedReason()
    {
        // [Install] Enabled=disabled: a site whose nodes an install cannot reach yet (no settings/cluster.ini, a tree
        // copied to each node) browses the store but installs nothing; the note says why and what to do instead
        if ( expAppStore::setting( 'Install', 'Enabled', 'enabled' ) === 'disabled' )
        {
            $note = trim( (string) expAppStore::setting( 'Install', 'DisabledNote', '' ) );
            return $note !== '' ? $note : 'Installing from the administration is switched off on this site ([Install] Enabled=disabled).';
        }
        $nodes = expAppStoreNodes::load();
        $runner = self::runner( $nodes );
        $need = expAppStoreNodes::privilegeNeed( $nodes );
        if ( $runner === 'blocked' )
        {
            return 'Runs of this site go to its other nodes, which a web request does not reach, and the job queue (expqueue) is not active. '
                . 'Activate expqueue (its worker runs installs as the site user), or install from the command line: '
                . 'php extension/exp_app_store/bin/php/appstore.php install <vendor/name>.';
        }
        if ( $need !== '' )
        {
            return 'A run would need sudo here: ' . $need . '. The site user does not get sudo; set that node\'s User= to the site user '
                . '(settings/cluster.ini), so each node runs its steps as the user that may write its files.';
        }
        return '';
    }

    /**
     * Starts the run: a job of expqueue, or here (the request waits for it).
     */
    public function start()
    {
        $runner = self::runner();
        $this->data['runner'] = $runner;
        $reason = self::blockedReason();
        if ( $runner === 'blocked' || $reason !== '' )
        {
            $this->data['status'] = 'failed';
            $this->data['finished'] = time();
            $this->data['progress']['message'] = 'Not started';
            $this->write( "Not started: " . $reason . "\n" );
            $this->store();
            return false;
        }
        if ( $runner === 'expqueue' )
        {
            try
            {
                $job = expQueue::enqueue( 'appstore.run', array( 'run' => $this->data['id'] ), array( 'idempotency_key' => 'appstore:' . $this->data['id'] ) );
                $this->data['queue_job'] = (string)$job->attribute( 'uuid' );
                $this->data['progress']['message'] = 'Waiting for the job queue (expqueue)';
                $this->store();
                $this->write( "Queued as a job of expqueue.\n" );
                return true;
            }
            catch ( Exception $e )
            {
                $this->write( 'The job queue refused the run: ' . $e->getMessage() . "\n" );
                $this->data['status'] = 'failed';
                $this->store();
                return false;
            }
        }
        $this->store();
        @set_time_limit( 0 );
        @ignore_user_abort( true );
        return $this->execute();
    }

    protected static function currentLogin()
    {
        if ( PHP_SAPI === 'cli' )
        {
            $info = function_exists( 'posix_getpwuid' ) ? posix_getpwuid( posix_geteuid() ) : false;
            return 'cli:' . ( $info ? $info['name'] : get_current_user() );
        }
        $user = eZUser::currentUser();
        return $user ? (string)$user->attribute( 'login' ) : '';
    }

    protected static function prune()
    {
        $keep = max( 10, (int)expAppStore::setting( 'Install', 'KeepRuns', 200 ) );
        $files = glob( self::directory() . '/*.json' ) ?: array();
        rsort( $files );
        foreach ( array_slice( $files, $keep ) as $file )
        {
            @unlink( $file );
            @unlink( substr( $file, 0, -5 ) . '.log' );
        }
        if ( self::inDatabase() )
        {
            $rows = eZSiteData::fetchList( 'appstore.run.*', 0, 100000 );
            $names = array();
            foreach ( $rows as $row )
            {
                $names[] = substr( (string)$row->attribute( 'name' ), strlen( 'appstore.run.' ) );
            }
            rsort( $names );
            foreach ( array_slice( $names, $keep ) as $id )
            {
                foreach ( array( 'appstore.run.', 'appstore.log.' ) as $prefix )
                {
                    $row = self::row( $prefix . $id );
                    if ( $row )
                    {
                        $row->remove();
                    }
                }
            }
        }
    }
}
