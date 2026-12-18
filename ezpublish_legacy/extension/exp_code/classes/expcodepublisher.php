<?php
/**
 * File containing the expCodePublisher class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * Publishing a draft: the file must still be the one the draft started from (else 409 with the file as it is now),
 * masked secrets are put back, the lint gate runs (php -l, the template compiler, JSON), the previous version is
 * copied to var/<site>/code/backup/<time>-<user>/<path>, the file is written in one rename, committed to its own
 * repository when GitCommit=enabled, the caches the file affects are cleared, and the change is recorded to the
 * audit. Each step adds a line to the output panel.
 */
class expCodePublisher
{
    /** @var expCodeWorkspace */
    protected $workspace;
    /** @var expCodeSecrets */
    protected $secrets;
    /** @var string[] */
    protected $output = array();

    public function __construct( expCodeWorkspace $workspace, expCodeSecrets $secrets )
    {
        $this->workspace = $workspace;
        $this->secrets = $secrets;
    }

    /** @return string[] */
    public function output()
    {
        return $this->output;
    }

    /**
     * Publishes one file (a changeset of one).
     *
     * @param string $path normalized
     * @param string $content as the browser has it (masked)
     * @param string $baseHash SHA-256 of the file the draft started from ("" for a new file)
     * @param array $commit prefix, text, author (user|installation), user (eZUser)
     * @return array hash, backup, commit, journal
     * @throws expCodeException
     */
    public function publish( $path, $content, $baseHash, array $commit = array() )
    {
        $r = $this->publishMany( array( array( 'path' => $path, 'content' => $content, 'baseHash' => $baseHash ) ), $commit, '' );
        return array( 'hash' => $r['files'][0]['after'], 'backup' => $r['files'][0]['backup'], 'commit' => $r['commits'] ? $r['commits'][0]['commit'] : '',
                      'journal' => $r['id'] );
    }

