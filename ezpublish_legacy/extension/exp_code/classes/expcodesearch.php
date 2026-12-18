<?php
/**
 * File containing the expCodeSearch class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * Search and replace across files: plain text through GNU grep (candidate files) and PHP (the matches), a regular
 * expression in PHP alone, within a time budget (a ripgrep backend is a later step): the roots of
 * the workspace (or one folder), an include and an exclude pattern, case and whole word, plain text or a regular
 * expression. Secret values never appear in a result (lines are masked as in the editor). replace() does not write
 * a file: it makes drafts (in a named changeset), which are compared and published like any other change.
 */
class expCodeSearch
{
    /** @var expCodeWorkspace */
    protected $workspace;
    /** @var expCodeSecrets */
    protected $secrets;
    /** @var callable path => bool */
    protected $allowed;
    /** @var bool grep ran out of time */
    protected $grepStopped = false;

    public function __construct( expCodeWorkspace $workspace, expCodeSecrets $secrets, callable $allowed )
    {
        $this->workspace = $workspace;
        $this->secrets = $secrets;
        $this->allowed = $allowed;
    }

    /**
     * The pattern of a query, as a PCRE.
     */
    public static function pattern( $query, $regex, $case, $word )
    {
        $p = $regex ? (string)$query : preg_quote( (string)$query, '/' );
        if ( $word )
            $p = '\b(?:' . $p . ')\b';
        $re = '/' . str_replace( '/', '\/', $p ) . '/u' . ( $case ? '' : 'i' );
        if ( @preg_match( $re, '' ) === false )
            throw new expCodeException( 400, 'The regular expression is not valid.' );
        return $re;
    }

    /**
     * @param array $q query, regex, case, word, include (glob), exclude (glob), folder, max (matches)
     * @return array files[] (path, matches[] (line, column, length, text)), total, complete, engine
     */
    public function search( array $q )
    {
        $query = isset( $q['query'] ) ? (string)$q['query'] : '';
        if ( $query === '' )
            return array( 'files' => array(), 'total' => 0, 'complete' => true, 'engine' => '' );
        $re = self::pattern( $query, !empty( $q['regex'] ), !empty( $q['case'] ), !empty( $q['word'] ) );
        $max = max( 1, min( 5000, isset( $q['max'] ) ? (int)$q['max'] : 1000 ) );
        $include = isset( $q['include'] ) ? trim( (string)$q['include'] ) : '';
        $exclude = isset( $q['exclude'] ) ? trim( (string)$q['exclude'] ) : '';
        $folder = isset( $q['folder'] ) ? expCodeWorkspace::normalize( (string)$q['folder'] ) : '';
        // the designs, settings and extensions first, then the rest of the installation (each folder searched once)
        // default: the roots without the installation as a whole (the designs, settings and extensions); "everywhere"
        // adds the rest of the installation
        $starts = $folder !== '' ? array( $folder ) : array_values( array_unique( array_column( $this->workspace->roots(), 'path' ) ) );
        if ( $folder === '' && empty( $q['everywhere'] ) && count( $starts ) > 1 )
            $starts = array_values( array_filter( $starts, 'strlen' ) );
        usort( $starts, function ( $a, $b ) { return ( $a === '' ) - ( $b === '' ); } );
        $seen = array();
        $files = array();
        $total = 0;
        $complete = true;
        $deadline = microtime( true ) + ( isset( $q['seconds'] ) ? min( 30.0, (float)$q['seconds'] ) : 10.0 );
        $root = $this->workspace->root();
        $queue = $starts;
        // plain text: GNU grep finds the candidate files fast; the matches themselves are taken in PHP below
        $candidates = empty( $q['regex'] ) ? $this->grepCandidates( $query, empty( $q['case'] ), $starts ) : null;
        if ( $candidates !== null )
        {
            // the time budget is for reading the candidates, after grep
            $deadline = microtime( true ) + ( isset( $q['seconds'] ) ? min( 30.0, (float)$q['seconds'] ) : 10.0 );
            $queue = array();
            foreach ( $candidates as $rel )
            {
                if ( microtime( true ) > $deadline || $total >= $max )
                {
                    $complete = false;
                    break;
                }
                $this->searchFile( $rel, $re, $include, $exclude, $files, $total, $max );
            }
            return array( 'files' => $files, 'total' => $total, 'complete' => $complete && !$this->grepStopped, 'engine' => 'grep' );
        }
        while ( $queue )
        {
            $dir = array_shift( $queue );
            if ( isset( $seen[$dir] ) )
                continue;
            $seen[$dir] = true;
            $names = @scandir( $dir === '' ? $root : $root . '/' . $dir );
            if ( !$names )
                continue;
            foreach ( $names as $name )
            {
                if ( $name === '.' || $name === '..' )
                    continue;
                if ( microtime( true ) > $deadline || $total >= $max )
                {
                    $complete = false;
                    break 2;
                }
                $rel = $dir === '' ? $name : $dir . '/' . $name;
                if ( $this->workspace->isExcluded( $rel ) )
                    continue;
                $abs = $root . '/' . $rel;
                if ( is_dir( $abs ) )
                {
                    if ( !isset( $seen[$rel] ) )
                        $queue[] = $rel;
                    continue;
                }
                $this->searchFile( $rel, $re, $include, $exclude, $files, $total, $max );
            }
        }
        return array( 'files' => $files, 'total' => $total, 'complete' => $complete, 'engine' => 'php' );
    }

