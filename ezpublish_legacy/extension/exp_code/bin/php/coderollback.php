#!/usr/bin/env php
<?php
/**
 * Exponential Code: list the publishes, revert one (a single file or a named changeset), or put a file back from a
 * backup; a dry run unless --apply
 *
 * Usage:
 *   ./console exp:code:rollback --list
 *   ./console exp:code:rollback --entry=<id> [--force] [--apply]
 *   ./console exp:code:rollback --file=<path> --backup=<backup folder id> [--apply]
 *
 * @alias exp:code:rollback
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

require_once getcwd() . '/autoload.php';

$cli = eZCLI::instance();
$script = eZScript::instance( array( 'description' => "Exponential Code: the publishes (--list), the revert of one (--entry), a file back from a\n" .
                                                      "backup (--file, --backup). A dry run unless --apply. Never pushes.",
                                     'use-session' => false, 'use-modules' => true, 'use-extensions' => true ) );
$script->startup();
$options = $script->getOptions( '[list][entry:][file:][backup:][force][apply]', '',
    array( 'list' => 'the recent publishes', 'entry' => 'revert this publish or changeset', 'file' => 'the file to put back',
           'backup' => 'the backup folder (an id from --list) to take it from', 'force' => 'revert files changed after the publish too',
           'apply' => 'write' ) );
$script->initialize();
$ws = new expCodeWorkspace();
$admin = eZUser::fetchByName( 'admin' );
if ( $options['list'] || ( !$options['entry'] && !$options['file'] ) )
{
    foreach ( expCodeJournal::recent( 30 ) as $e )
        $cli->output( sprintf( '%s  %s  %s%s  %s', $e['id'], date( 'Y-m-d H:i', $e['time'] ), $e['name'] !== '' ? $e['name'] : '(single publish)',
                               $e['reverted'] ? ' [reverted]' : '', implode( ', ', array_column( $e['files'], 'path' ) ) ) );
    $script->shutdown( 0 );
}
if ( $options['entry'] )
{
    $entry = expCodeJournal::load( $options['entry'] );
    if ( !$entry )
    {
        $cli->error( 'FAIL no publish ' . $options['entry'] );
        $script->shutdown( 1 );
    }
    $problems = 0;
    foreach ( $entry['files'] as $f )
    {
        $abs = $ws->absolute( $f['path'] );
        $now = is_file( $abs ) ? hash_file( 'sha256', $abs ) : '';
        $state = $now === $f['after'] ? 'as published' : 'CHANGED since';
        if ( $now !== $f['after'] && !$options['force'] )
            $problems++;
        $cli->output( ( $f['existed'] ? 'put back ' : 'remove ' ) . $f['path'] . ' (' . $state . ')' );
    }
    if ( !empty( $entry['reverted'] ) )
    {
        $cli->error( 'FAIL this publish was reverted already' );
        $script->shutdown( 1 );
    }
    if ( $problems )
    {
        $cli->error( "FAIL $problems files changed after the publish; --force reverts them anyway" );
        $script->shutdown( 1 );
    }
    if ( !$options['apply'] )
    {
        $cli->output( 'PASS: dry run, nothing changed; --apply writes' );
        $script->shutdown( 0 );
    }
    $publisher = new expCodePublisher( $ws, new expCodeSecrets() );
    try
    {
        $r = $publisher->revert( $entry, array( 'author' => 'installation', 'user' => $admin ), (bool)$options['force'] );
    }
    catch ( expCodeException $e )
    {
        foreach ( $publisher->output() as $l )
            $cli->output( $l );
        $cli->error( 'FAIL ' . $e->getMessage() );
        $script->shutdown( 1 );
    }
    foreach ( $publisher->output() as $l )
        $cli->output( $l );
    $cli->output( 'PASS: reverted ' . $entry['id'] );
    $script->shutdown( 0 );
}
// a file from a backup
$path = expCodeWorkspace::normalize( (string)$options['file'] );
$backup = expCodePublisher::backupRoot() . '/' . basename( (string)$options['backup'] ) . '/' . $path;
if ( !is_file( $backup ) )
{
    $cli->error( 'FAIL no backup of ' . $path . ' in ' . $options['backup'] );
    foreach ( expCodeJournal::backupsOf( $path, 10 ) as $b )
        $cli->output( '  backups: ' . $b['id'] . ' ' . date( 'Y-m-d H:i', $b['time'] ) );
    $script->shutdown( 1 );
}
$abs = $ws->absolute( $path );
$cli->output( 'put back ' . $path . ' from ' . $backup );
if ( !$options['apply'] )
{
    $cli->output( 'PASS: dry run, nothing changed; --apply writes' );
    $script->shutdown( 0 );
}
$publisher = new expCodePublisher( $ws, new expCodeSecrets() );
try
{
    $publisher->publishMany( array( array( 'path' => $path, 'content' => (string)file_get_contents( $backup ),
                                           'baseHash' => is_file( $abs ) ? hash_file( 'sha256', $abs ) : '' ) ),
                             array( 'prefix' => 'Updated:', 'text' => 'Restore ' . $path . ' from backup ' . basename( (string)$options['backup'] ),
                                    'author' => 'installation', 'user' => $admin ), 'Restore ' . $path );
}
catch ( expCodeException $e )
{
    foreach ( $publisher->output() as $l )
        $cli->output( $l );
    $cli->error( 'FAIL ' . $e->getMessage() );
    $script->shutdown( 1 );
}
foreach ( $publisher->output() as $l )
    $cli->output( $l );
$cli->output( 'PASS: restored ' . $path );
$script->shutdown( 0 );