    /**
     * Publishes several files all or nothing: every file is checked first (its base, write access, masked values,
     * the lint gate); then each is backed up and written; when a write fails, the files already written are put back
     * from their backups. Then one commit per repository, one cache clear for all, one journal entry
     * (var/<site>/exp_code/journal) that a revert or exp:code:rollback uses.
     *
     * @param array[] $items path, content, baseHash
     * @param array $commit prefix, text, author, user
     * @param string $name the changeset's name ("" for a single file)
     * @return array the journal entry
     * @throws expCodeException
     */
    public function publishMany( array $items, array $commit = array(), $name = '' )
    {
        if ( !$items )
            throw new expCodeException( 400, 'Nothing to publish.' );
        $user = isset( $commit['user'] ) ? $commit['user'] : null;
        $plan = array();
        foreach ( $items as $item )
        {
            $path = expCodeWorkspace::normalize( $item['path'] );
            $abs = $this->workspace->absolute( $path );
            $exists = is_file( $abs );
            $current = $exists ? (string)file_get_contents( $abs ) : null;
            $currentHash = $exists ? hash( 'sha256', $current ) : '';
            if ( (string)$item['baseHash'] !== $currentHash )
            {
                $masked = $current === null ? '' : $this->secrets->mask( $current, $path )['text'];
                throw new expCodeException( 409, 'The file changed since your draft was started. Compare and publish again.',
                                            array( 'current' => $masked, 'hash' => $currentHash, 'path' => $path ) );
            }
            if ( $exists ? !is_writable( $abs ) : !( is_dir( dirname( $abs ) ) ? is_writable( dirname( $abs ) ) : self::creatable( dirname( $abs ) ) ) )
                throw new expCodeException( 423, 'The file cannot be written by the web server (it is read-only).', array( 'path' => $path ) );
            $content = $this->secrets->unmask( (string)$item['content'], $current, $path );
            $this->lint( $path, $content );
            $plan[] = array( 'path' => $path, 'abs' => $abs, 'exists' => $exists, 'current' => $current, 'before' => $currentHash, 'content' => $content );
        }
        $id = date( 'Ymd-His' ) . '-' . ( $user instanceof eZUser ? (int)$user->attribute( 'contentobject_id' ) : 0 ) . '-' . bin2hex( random_bytes( 3 ) );
        $done = array();
        try
        {
            foreach ( $plan as $p )
            {
                $backup = '';
                if ( $p['exists'] )
                {
                    $backup = $this->backup( $p['path'], $p['current'], $id );
                    $this->output[] = 'backup: ' . $backup;
                }
                if ( !is_dir( dirname( $p['abs'] ) ) )
                    eZDir::mkdir( dirname( $p['abs'] ), false, true );
                $this->write( $p['abs'], $p['content'], $p['exists'] );
                $this->output[] = 'written: ' . $p['path'] . ' (' . strlen( $p['content'] ) . ' bytes)';
                $done[] = array( 'path' => $p['path'], 'existed' => $p['exists'], 'backup' => $backup, 'before' => $p['before'],
                                 'after' => hash( 'sha256', $p['content'] ) );
            }
        }
        catch ( Exception $e )
        {
            // all or nothing: what was written goes back
            foreach ( array_reverse( $done ) as $d )
            {
                $abs = $this->workspace->absolute( $d['path'] );
                if ( $d['existed'] && $d['backup'] !== '' )
                    $this->write( $abs, (string)file_get_contents( $d['backup'] ), true );
                else if ( !$d['existed'] )
                    @unlink( $abs );
                $this->output[] = 'put back: ' . $d['path'];
            }
            throw $e instanceof expCodeException ? $e : new expCodeException( 500, 'The file could not be written.' );
        }
        $entry = array( 'id' => $id, 'name' => (string)$name, 'user' => $user instanceof eZUser ? (int)$user->attribute( 'contentobject_id' ) : 0,
                        'time' => time(), 'files' => $done, 'commits' => array(), 'reverted' => false );
        $entry['commits'] = $this->commitAll( array_column( $done, 'path' ), $commit, $name );
        $ids = array();
        foreach ( $done as $d )
            foreach ( $this->cacheIds( $d['path'] ) as $cid )
                $ids[$cid] = true;
        foreach ( $this->clearCacheIds( array_keys( $ids ) ) as $line )
            $this->output[] = $line;
        foreach ( $done as $d )
            foreach ( $this->afterPublish( $d['path'], !$d['existed'] ) as $line )
                $this->output[] = $line;
        expCodeJournal::store( $entry );
        if ( class_exists( 'expAuditHook' ) )
            foreach ( $done as $d )
                expAuditHook::emit( 'system.template.change', array( 'object' => array( 'type' => 'file', 'id' => $d['path'] ), 'verb' => $d['existed'] ? 'change' : 'create',
                    'before' => array( 'sha256' => $d['existed'] ? $d['before'] : null ), 'after' => array( 'sha256' => $d['after'] ),
                    'source' => 'exp_code', 'changeset' => $name, 'journal' => $id ) );
        return $entry;
    }

    /** Whether a folder could be created (its nearest existing parent is writable) */
    protected static function creatable( $dir )
    {
        for ( $d = $dir; $d !== '' && $d !== '/' && $d !== '.'; $d = dirname( $d ) )
            if ( is_dir( $d ) )
                return is_writable( $d );
        return false;
    }

    /**
     * One commit per repository for the files, when GitCommit=enabled.
     *
     * @return array[] repository, commit, message (or error)
     */
    public function commitAll( array $paths, array $commit, $name = '' )
    {
        $ini = eZINI::instance( 'code.ini' );
        if ( $ini->variable( 'CodeSettings', 'GitCommit' ) !== 'enabled' )
        {
            $this->output[] = 'git: commits disabled (code.ini GitCommit)';
            return array();
        }
        list( $an, $ae ) = self::author( isset( $commit['author'] ) ? $commit['author'] : '', isset( $commit['user'] ) ? $commit['user'] : null );
        $text = isset( $commit['text'] ) && trim( (string)$commit['text'] ) !== '' ? (string)$commit['text'] : ( $name !== '' ? $name : '' );
        $byRepo = array();
        foreach ( $paths as $path )
        {
            $repo = expCodeGit::repositoryOf( $this->workspace->absolute( $path ), $this->workspace->root() );
            if ( !$repo )
            {
                $this->output[] = 'git: ' . $path . ' is not in a git repository';
                continue;
            }
            $byRepo[$repo['top']][] = $repo['path'];
        }
        $out = array();
        foreach ( $byRepo as $top => $files )
        {
            $message = expCodeGit::message( isset( $commit['prefix'] ) ? $commit['prefix'] : '', $text, count( $files ) === 1 ? $files[0] : count( $files ) . ' files',
                                            (array)$ini->variable( 'CodeSettings', 'CommitPrefixes' ) );
            $r = expCodeGit::commitFiles( $top, $files, $message, $an, $ae );
            $this->output[] = $r['ok'] ? 'git: committed ' . $r['commit'] . ' in ' . $top . ': ' . $message : 'git: not committed in ' . $top . ' (' . $r['output'] . ')';
            $out[] = array( 'repository' => $top, 'commit' => $r['commit'], 'message' => $message, 'ok' => $r['ok'] );
        }
        return $out;
    }

