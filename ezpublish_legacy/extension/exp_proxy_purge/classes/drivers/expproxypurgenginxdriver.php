<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

/**
 * nginx proxy_cache (and fastcgi_cache). nginx keys its cache by URL, so this driver purges URLs and
 * prefixes; tags are ignored (nginx cannot look them up). Mode:
 *   purge   - the cache purge module (proxy_cache_purge): PurgeMethod (PURGE, or GET for a separate
 *             purge location) to <server><PurgeLocation><path> with the page's Host. A prefix is sent
 *             as <path>* for module builds that accept a trailing wildcard (PrefixWildcard=enabled).
 *   refresh - stock nginx without the module: a GET for the page with RefreshHeader set, which a
 *             "proxy_cache_bypass $http_x_exp_refresh;" line (allowed for the purging host only) turns
 *             into a fetch that replaces the cached copy.
 *   command - a local command per URL (Command) and per host for everything (AllCommand), for a cache
 *             managed by a tool on the same server (a microcache whose files only root may remove).
 *             Commands never run inside a web request: there the batch is queued for the cron part.
 */
class expProxyPurgeNginxDriver extends expProxyPurgeDriver
{
    /** @var callable|null replaces proc_open, for the tests */
    public $runner;

    private function mode()
    {
        return strtolower( $this->setting( 'Mode', 'purge' ) );
    }

    public function canSendNow()
    {
        return $this->mode() !== 'command' || !expProxyPurge::isWebRequest();
    }

    public function requests( expProxyPurgeBatch $batch )
    {
        $mode = $this->mode();
        $requests = array();
        if ( $mode === 'command' )
        {
            foreach ( $this->commands( $batch ) as $command )
                $requests[] = array( 'method' => 'EXEC', 'url' => $command, 'headers' => array(), 'body' => null, 'label' => 'command' );
            return $requests;
        }
        $auth = $this->authHeader();
        $base = $auth !== null ? array( $auth ) : array();
        $items = array();
        foreach ( $batch->urls() as $url )
            $items[] = array( $url, '' );
        foreach ( $batch->prefixes() as $prefix )
        {
            if ( $mode === 'purge' && $this->enabled( 'PrefixWildcard', false ) )
                $items[] = array( $prefix, '*' );
        }
        foreach ( $this->listSetting( 'Servers' ) as $server )
        {
            $server = rtrim( $server, '/' );
            foreach ( $items as $item )
            {
                list( $url, $suffix ) = $item;
                $parts = parse_url( $url );
                $path = ( isset( $parts['path'] ) ? $parts['path'] : '/' ) . ( isset( $parts['query'] ) ? '?' . $parts['query'] : '' ) . $suffix;
                if ( $mode === 'refresh' )
                {
                    $requests[] = array( 'method' => 'GET', 'url' => $server . $path,
                        'headers' => array_merge( $base, array( 'Host: ' . $parts['host'], $this->setting( 'RefreshHeader', 'X-Exp-Refresh' ) . ': 1' ) ),
                        'body' => null, 'label' => 'refresh ' . $url );
                }
                else
                {
                    $requests[] = array( 'method' => $this->setting( 'PurgeMethod', 'PURGE' ),
                        'url' => $server . rtrim( (string)$this->setting( 'PurgeLocation', '' ), '/' ) . $path,
                        'headers' => array_merge( $base, array( 'Host: ' . $parts['host'] ) ),
                        'body' => null, 'label' => 'purge ' . $url . $suffix );
                }
            }
        }
        return $requests;
    }

    /** The shell commands for a batch, every placeholder value quoted. */
    public function commands( expProxyPurgeBatch $batch )
    {
        $commands = array();
        $all = trim( (string)$this->setting( 'AllCommand' ) );
        if ( $batch->isAll() && $all !== '' )
        {
            foreach ( $this->hosts( $batch ) as $host )
                $commands[] = self::fillShell( $all, array( 'host' => $host, 'path' => '/', 'url' => 'https://' . $host . '/' ) );
        }
        $command = trim( (string)$this->setting( 'Command' ) );
        if ( $command !== '' )
        {
            foreach ( array_merge( $batch->urls(), $batch->prefixes() ) as $url )
            {
                $parts = parse_url( $url );
                $path = ( isset( $parts['path'] ) ? $parts['path'] : '/' ) . ( isset( $parts['query'] ) ? '?' . $parts['query'] : '' );
                $commands[] = self::fillShell( $command, array( 'host' => $parts['host'], 'path' => $path, 'url' => $url ) );
            }
        }
        return array_values( array_unique( $commands ) );
    }

