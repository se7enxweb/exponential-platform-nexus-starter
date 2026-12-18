<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

/**
 * Sends the purge requests the drivers build, with a connect timeout, a total timeout and retries on
 * network errors and 5xx answers. In dry-run mode nothing is sent: every request is only recorded.
 *
 * A request is an array: method, url, headers (list of "Name: value"), body (string or null) and
 * optionally label (what the request purges, for the log).
 */
class expProxyPurgeHttp
{
    private $timeout;
    private $connectTimeout;
    private $retries;
    private $retryDelayMs;
    private $verifyTls;
    private $dryRun;
    /** @var callable|null replaces curl, for the tests: function( array $request ) returning array( status, body, error ) */
    private $transport;

    public function __construct( array $options = array() )
    {
        $this->timeout = isset( $options['timeout'] ) ? max( 1, (int)$options['timeout'] ) : 3;
        $this->connectTimeout = isset( $options['connect_timeout'] ) ? max( 1, (int)$options['connect_timeout'] ) : 2;
        $this->retries = isset( $options['retries'] ) ? max( 0, (int)$options['retries'] ) : 2;
        $this->retryDelayMs = isset( $options['retry_delay_ms'] ) ? max( 0, (int)$options['retry_delay_ms'] ) : 200;
        $this->verifyTls = !isset( $options['verify_tls'] ) || $options['verify_tls'];
        $this->dryRun = !empty( $options['dry_run'] );
        $this->transport = isset( $options['transport'] ) && is_callable( $options['transport'] ) ? $options['transport'] : null;
    }

    public static function fromIni( $dryRun = false )
    {
        $ini = eZINI::instance( 'exp_proxy_purge.ini' );
        $get = function ( $name, $default ) use ( $ini ) {
            return $ini->hasVariable( 'HttpSettings', $name ) ? $ini->variable( 'HttpSettings', $name ) : $default;
        };
        return new self( array(
            'timeout' => $get( 'Timeout', 3 ),
            'connect_timeout' => $get( 'ConnectTimeout', 2 ),
            'retries' => $get( 'Retries', 2 ),
            'retry_delay_ms' => $get( 'RetryDelayMs', 200 ),
            'verify_tls' => $get( 'VerifyTLS', 'enabled' ) !== 'disabled',
            'dry_run' => $dryRun,
        ) );
    }

    public function isDryRun()
    {
        return $this->dryRun;
    }

    /**
     * Sends one request (with retries).
     *
     * @return array ok (bool), status (int, 0 = no answer), attempts, error, dry_run, request (redacted)
     */
    public function send( array $request )
    {
        $result = array( 'ok' => false, 'status' => 0, 'attempts' => 0, 'error' => '', 'dry_run' => $this->dryRun,
                         'request' => self::redact( $request ) );
        if ( $this->dryRun )
        {
            $result['ok'] = true;
            return $result;
        }
        $attempts = 1 + $this->retries;
        for ( $i = 1; $i <= $attempts; $i++ )
        {
            $result['attempts'] = $i;
            list( $status, $body, $error ) = $this->transport ? call_user_func( $this->transport, $request ) : $this->curl( $request );
            $result['status'] = (int)$status;
            $result['error'] = (string)$error;
            $result['body'] = substr( (string)$body, 0, 500 );
            // 2xx is done; a 404 for a URL purge means "nothing cached", which is done too. 4xx other than
            // that will not change by asking again (a wrong token, a refused method), so only network errors,
            // 429 and 5xx are retried.
            if ( $status >= 200 && $status < 300 || $status === 404 && empty( $request['strict'] ) )
            {
                $result['ok'] = true;
                return $result;
            }
            if ( $status >= 400 && $status < 500 && $status !== 429 )
                return $result;
            if ( $i < $attempts && $this->retryDelayMs > 0 )
                usleep( $this->retryDelayMs * 1000 * $i );
        }
        return $result;
    }

    private function curl( array $request )
    {
        if ( !function_exists( 'curl_init' ) )
            return array( 0, '', 'the PHP curl extension is missing' );
        $ch = curl_init( $request['url'] );
        curl_setopt_array( $ch, array(
            CURLOPT_CUSTOMREQUEST => strtoupper( $request['method'] ),
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HEADER => false,
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_CONNECTTIMEOUT => $this->connectTimeout,
            CURLOPT_TIMEOUT => $this->timeout,
            CURLOPT_SSL_VERIFYPEER => $this->verifyTls,
            CURLOPT_SSL_VERIFYHOST => $this->verifyTls ? 2 : 0,
            CURLOPT_HTTPHEADER => isset( $request['headers'] ) ? array_values( (array)$request['headers'] ) : array(),
            CURLOPT_USERAGENT => 'exp_proxy_purge/1.0',
        ) );
        if ( isset( $request['body'] ) && $request['body'] !== null )
            curl_setopt( $ch, CURLOPT_POSTFIELDS, (string)$request['body'] );
        if ( strtoupper( $request['method'] ) === 'HEAD' )
            curl_setopt( $ch, CURLOPT_NOBODY, true );
        $body = curl_exec( $ch );
        $status = (int)curl_getinfo( $ch, CURLINFO_RESPONSE_CODE );
        $error = $body === false ? curl_error( $ch ) : '';
        curl_close( $ch );
        return array( $status, $body === false ? '' : $body, $error );
    }

    /** The request with secrets hidden: Authorization and any header named like a token, key or secret. */
    public static function redact( array $request )
    {
        $headers = array();
        foreach ( isset( $request['headers'] ) ? (array)$request['headers'] : array() as $header )
        {
            $pos = strpos( $header, ':' );
            $name = $pos === false ? $header : substr( $header, 0, $pos );
            $headers[] = preg_match( '/authorization|token|secret|key|password/i', $name ) && stripos( $name, 'xkey' ) === false
                ? $name . ': ***' : $header;
        }
        $request['headers'] = $headers;
        return $request;
    }
}