    /**
     * Reverts a journal entry: each file back to its backup (a file the entry created is removed), all or nothing
     * per file check, one commit per repository, one cache clear.
     *
     * @param array $entry
     * @param array $commit
     * @param bool $force put back even files changed since (else 409)
     * @return array the journal entry of the revert
     */
    public function revert( array $entry, array $commit = array(), $force = false )
    {
        if ( !empty( $entry['reverted'] ) )
            throw new expCodeException( 409, 'This change was reverted already.' );
        $items = array();
        $removals = array();
        foreach ( $entry['files'] as $f )
        {
            $abs = $this->workspace->absolute( $f['path'] );
            $now = is_file( $abs ) ? hash_file( 'sha256', $abs ) : '';
            if ( !$force && $now !== $f['after'] )
                throw new expCodeException( 409, 'The file %path changed after this publish; revert with force or restore it from its backup.', array( 'path' => $f['path'] ) );
            if ( $f['existed'] )
            {
                if ( !is_file( $f['backup'] ) )
                    throw new expCodeException( 404, 'The backup of %path is missing.', array( 'path' => $f['path'] ) );
                $items[] = array( 'path' => $f['path'], 'content' => (string)file_get_contents( $f['backup'] ), 'baseHash' => $now, 'raw' => true );
            }
            else
                $removals[] = $f['path'];
        }
        $result = $items ? $this->publishMany( $items, $commit + array( 'prefix' => 'Updated:', 'text' => 'Revert ' . ( $entry['name'] !== '' ? $entry['name'] : $entry['id'] ) ),
                                               'Revert ' . ( $entry['name'] !== '' ? $entry['name'] : $entry['id'] ) ) : null;
        foreach ( $removals as $path )
        {
            $abs = $this->workspace->absolute( $path );
            if ( is_file( $abs ) && @unlink( $abs ) )
            {
                $this->output[] = 'removed: ' . $path . ' (created by the reverted change)';
                foreach ( $this->clearCacheIds( $this->cacheIds( $path ) ) as $line )
                    $this->output[] = $line;
            }
        }
        if ( $removals )
            $this->commitAll( $removals, $commit + array( 'prefix' => 'Removed:', 'text' => 'Revert ' . ( $entry['name'] !== '' ? $entry['name'] : $entry['id'] ) ) );
        $entry['reverted'] = $result ? $result['id'] : true;
        expCodeJournal::store( $entry );
        return $result ?: $entry;
    }

    /**
     * The lint gate: errors refuse the publish (422 with the problems), warnings are only shown.
     *
     * @param string $path
     * @param string $content
     * @throws expCodeException 422
     */
    public function lint( $path, $content )
    {
        $problems = array();
        foreach ( expCodeMerge::markers( $content ) as $line )
            $problems[] = array( 'severity' => 'error', 'source' => 'merge', 'message' => 'A merge conflict is not resolved yet.', 'line' => $line );
        $lang = expCodeWorkspace::language( $path );
        if ( $lang === 'php' || ( $lang === 'ini' && substr( $path, -4 ) === '.php' ) )
        {
            $result = self::phpLint( $content );
            if ( $result !== true )
                $problems[] = array( 'severity' => 'error', 'source' => 'php -l', 'message' => $result['message'], 'line' => $result['line'] );
            else
                $this->output[] = 'php -l: no syntax errors';
        }
        else
        {
            // templates (TPL with the stricter block check, Smarty, Twig), INI, JSON, translations, the admin styling rules
            foreach ( expCodeLanguage::lint( $path, $content, 'strict' ) as $p )
                $problems[] = $p + array( 'line' => 0 );
            if ( !array_filter( $problems, function ( $p ) { return $p['severity'] === 'error'; } ) )
                $this->output[] = ( $lang === 'exptpl' ? 'template compiler: no errors' : 'checks: no errors' );
        }
        $errors = array_filter( $problems, function ( $p ) { return $p['severity'] === 'error'; } );
        foreach ( $problems as $p )
            $this->output[] = $p['severity'] . ' (' . $p['source'] . ( $p['line'] ? ', line ' . $p['line'] : '' ) . '): ' . $p['message'];
        if ( $errors )
            throw new expCodeException( 422, 'The file has errors; it was not published.', array( 'problems' => array_values( $problems ) ) );
    }

