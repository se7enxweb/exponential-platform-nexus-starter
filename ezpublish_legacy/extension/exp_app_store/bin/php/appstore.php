#!/usr/bin/env php
<?php
/**
 * The App Store from the command line, and the step a run takes on each node.
 *
 * Usage (from the installation root):
 *   php extension/exp_app_store/bin/php/appstore.php refresh [--quiet]        ask the sources again (the timer)
 *   php extension/exp_app_store/bin/php/appstore.php search <words>
 *   php extension/exp_app_store/bin/php/appstore.php show <vendor/name>
 *   php extension/exp_app_store/bin/php/appstore.php library [--json]
 *   php extension/exp_app_store/bin/php/appstore.php updates [--json]
 *   php extension/exp_app_store/bin/php/appstore.php nodes
 *   php extension/exp_app_store/bin/php/appstore.php install <vendor/name> [<version>] [--method=composer|git]
 *        [--repository=<address>] [--extension=<dir>] [--key=<secret>] [--local-changes=refuse|stash]
 *   php extension/exp_app_store/bin/php/appstore.php update <vendor/name> [<version>] [same options]
 *   php extension/exp_app_store/bin/php/appstore.php remove <vendor/name|extension:<dir>>
 *   php extension/exp_app_store/bin/php/appstore.php rollback <run>
 *   php extension/exp_app_store/bin/php/appstore.php runs [--json]
 *   php extension/exp_app_store/bin/php/appstore.php log <run>
 *   php extension/exp_app_store/bin/php/appstore.php run <run>               run a queued run (a worker, by hand)
 *   php extension/exp_app_store/bin/php/appstore.php snapshot                the cache into share/snapshot (static mode)
 *   php extension/exp_app_store/bin/php/appstore.php apply <spec>            the node step of a run (not typed by hand)
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

require_once 'autoload.php';
require_once __DIR__ . '/../../classes/classes.php';

$cli = eZCLI::instance();
$script = eZScript::instance( array(
    'description'    => "The Exponential App Store: sources, library, updates, installs on every node.\n" .
                        "Commands: refresh, search, show, library, updates, nodes, install, update, remove, rollback, runs, log, run, snapshot, apply",
    'use-session'    => false,
    'use-modules'    => true,
    'use-extensions' => true,
) );
$script->startup();
$options = $script->getOptions( '[quiet][json][method:][repository:][extension:][key:][local-changes:]', '[command][name][version]', array(
    'quiet'         => 'refresh: print the summary only',
    'json'          => 'library, updates, runs: JSON',
    'method'        => 'install, update: composer or git (default appstore.ini [Install] DefaultMethod)',
    'repository'    => 'install, update with git: the repository address (default: the package\'s repository)',
    'extension'     => 'install, update with git: the directory under extension/ (default: the package\'s installer name)',
    'key'           => 'install, update with git: the secret holding the SSH key or token of a private repository',
    'local-changes' => 'install, update: refuse or stash (default appstore.ini [Install] LocalChanges)',
) );
$script->initialize();

$arguments = array_values( $options['arguments'] );
$command = isset( $arguments[0] ) ? $arguments[0] : 'library';
$name = isset( $arguments[1] ) ? strtolower( (string)$arguments[1] ) : '';
$exit = 0;
$appstoreFail = function ( $text ) use ( $cli, $script )
{
    $cli->error( 'FAIL ' . $text );
    $script->shutdown( 1 );
};

switch ( $command )
{
    case 'refresh':
        $t = microtime( true );
        $report = expAppStoreRefresh::run( $options['quiet'] ? null : function ( $line ) use ( $cli ) { $cli->output( $line ); } );
        $cli->output( sprintf( '%s refresh: %d apps in the catalogue, %d installed packages checked, %d app pages, %d error(s), %.1f s',
            $report['errors'] ? 'FAIL' : 'PASS', $report['catalogue'], $report['checked'], $report['details'], count( $report['errors'] ), microtime( true ) - $t ) );
        foreach ( $report['errors'] as $error )
        {
            $cli->output( '  ' . $error );
        }
        $exit = $report['errors'] ? 1 : 0;
        break;

    case 'search':
        $result = expAppStoreSources::search( implode( ' ', array_slice( $arguments, 1 ) ) );
        foreach ( $result['results'] as $app )
        {
            $cli->output( sprintf( '%-48s %9d  %s', $app['name'], $app['downloads'], mb_substr( $app['description'], 0, 70 ) ) );
        }
        $cli->output( $result['total'] . ' found in ' . $result['source_name'] );
        break;

    case 'show':
        $app = expAppStoreSources::app( $name );
        if ( !$app )
        {
            $appstoreFail( 'No source has ' . $name );
        }
        foreach ( array( 'name', 'description', 'type', 'latest', 'repository', 'downloads', 'monthly', 'favers', 'stars', 'category', 'installer_name' ) as $key )
        {
            $cli->output( sprintf( '%-15s %s', $key, is_array( $app[$key] ) ? implode( ', ', $app[$key] ) : $app[$key] ) );
        }
        $cli->output( sprintf( '%-15s %s', 'releases', implode( ', ', array_slice( array_map( function ( $v ) { return $v['version']; }, $app['stable_versions'] ), 0, 10 ) ) ) );
        break;

    case 'library':
        $library = new expAppStoreLibrary();
        $rows = $library->rows();
        if ( $options['json'] )
        {
            $cli->output( json_encode( array_values( $rows ), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES ) );
            break;
        }
        foreach ( $rows as $row )
        {
            $cli->output( sprintf( '%-50s %-16s %-8s %s%s', $row['name'], $row['version'], $row['method'], $row['extension'], $row['active'] ? ' (active)' : '' ) );
        }
        $s = expAppStoreLibrary::summary( $rows );
        $cli->output( sprintf( '%d installed: %d extensions (%d active), %d libraries, %d from git', $s['total'], $s['extensions'], $s['active'], $s['libraries'], $s['git'] ) );
        break;

    case 'updates':
        $library = new expAppStoreLibrary();
        $result = expAppStoreUpdates::check( $library->rows() );
        if ( $options['json'] )
        {
            $cli->output( json_encode( $result, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES ) );
            break;
        }
        foreach ( $result['rows'] as $row )
        {
            $cli->output( sprintf( '%-8s %-48s %-16s -> %s', $row['state'], $row['name'], $row['version'], $row['latest'] ) );
        }
        $cli->output( sprintf( '%d update(s), %d current, %d from a branch, %d unknown', $result['counts']['update'], $result['counts']['current'], $result['counts']['branch'], $result['counts']['unknown'] ) );
        break;

    case 'nodes':
        $nodes = expAppStoreNodes::load();
        foreach ( $nodes['hosts'] as $host )
        {
            $cli->output( sprintf( '%-12s ssh=%-14s engine=%-8s root=%s', $host['name'], $host['ssh'], $host['engine'], $host['root'] ) );
        }
        foreach ( $nodes['errors'] as $error )
        {
            $cli->output( 'ERROR ' . $error );
        }
        $cli->output( $nodes['cluster'] ? 'From settings/cluster.ini.' : 'No settings/cluster.ini hosts: this installation only.' );
        break;

    case 'install':
    case 'update':
        $version = isset( $arguments[2] ) ? (string)$arguments[2] : '';
        $spec = array( 'action' => $command, 'package' => $name, 'version' => $version, 'method' => (string)$options['method'],
                       'repository' => (string)$options['repository'], 'extension' => (string)$options['extension'],
                       'key_secret' => (string)$options['key'], 'local_changes' => (string)$options['local-changes'] );
        $spec = expAppStoreInstaller::complete( $spec );
        if ( !is_array( $spec ) )
        {
            $appstoreFail( $spec );
        }
        $run = expAppStoreRun::create( $spec );
        if ( !$run instanceof expAppStoreRun )
        {
            $appstoreFail( $run );
        }
        $cli->output( 'Run ' . $run->data['id'] . ': ' . $run->data['label'] . ' on ' . implode( ', ', $run->data['nodes'] ) );
        $ok = $run->execute();
        $cli->output( $run->log() );
        $exit = $ok ? 0 : 1;
        break;

    case 'remove':
        $spec = expAppStoreInstaller::complete( array( 'action' => 'remove', 'package' => isset( $arguments[1] ) ? (string)$arguments[1] : '' ) );
        if ( !is_array( $spec ) )
        {
            $appstoreFail( $spec );
        }
        $run = expAppStoreRun::create( $spec );
        if ( !$run instanceof expAppStoreRun )
        {
            $appstoreFail( $run );
        }
        $cli->output( 'Run ' . $run->data['id'] . ': ' . $run->data['label'] . ' on ' . implode( ', ', $run->data['nodes'] ) );
        $ok = $run->execute();
        $cli->output( $run->log() );
        $exit = $ok ? 0 : 1;
        break;

    case 'rollback':
        $run = expAppStoreRun::create( array( 'action' => 'rollback', 'of' => (string)$arguments[1] ) );
        if ( !$run instanceof expAppStoreRun )
        {
            $appstoreFail( $run );
        }
        $cli->output( 'Run ' . $run->data['id'] . ': ' . $run->data['label'] . ' on ' . implode( ', ', $run->data['nodes'] ) );
        $ok = $run->execute();
        $cli->output( $run->log() );
        $exit = $ok ? 0 : 1;
        break;

    case 'run':
        $run = expAppStoreRun::fetch( (string)$arguments[1] );
        if ( !$run )
        {
            $appstoreFail( 'No run ' . $arguments[1] );
        }
        $exit = $run->execute() ? 0 : 1;
        $cli->output( $run->log() );
        break;

    case 'runs':
        $runs = expAppStoreRun::fetchList( 50 );
        if ( $options['json'] )
        {
            $cli->output( json_encode( $runs, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES ) );
            break;
        }
        foreach ( $runs as $run )
        {
            $cli->output( sprintf( '%s  %-9s %-12s %s%s', $run['id'], $run['status'], $run['user'], $run['label'],
                $run['rolled_back_by'] !== '' ? ' (rolled back by ' . $run['rolled_back_by'] . ')' : '' ) );
        }
        break;

    case 'log':
        $run = expAppStoreRun::fetch( (string)$arguments[1] );
        if ( !$run )
        {
            $appstoreFail( 'No run ' . $arguments[1] );
        }
        $cli->output( $run->log() );
        break;

    case 'snapshot':
        $count = expAppStoreRefresh::snapshot();
        $cli->output( 'PASS ' . $count . ' answers written to ' . expAppStore::snapshotDir() );
        break;

    case 'apply':
        $spec = json_decode( (string)base64_decode( strtr( (string)$arguments[1], '-_', '+/' ) ), true );
        if ( !is_array( $spec ) )
        {
            $appstoreFail( 'apply needs the specification of a run' );
        }
        $apply = new expAppStoreApply( function ( $line ) { fwrite( STDOUT, rtrim( $line, "\n" ) . "\n" ); } );
        $exit = $apply->apply( $spec ) ? 0 : 1;
        break;

    default:
        $appstoreFail( 'Unknown command ' . $command . '. Run with --help.' );
}

$script->shutdown( $exit );