    private function hosts( expProxyPurgeBatch $batch )
    {
        $hosts = array();
        foreach ( array_merge( $batch->urls(), $batch->prefixes(), expProxyPurge::siteUrls() ) as $url )
        {
            $host = parse_url( $url, PHP_URL_HOST );
            if ( $host )
                $hosts[strtolower( $host )] = true;
        }
        return array_keys( $hosts );
    }

    public static function fillShell( $template, array $values )
    {
        $replace = array();
        foreach ( $values as $key => $value )
            $replace['{' . $key . '}'] = escapeshellarg( (string)$value );
        return strtr( (string)$template, $replace );
    }

    public function send( expProxyPurgeBatch $batch, expProxyPurgeHttp $http )
    {
        if ( $this->mode() !== 'command' )
            return parent::send( $batch, $http );
        $results = array();
        $timeout = max( 1, (int)$this->setting( 'CommandTimeout', 20 ) );
        foreach ( $this->commands( $batch ) as $command )
        {
            $result = array( 'ok' => false, 'status' => 0, 'attempts' => 1, 'error' => '', 'dry_run' => $http->isDryRun(),
                             'request' => array( 'method' => 'EXEC', 'url' => $command, 'headers' => array(), 'body' => null, 'label' => 'command' ) );
            if ( $http->isDryRun() )
            {
                $result['ok'] = true;
            }
            else
            {
                list( $exit, $output ) = $this->runner ? call_user_func( $this->runner, $command ) : self::run( $command, $timeout );
                $result['status'] = (int)$exit;
                $result['ok'] = (int)$exit === 0;
                $result['body'] = substr( trim( (string)$output ), 0, 500 );
                if ( !$result['ok'] )
                    $result['error'] = 'exit ' . (int)$exit;
            }
            $results[] = $result;
        }
        return $results;
    }

    /** Runs a command with a time limit; returns array( exit code, output ). */
    private static function run( $command, $timeout )
    {
        $process = proc_open( $command, array( 0 => array( 'pipe', 'r' ), 1 => array( 'pipe', 'w' ), 2 => array( 'pipe', 'w' ) ), $pipes );
        if ( !is_resource( $process ) )
            return array( 127, 'could not start the command' );
        fclose( $pipes[0] );
        stream_set_blocking( $pipes[1], false );
        stream_set_blocking( $pipes[2], false );
        $output = '';
        $end = microtime( true ) + $timeout;
        while ( true )
        {
            $output .= stream_get_contents( $pipes[1] ) . stream_get_contents( $pipes[2] );
            $status = proc_get_status( $process );
            if ( !$status['running'] )
            {
                $output .= stream_get_contents( $pipes[1] ) . stream_get_contents( $pipes[2] );
                fclose( $pipes[1] );
                fclose( $pipes[2] );
                proc_close( $process );
                return array( $status['exitcode'], $output );
            }
            if ( microtime( true ) > $end )
            {
                proc_terminate( $process );
                fclose( $pipes[1] );
                fclose( $pipes[2] );
                proc_close( $process );
                return array( 124, $output . ' (timed out)' );
            }
            usleep( 50000 );
        }
    }

    public function check()
    {
        $problems = array();
        $mode = $this->mode();
        if ( !in_array( $mode, array( 'purge', 'refresh', 'command' ), true ) )
            $problems[] = 'Mode must be purge, refresh or command';
        if ( $mode !== 'command' && !$this->listSetting( 'Servers' ) )
            $problems[] = 'Servers[] is empty: give the nginx address that answers purges, e.g. http://127.0.0.1';
        if ( $mode === 'command' && trim( (string)$this->setting( 'Command' ) ) === '' )
            $problems[] = 'Mode=command needs Command, e.g. Command=/usr/local/bin/purge-page {host} {path}';
        return $problems;
    }
}