    /**
     * php -l of a text with the PHP command line binary.
     *
     * @param string $content
     * @return true|array message, line
     */
    public static function phpLint( $content )
    {
        $file = self::tempFile( 'php', $content );
        $binary = self::phpBinary();
        $proc = @proc_open( array( $binary, '-n', '-l', $file ), array( 1 => array( 'pipe', 'w' ), 2 => array( 'pipe', 'w' ) ), $pipes );
        if ( !is_resource( $proc ) )
        {
            @unlink( $file );
            return array( 'message' => 'php -l could not be started (' . $binary . ')', 'line' => 0 );
        }
        $out = stream_get_contents( $pipes[1] ) . stream_get_contents( $pipes[2] );
        fclose( $pipes[1] );
        fclose( $pipes[2] );
        $code = proc_close( $proc );
        @unlink( $file );
        if ( $code === 0 )
            return true;
        $line = preg_match( '/on line (\d+)/', $out, $m ) ? (int)$m[1] : 0;
        $message = trim( preg_replace( '/ in \S+ on line \d+/', '', preg_replace( '/^Errors parsing.*$/m', '', $out ) ) );
        return array( 'message' => $message !== '' ? $message : 'syntax error', 'line' => $line );
    }

    /** The PHP command line binary: code.ini PhpBinary, else the one next to this PHP, else php. */
    public static function phpBinary()
    {
        $ini = eZINI::instance( 'code.ini' );
        $set = $ini->hasVariable( 'CodeSettings', 'PhpBinary' ) ? trim( (string)$ini->variable( 'CodeSettings', 'PhpBinary' ) ) : '';
        if ( $set !== '' )
            return $set;
        if ( PHP_SAPI === 'cli' && PHP_BINARY )
            return PHP_BINARY;
        $near = PHP_BINDIR . '/php';
        return is_executable( $near ) ? $near : 'php';
    }

    /**
     * The template compiler's errors and warnings for a template text.
     *
     * @param string $content
     * @return array[] severity, source, message, line
     */
    public static function templateLint( $content )
    {
        $file = self::tempFile( 'tpl', $content );
        $problems = array();
        try
        {
            $tpl = eZTemplate::factory();
            $data = $tpl->validateTemplateFile( $file, true );
            if ( is_array( $data ) )
            {
                foreach ( array( 'error' => 'errors', 'warning' => 'warnings' ) as $severity => $key )
                {
                    foreach ( isset( $data[$key] ) ? (array)$data[$key] : array() as $entry )
                    {
                        $text = is_array( $entry ) ? ( isset( $entry['text'] ) ? $entry['text'] : implode( ' ', array_filter( $entry, 'is_string' ) ) ) : (string)$entry;
                        $line = 0;
                        if ( is_array( $entry ) && isset( $entry['placement'] ) && is_array( $entry['placement'] ) && isset( $entry['placement'][0][0] ) )
                            $line = (int)$entry['placement'][0][0];
                        else if ( preg_match( '/@\s*\S+?:(\d+)/', $text, $m ) )
                            $line = (int)$m[1];
                        $problems[] = array( 'severity' => $severity, 'source' => 'template compiler',
                                             'message' => trim( str_replace( $file, '', $text ) ), 'line' => $line );
                    }
                }
            }
            $tpl->resetErrorLog();
        }
        catch ( Throwable $e )
        {
            $problems[] = array( 'severity' => 'error', 'source' => 'template compiler', 'message' => $e->getMessage(), 'line' => 0 );
        }
        @unlink( $file );
        return $problems;
    }

    /** @return string a temporary file below var/<site>/cache/exp_code/lint */
    protected static function tempFile( $suffix, $content )
    {
        $dir = eZSys::cacheDirectory() . '/exp_code/lint';
        if ( !is_dir( $dir ) )
            eZDir::mkdir( $dir, false, true );
        $file = $dir . '/' . bin2hex( random_bytes( 8 ) ) . '.' . $suffix;
        file_put_contents( $file, $content );
        return $file;
    }