    /** One file: its matches added to $files (masked lines) */
    protected function searchFile( $rel, $re, $include, $exclude, array &$files, &$total, $max )
    {
        if ( $this->workspace->isExcluded( $rel ) )
            return;
        if ( $include !== '' && !self::globMatch( $include, $rel ) )
            return;
        if ( $exclude !== '' && self::globMatch( $exclude, $rel ) )
            return;
        $abs = $this->workspace->root() . '/' . $rel;
        $size = @filesize( $abs );
        if ( !$size || $size > $this->workspace->settings()['large'] || !call_user_func( $this->allowed, $rel ) )
            return;
        $text = @file_get_contents( $abs );
        if ( $text === false || strpos( substr( $text, 0, 8000 ), "\0" ) !== false || !preg_match( $re, $text ) )
            return;
        $masked = $this->secrets->mask( $text, $rel )['text'];
        $matches = array();
        foreach ( preg_split( '/\n/', $masked ) as $i => $line )
        {
            if ( preg_match_all( $re, $line, $m, PREG_OFFSET_CAPTURE ) )
                foreach ( $m[0] as $hit )
                {
                    $matches[] = array( 'line' => $i + 1, 'column' => mb_strlen( substr( $line, 0, $hit[1] ), 'UTF-8' ) + 1,
                                        'length' => mb_strlen( $hit[0], 'UTF-8' ), 'text' => mb_substr( $line, 0, 240, 'UTF-8' ) );
                    $total++;
                    if ( $total >= $max )
                        break 2;
                }
        }
        if ( $matches )
            $files[] = array( 'path' => $rel, 'matches' => $matches );
    }

    /**
     * The files that contain a text, by GNU grep (fixed string, binary files skipped, excluded folders left out,
     * symbolic links followed only for the folders searched): paths relative to the installation, or null without grep.
     */
    protected function grepCandidates( $query, $ignoreCase, array $starts )
    {
        $settings = $this->workspace->settings();
        $cmd = array( 'grep', '-r', '-I', '-l', '-F' );
        if ( $ignoreCase )
            $cmd[] = '-i';
        foreach ( array_merge( $settings['excluded_paths'], $settings['excluded_segments'] ) as $x )
            $cmd[] = '--exclude-dir=' . $x;
        $cmd[] = '-e';
        $cmd[] = (string)$query;
        $cmd[] = '--';
        foreach ( in_array( '', $starts, true ) ? array( '' ) : $starts as $s )
            $cmd[] = $s === '' ? '.' : $s;
        $r = expCodePublisher::runCommand( $cmd, 45, $this->workspace->root() );
        $this->grepStopped = strpos( $r['out'], '(stopped after' ) !== false;
        // 0: found, 1: nothing found; 2: an error (a broken link counts) still lists what was found; stopped: what it
        // found until then
        if ( $r['code'] === 127 || ( $r['code'] > 2 && !$this->grepStopped ) )
            return null;
        $out = array();
        foreach ( preg_split( '/\r?\n/', $r['out'] ) as $line )
        {
            $line = preg_replace( '#^\./#', '', trim( $line ) );
            if ( $line === '' || strpos( $line, 'grep:' ) === 0 )
                continue;
            $out[$line] = true;
        }
        return array_keys( $out );
    }

    /** A glob list (comma separated, * and ** and ?) against a path */
    public static function globMatch( $globs, $path )
    {
        foreach ( preg_split( '/\s*,\s*/', (string)$globs, -1, PREG_SPLIT_NO_EMPTY ) as $g )
        {
            $re = '#^' . strtr( preg_quote( $g, '#' ), array( '\*\*' => '.*', '\*' => '[^/]*', '\?' => '.' ) ) . '$#';
            if ( preg_match( $re, $path ) || ( strpos( $g, '/' ) === false && preg_match( $re, basename( $path ) ) ) )
                return true;
        }
        return false;
    }

    /**
     * The text of a file with the matches replaced; a masked secret is never replaced.
     *
     * @param string $text the file as the browser sees it (masked)
     * @param string $re
     * @param string $replacement ($1 ... for a regular expression)
     * @param bool $regex
     * @return array text, count
     */
    public static function replaceIn( $text, $re, $replacement, $regex )
    {
        $count = 0;
        $out = preg_replace_callback( $re, function ( $m ) use ( $replacement, $regex, &$count ) {
            if ( strpos( $m[0], expCodeSecrets::MASK ) !== false )
                return $m[0];
            $count++;
            if ( !$regex )
                return $replacement;
            return preg_replace_callback( '/\$(\d+)|\\\\(\d+)/', function ( $g ) use ( $m ) {
                $n = (int)( $g[1] !== '' ? $g[1] : $g[2] );
                return isset( $m[$n] ) ? $m[$n] : '';
            }, $replacement );
        }, $text );
        return array( 'text' => $out, 'count' => $count );
    }
}
