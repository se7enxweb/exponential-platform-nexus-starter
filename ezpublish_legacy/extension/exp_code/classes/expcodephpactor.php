<?php
/**
 * File containing the expCodePhpactor class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * PHP language intelligence through Phpactor (MIT; ./console exp:code:install phpactor): one language-server
 * conversation per request over its standard input and output (initialize, the open document, the question,
 * shutdown), answered as completion items, hover text or a definition's file and line. Slower than a resident server,
 * but it needs no process between requests and works on every host; the time limit is 20 seconds.
 */
class expCodePhpactor
{
    /** @return string|null the installed phpactor.phar */
    public static function path()
    {
        $state = expCodeInstaller::state();
        return $state['phpactor']['path'];
    }

    /**
     * @param string $op completion | hover | definition
     * @param string $root the installation
     * @param string $path relative to it
     * @param string $content the editor's text
     * @param int $line 1-based
     * @param int $column 1-based
     * @return array items | contents | location (path, line)
     * @throws expCodeException 503 without phpactor, 504 on time-out
     */
    public static function ask( $op, $root, $path, $content, $line, $column )
    {
        $phar = self::path();
        if ( !$phar )
            throw new expCodeException( 503, 'Phpactor is not installed: ./console exp:code:install phpactor --apply' );
        $methods = array( 'completion' => 'textDocument/completion', 'hover' => 'textDocument/hover', 'definition' => 'textDocument/definition' );
        if ( !isset( $methods[$op] ) )
            throw new expCodeException( 400, 'Unknown action.' );
        $home = dirname( $phar ) . '/home';
        if ( !is_dir( $home ) )
            eZDir::mkdir( $home, false, true );
        $proc = @proc_open( array( expCodePublisher::phpBinary(), '-d', 'memory_limit=1G', $phar, 'language-server' ),
                            array( 0 => array( 'pipe', 'r' ), 1 => array( 'pipe', 'w' ), 2 => array( 'file', $home . '/stderr.log', 'a' ) ), $pipes, $root,
                            array( 'HOME' => $home, 'PATH' => '/usr/local/bin:/usr/bin:/bin', 'XDG_CACHE_HOME' => $home . '/cache' ) );
        if ( !is_resource( $proc ) )
            throw new expCodeException( 503, 'Phpactor could not start.' );
        stream_set_blocking( $pipes[1], false );
        $uri = 'file://' . $root . '/' . $path;
        $deadline = microtime( true ) + 20;
        $buf = '';
        $send = function ( array $msg ) use ( $pipes ) {
            $json = json_encode( $msg + array( 'jsonrpc' => '2.0' ), JSON_UNESCAPED_SLASHES );
            fwrite( $pipes[0], 'Content-Length: ' . strlen( $json ) . "\r\n\r\n" . $json );
        };
        $wait = function ( $id ) use ( $pipes, &$buf, $deadline ) {
            while ( microtime( true ) < $deadline )
            {
                $chunk = fread( $pipes[1], 65536 );
                if ( $chunk !== false && $chunk !== '' )
                    $buf .= $chunk;
                while ( preg_match( '/^((?:[^\r\n]+\r\n)+)\r\n/', $buf, $m ) && preg_match( '/(?:^|\n)Content-Length: *(\d+)/i', $m[1], $l ) )
                {
                    $len = (int)$l[1];
                    if ( strlen( $buf ) < strlen( $m[0] ) + $len )
                        break;
                    $body = substr( $buf, strlen( $m[0] ), $len );
                    $buf = (string)substr( $buf, strlen( $m[0] ) + $len );
                    $msg = json_decode( $body, true );
                    if ( is_array( $msg ) && isset( $msg['id'] ) && $msg['id'] === $id && !isset( $msg['method'] ) )
                        return $msg;
                }
                if ( $chunk === '' || $chunk === false )
                    usleep( 20000 );
            }
            return null;
        };
        $send( array( 'id' => 1, 'method' => 'initialize', 'params' => array( 'processId' => getmypid(), 'rootUri' => 'file://' . $root,
                                                                            'capabilities' => new stdClass() ) ) );
        $result = null;
        if ( $wait( 1 ) )
        {
            // no "initialized": on it Phpactor starts its workspace indexer, which a one-question conversation does
            // not need and which keeps it busy for longer than the time limit on a large installation
            $send( array( 'method' => 'textDocument/didOpen', 'params' => array( 'textDocument' => array( 'uri' => $uri, 'languageId' => 'php', 'version' => 1, 'text' => (string)$content ) ) ) );
            $send( array( 'id' => 2, 'method' => $methods[$op], 'params' => array( 'textDocument' => array( 'uri' => $uri ),
                                                                                  'position' => array( 'line' => max( 0, (int)$line - 1 ), 'character' => max( 0, (int)$column - 1 ) ) ) ) );
            $result = $wait( 2 );
            $send( array( 'id' => 3, 'method' => 'shutdown' ) );
            $wait( 3 );
            $send( array( 'method' => 'exit' ) );
        }
        @fclose( $pipes[0] );
        @fclose( $pipes[1] );
        $status = proc_get_status( $proc );
        if ( $status['running'] )
            proc_terminate( $proc );
        proc_close( $proc );
        if ( $result === null )
            throw new expCodeException( 504, 'Phpactor did not answer in time.' );
        return self::shape( $op, isset( $result['result'] ) ? $result['result'] : null, $root );
    }

    /** The answer in the workbench's shapes */
    public static function shape( $op, $r, $root )
    {
        if ( $op === 'completion' )
        {
            $items = isset( $r['items'] ) ? $r['items'] : ( is_array( $r ) ? $r : array() );
            $out = array();
            foreach ( array_slice( $items, 0, 200 ) as $i )
                $out[] = array( 'label' => (string)( $i['label'] ?? '' ), 'detail' => (string)( $i['detail'] ?? '' ), 'kind' => (int)( $i['kind'] ?? 1 ),
                                'insertText' => (string)( $i['insertText'] ?? ( $i['textEdit']['newText'] ?? ( $i['label'] ?? '' ) ) ) );
            return array( 'items' => $out );
        }
        if ( $op === 'hover' )
        {
            $c = $r['contents'] ?? '';
            $text = is_array( $c ) ? ( $c['value'] ?? implode( "\n\n", array_map( function ( $x ) { return is_array( $x ) ? ( $x['value'] ?? '' ) : (string)$x; }, $c ) ) ) : (string)$c;
            return array( 'contents' => $text );
        }
        $loc = isset( $r['uri'] ) ? $r : ( is_array( $r ) && isset( $r[0]['uri'] ) ? $r[0] : null );
        if ( !$loc )
            return array( 'location' => null );
        $file = preg_replace( '#^file://#', '', (string)$loc['uri'] );
        return array( 'location' => array( 'path' => strpos( $file, $root . '/' ) === 0 ? substr( $file, strlen( $root ) + 1 ) : null,
                                           'line' => (int)( $loc['range']['start']['line'] ?? 0 ) + 1 ) );
    }
}