    /**
     * Copies the previous version.
     *
     * @return string the backup file, relative to the installation
     */
    /** The folder of the backups (var/<site>/<BackupDirectory>) */
    public static function backupRoot()
    {
        $dir = trim( (string)eZINI::instance( 'code.ini' )->variable( 'CodeSettings', 'BackupDirectory' ), '/' );
        return eZSys::varDirectory() . '/' . ( $dir !== '' ? $dir : 'code/backup' );
    }

    protected function backup( $path, $current, $id )
    {
        $target = self::backupRoot() . '/' . $id . '/' . $path;
        if ( !is_dir( dirname( $target ) ) )
            eZDir::mkdir( dirname( $target ), false, true );
        if ( file_put_contents( $target, $current ) === false )
            throw new expCodeException( 500, 'The backup could not be written; nothing was published.' );
        return $target;
    }

    /** Writes through a temporary file in the same folder and one rename, keeping the file's mode. */
    protected function write( $abs, $content, $exists )
    {
        $mode = $exists ? ( fileperms( $abs ) & 0777 ) : null;
        $tmp = dirname( $abs ) . '/.' . basename( $abs ) . '.exp_code.' . bin2hex( random_bytes( 4 ) );
        if ( file_put_contents( $tmp, $content ) === false )
            throw new expCodeException( 500, 'The file could not be written.' );
        if ( $mode === null )
        {
            $perm = eZINI::instance()->variable( 'FileSettings', 'StorageFilePermissions' );
            $mode = $perm ? octdec( $perm ) : 0644;
        }
        @chmod( $tmp, $mode );
        if ( !@rename( $tmp, $abs ) )
        {
            @unlink( $tmp );
            throw new expCodeException( 500, 'The file could not be replaced.' );
        }
        clearstatcache( true, $abs );
        if ( function_exists( 'opcache_invalidate' ) )
            @opcache_invalidate( $abs, true );
    }

    /**
     * The caches a file affects: templates the template, template-block and content caches; INI files the INI caches
     * (and what they configure); styles and scripts the packer and the template blocks; translations the translation
     * cache. PHP needs no cache here (the OPcache entry is invalidated on write; afterPublish() does the rest).
     *
     * @param string $path
     * @return string[] cache ids
     */
    public function cacheIds( $path )
    {
        $lang = expCodeWorkspace::language( $path );
        if ( $lang === 'exptpl' || $lang === 'smarty' || $lang === 'twig' )
            return array( 'template', 'template-block', 'content' );
        if ( $lang === 'ini' )
            return array( 'ini', 'global_ini', 'template', 'template-override', 'template-block', 'content' );
        if ( in_array( $lang, array( 'css', 'javascript' ), true ) )
            return array( 'ezjscore-packer', 'template-block' );
        if ( substr( $path, -3 ) === '.ts' )
            return array( 'translation', 'template', 'content' );
        return array();
    }

    /** Clears the caches named (those this installation has); one output line */
    public function clearCacheIds( array $ids )
    {
        if ( !$ids )
            return array( 'caches: nothing to clear' );
        $known = array();
        foreach ( (array)eZCache::fetchList() as $entry )
            $known[$entry['id']] = true;
        $ids = array_values( array_filter( array_unique( $ids ), function ( $id ) use ( $known ) { return isset( $known[$id] ); } ) );
        if ( $ids )
            eZCache::clearByID( $ids );
        eZTemplateDesignResource::clearInMemoryCache();
        return array( 'caches: cleared ' . implode( ', ', $ids ) );
    }

    /** @deprecated kept for callers of 0.0.0.1 drafts: clears the caches of one file */
    public function clearCaches( $path )
    {
        return $this->clearCacheIds( $this->cacheIds( $path ) );
    }

