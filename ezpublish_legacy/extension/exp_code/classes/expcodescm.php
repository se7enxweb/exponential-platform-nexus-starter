<?php
/**
 * File containing the expCodeScm class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The Source Control view: the git repositories of the workspace (the installation and every extension clone, also
 * when the extension is a symbolic link), their changes, a file at a revision, blame and history. Read only, except
 * commit(), which commits chosen changed files (never pushes). Paths are always relative to the installation.
 */
class expCodeScm
{
    /** @var expCodeWorkspace */
    protected $workspace;

    public function __construct( expCodeWorkspace $workspace )
    {
        $this->workspace = $workspace;
    }

    /**
     * @return array[] id (path relative to the installation, "" for it), top (absolute), label, link (the relative
     *                 folder when the repository is reached through a symbolic link)
     */
    public function repositories()
    {
        $root = $this->workspace->root();
        $out = array();
        if ( file_exists( $root . '/.git' ) )
            $out[] = array( 'id' => '', 'top' => $root, 'label' => 'Installation' );
        foreach ( (array)eZExtension::activeExtensions() as $ext )
        {
            $dir = $root . '/extension/' . $ext;
            if ( file_exists( $dir . '/.git' ) )
                $out[] = array( 'id' => 'extension/' . $ext, 'top' => is_link( $dir ) ? realpath( $dir ) : $dir, 'label' => $ext );
        }
        return $out;
    }

    protected function repository( $id )
    {
        foreach ( $this->repositories() as $r )
            if ( $r['id'] === (string)$id )
                return $r;
        throw new expCodeException( 404, 'The repository does not exist.' );
    }

    /**
     * The changes of a repository (git status), at most 500.
     *
     * @return array[] path (relative to the installation), status (M, A, D, R, ?), staged
     */
    public function changes( $id )
    {
        $r = $this->repository( $id );
        $st = expCodeGit::run( $r['top'], array( 'status', '--porcelain=v1', '-z', '--untracked-files=normal' ), array(), 30 );
        if ( $st['code'] !== 0 )
            throw new expCodeException( 500, 'git status failed: %error', array( 'error' => substr( $st['out'], 0, 300 ) ) );
        $out = array();
        $parts = explode( "\0", $st['out'] );
        for ( $i = 0; $i < count( $parts ); $i++ )
        {
            $line = $parts[$i];
            if ( strlen( $line ) < 4 )
                continue;
            $x = $line[0];
            $y = $line[1];
            $file = substr( $line, 3 );
            if ( $x === 'R' || $x === 'C' )
                $i++;
            $path = ( $r['id'] === '' ? '' : $r['id'] . '/' ) . $file;
            if ( $this->workspace->isExcluded( rtrim( $path, '/' ) ) )
                continue;
            $status = $x === '?' ? '?' : ( $y !== ' ' ? $y : $x );
            $out[] = array( 'path' => rtrim( $path, '/' ), 'status' => $status, 'staged' => $x !== ' ' && $x !== '?' );
            if ( count( $out ) >= 500 )
                break;
        }
        return $out;
    }

    /** The repository a path is in and its path there */
    protected function locate( $path )
    {
        $abs = $this->workspace->absolute( $path );
        $repo = expCodeGit::repositoryOf( $abs, $this->workspace->root() );
        if ( !$repo )
            throw new expCodeException( 404, 'The file is not in a git repository.' );
        return $repo;
    }

    /**
     * A file at a revision (HEAD by default); "" when it did not exist there.
     */
    public function show( $path, $rev = 'HEAD' )
    {
        if ( !preg_match( '/^[0-9A-Za-z^~._\-]{1,64}$/', (string)$rev ) )
            throw new expCodeException( 400, 'The revision is not valid.' );
        $repo = $this->locate( $path );
        $r = expCodeGit::run( $repo['top'], array( 'show', $rev . ':' . $repo['path'] ), array(), 30 );
        return $r['code'] === 0 ? $r['out'] : '';
    }

    /**
     * Blame: per line the commit, author and date.
     *
     * @return array[] line, commit, author, date, summary
     */
    public function blame( $path )
    {
        $repo = $this->locate( $path );
        $r = expCodeGit::run( $repo['top'], array( 'blame', '--line-porcelain', '--', $repo['path'] ), array(), 60 );
        if ( $r['code'] !== 0 )
            throw new expCodeException( 404, 'No history for this file: %error', array( 'error' => substr( $r['out'], 0, 200 ) ) );
        $out = array();
        $cur = null;
        $commits = array();
        foreach ( explode( "\n", $r['out'] ) as $line )
        {
            if ( preg_match( '/^([0-9a-f]{40}) \d+ (\d+)/', $line, $m ) )
            {
                $cur = array( 'commit' => substr( $m[1], 0, 8 ), 'line' => (int)$m[2] );
                if ( isset( $commits[$m[1]] ) )
                    $cur += $commits[$m[1]];
                $cur['full'] = $m[1];
            }
            else if ( $cur && strpos( $line, 'author ' ) === 0 )
                $cur['author'] = substr( $line, 7 );
            else if ( $cur && strpos( $line, 'author-time ' ) === 0 )
                $cur['date'] = date( 'Y-m-d', (int)substr( $line, 12 ) );
            else if ( $cur && strpos( $line, 'summary ' ) === 0 )
                $cur['summary'] = substr( $line, 8 );
            else if ( $cur && isset( $line[0] ) && $line[0] === "\t" )
            {
                $commits[$cur['full']] = array( 'author' => isset( $cur['author'] ) ? $cur['author'] : '', 'date' => isset( $cur['date'] ) ? $cur['date'] : '',
                                                'summary' => isset( $cur['summary'] ) ? $cur['summary'] : '' );
                $cur += $commits[$cur['full']];
                unset( $cur['full'] );
                $out[] = $cur;
                $cur = null;
            }
        }
        return $out;
    }

    /**
     * The history of a file (git log --follow), at most $limit commits.
     *
     * @return array[] commit, date, author, subject
     */
    public function log( $path, $limit = 50 )
    {
        try
        {
            $repo = $this->locate( $path );
        }
        catch ( expCodeException $e )
        {
            return array();
        }
        $r = expCodeGit::run( $repo['top'], array( 'log', '--follow', '-n', (string)(int)$limit, '--format=%h%x09%aI%x09%an%x09%s', '--', $repo['path'] ), array(), 30 );
        $out = array();
        foreach ( array_filter( explode( "\n", trim( $r['out'] ) ) ) as $line )
        {
            $f = explode( "\t", $line, 4 );
            if ( count( $f ) === 4 )
                $out[] = array( 'commit' => $f[0], 'date' => $f[1], 'author' => $f[2], 'subject' => $f[3] );
        }
        return $out;
    }
}