    /**
     * What a published file needs beyond the caches:
     * - a new PHP file in a classes folder: the autoloads (bin/php/ezpgenerateautoloads.php -e);
     * - PHP and INI files: the deploy command of code.ini (DeployCommand, e.g. exp:velocity deploy) when
     *   DeployAfterPublish=enabled, its PASS/FAIL lines shown;
     * - templates on an installation with the static cache: a note that the static pages may be stale.
     *
     * @param string $path
     * @param bool $created
     * @return string[] output lines
     */
    public function afterPublish( $path, $created )
    {
        $out = array();
        $lang = expCodeWorkspace::language( $path );
        $ini = eZINI::instance( 'code.ini' );
        if ( $lang === 'php' && $created && preg_match( '#(^|/)classes/#', $path ) )
        {
            $r = self::runCommand( array( self::phpBinary(), 'bin/php/ezpgenerateautoloads.php', '-e' ), 120 );
            $out[] = 'autoloads: ' . ( $r['code'] === 0 ? 'PASS' : 'FAIL (' . trim( substr( $r['out'], -300 ) ) . ')' );
        }
        if ( ( $lang === 'php' || $lang === 'ini' ) && $ini->hasVariable( 'CodeSettings', 'DeployAfterPublish' )
             && $ini->variable( 'CodeSettings', 'DeployAfterPublish' ) === 'enabled' )
        {
            $cmd = $ini->hasVariable( 'CodeSettings', 'DeployCommand' ) ? (array)$ini->variable( 'CodeSettings', 'DeployCommand' ) : array();
            $cmd = array_values( array_filter( $cmd, 'strlen' ) );
            if ( $cmd )
            {
                if ( $cmd[0] === 'php' )
                    $cmd[0] = self::phpBinary();
                $r = self::runCommand( $cmd, 600 );
                foreach ( array_slice( preg_split( '/\r?\n/', trim( $r['out'] ) ), -15 ) as $line )
                    if ( trim( $line ) !== '' )
                        $out[] = 'deploy: ' . $line;
                $out[] = 'deploy: ' . ( $r['code'] === 0 ? 'PASS' : 'FAIL (exit ' . $r['code'] . ')' );
            }
        }
        if ( ( $lang === 'exptpl' || $lang === 'css' ) && eZINI::instance()->variable( 'ContentSettings', 'StaticCache' ) === 'enabled' )
            $out[] = 'static cache: pages that use ' . basename( $path ) . ' may be stale until the static cache is rebuilt (./console exp:static ... or Setup > Static cache)';
        return $out;
    }

    /**
     * Runs a command from the installation without a shell, with a time limit.
     *
     * @param string[] $cmd
     * @param int $seconds
     * @return array code, out
     */
    public static function runCommand( array $cmd, $seconds = 120, $cwd = null )
    {
        $proc = @proc_open( $cmd, array( 0 => array( 'pipe', 'r' ), 1 => array( 'pipe', 'w' ), 2 => array( 'pipe', 'w' ) ), $pipes, $cwd === null ? eZSys::rootDir() : $cwd );
        if ( !is_resource( $proc ) )
            return array( 'code' => 127, 'out' => 'could not start ' . $cmd[0] );
        fclose( $pipes[0] );
        stream_set_blocking( $pipes[1], false );
        stream_set_blocking( $pipes[2], false );
        $out = '';
        $deadline = microtime( true ) + $seconds;
        $code = null;
        while ( true )
        {
            $out .= stream_get_contents( $pipes[1] ) . stream_get_contents( $pipes[2] );
            $st = proc_get_status( $proc );
            if ( !$st['running'] )
            {
                $code = $st['exitcode'];
                break;
            }
            if ( microtime( true ) > $deadline )
            {
                proc_terminate( $proc );
                $out .= "\n(stopped after $seconds s)";
                break;
            }
            usleep( 50000 );
        }
        $out .= stream_get_contents( $pipes[1] ) . stream_get_contents( $pipes[2] );
        fclose( $pipes[1] );
        fclose( $pipes[2] );
        $closed = proc_close( $proc );
        return array( 'code' => $code === null ? $closed : (int)$code, 'out' => $out );
    }

    /**
     * The commit author: the signed-in user, or the installation's identity.
     *
     * @return string[] name, email
     */
    public static function author( $choice, $user )
    {
        $ini = eZINI::instance( 'code.ini' );
        $choice = $choice !== '' ? $choice : (string)$ini->variable( 'CodeSettings', 'GitAuthor' );
        if ( $choice === 'user' && $user instanceof eZUser && $user->isRegistered() )
        {
            $object = $user->contentObject();
            $name = $object ? (string)$object->attribute( 'name' ) : (string)$user->attribute( 'login' );
            return array( $name !== '' ? $name : (string)$user->attribute( 'login' ), (string)$user->attribute( 'email' ) );
        }
        return array( (string)$ini->variable( 'CodeSettings', 'GitAuthorName' ), (string)$ini->variable( 'CodeSettings', 'GitAuthorEmail' ) );
    }
}
