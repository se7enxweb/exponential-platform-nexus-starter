<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

/**
 * A purge driver: turns a batch into the requests one kind of proxy or CDN understands.
 *
 * A driver is configured by one group of exp_proxy_purge.ini, [Driver_<name>], whose Type names the
 * class ([DriverSettings] Types[<type>]=<class>). A driver of your own extends this class, implements
 * requests() (and, when it does not speak HTTP, send()), and is added to Types[].
 */
abstract class expProxyPurgeDriver
{
    /** @var string the name of the INI group without "Driver_" */
    protected $name;
    /** @var array the settings of the group */
    protected $settings;
    /** @var string the response header the pages carry their tags in ('' none) */
    protected $tagHeader;

    public function __construct( $name, array $settings, $tagHeader = '' )
    {
        $this->name = (string)$name;
        $this->settings = $settings;
        $this->tagHeader = (string)$tagHeader;
    }

    public function name()
    {
        return $this->name;
    }

    public function type()
    {
        return isset( $this->settings['Type'] ) ? (string)$this->settings['Type'] : '';
    }

    /** A setting of the group, or $default. */
    protected function setting( $name, $default = '' )
    {
        return isset( $this->settings[$name] ) && $this->settings[$name] !== '' ? $this->settings[$name] : $default;
    }

    /** A list setting (Name[]), without empty entries. */
    protected function listSetting( $name )
    {
        $value = isset( $this->settings[$name] ) ? (array)$this->settings[$name] : array();
        return array_values( array_filter( array_map( 'trim', $value ), 'strlen' ) );
    }

    protected function enabled( $name, $default = false )
    {
        if ( !isset( $this->settings[$name] ) || $this->settings[$name] === '' )
            return $default;
        return in_array( strtolower( (string)$this->settings[$name] ), array( 'enabled', 'true', '1', 'yes' ), true );
    }

    /**
     * Whether this driver may send now. A driver that runs a local command answers false in a web
     * request, so its part of the batch is queued for the cron part.
     */
    public function canSendNow()
    {
        return true;
    }

    /**
     * The HTTP requests for a batch.
     *
     * @return array[] each: method, url, headers, body, label
     */
    abstract public function requests( expProxyPurgeBatch $batch );

    /**
     * Sends a batch. The default sends every request of requests() through $http.
     *
     * @return array[] one result per request (expProxyPurgeHttp::send())
     */
    public function send( expProxyPurgeBatch $batch, expProxyPurgeHttp $http )
    {
        $results = array();
        foreach ( $this->requests( $batch ) as $request )
            $results[] = $http->send( $request );
        return $results;
    }

    /**
     * Problems with the settings, for the status page and "test": a list of sentences, empty when fine.
     *
     * @return string[]
     */
    public function check()
    {
        return array();
    }

    /** @var callable whether this process may read a file (is_readable; replaced by the tests, which run as root) */
    public static $readable = 'is_readable';

    /** @var string[] information lines of the last check() (not problems), for the status page */
    protected $notes = array();

    /** Information lines of the last check(): what is fine but worth knowing (not a problem). */
    public function notes()
    {
        return $this->notes;
    }

    /**
     * Checks a secret file of a setting and adds a problem, or an information line instead where the file is fine for
     * the process that uses it: in queue mode (expProxyPurge::queuesWebSends()) the sends of a web request are queued
     * and made by the queue runner (a cron part or timer, often as root), so a file that exists but that this process
     * (the web server's user, showing the status page) may not read is expected. A missing file is always a problem.
     *
     * @param string $setting the setting naming the file (TokenFile, AuthHeaderValueFile)
     * @param string[] $problems
     * @param string $suffix added to a problem
     */
    protected function secretCheck( $setting, array &$problems, $suffix = '' )
    {
        $path = (string)$this->setting( $setting );
        $readable = $path !== '' && call_user_func( self::$readable, $path );
        if ( $readable )
        {
            self::readSecretFile( $path, $error );
            if ( $error === '' )
                return;
        }
        if ( $path !== '' && @file_exists( $path ) && !$readable && expProxyPurge::queuesWebSends( $this ) )
        {
            $this->notes[] = $setting . ': token read by the queue runner (' . $path . ' is not readable by this process; the sends of web requests are queued)';
            return;
        }
        if ( !$readable )
        {
            self::readSecretFile( $path, $error );
            if ( $error === '' )
                $error = 'the file ' . $path . ' cannot be read by this process';
        }
        $problems[] = $setting . ': ' . $error . $suffix;
    }

    /** The settings shown on the status page; secrets never (file paths only). */
    public function describe()
    {
        $out = array();
        foreach ( $this->settings as $key => $value )
            $out[$key] = is_array( $value ) ? implode( ', ', $value ) : (string)$value;
        return $out;
    }

    /**
     * Reads a secret from a file: the file must exist, be readable and be readable by its owner only
     * (mode 0600 or 0400), so a token is never kept in an INI file the web server could serve or a
     * settings dump could show.
     *
     * @param string $path
     * @param string $error set to the reason when null is returned
     * @return string|null
     */
    public static function readSecretFile( $path, &$error = '' )
    {
        $error = '';
        $path = (string)$path;
        if ( $path === '' )
        {
            $error = 'no file is set';
            return null;
        }
        if ( !is_file( $path ) || !is_readable( $path ) )
        {
            $error = 'the file ' . $path . ' does not exist or cannot be read by this process';
            return null;
        }
        clearstatcache( true, $path );
        $perms = fileperms( $path );
        if ( $perms !== false && ( $perms & 0077 ) !== 0 )
        {
            $error = sprintf( 'the file %s has mode %04o; give it 0600 (chmod 600) so only its owner can read it', $path, $perms & 0777 );
            return null;
        }
        $value = trim( (string)file_get_contents( $path ) );
        if ( $value === '' )
        {
            $error = 'the file ' . $path . ' is empty';
            return null;
        }
        return $value;
    }

    /** The header line for an auth header whose value is in a 0600 file (AuthHeaderName, AuthHeaderValueFile), or null. */
    protected function authHeader( &$error = '' )
    {
        $error = '';
        $name = trim( (string)$this->setting( 'AuthHeaderName' ) );
        if ( $name === '' )
            return null;
        $value = self::readSecretFile( $this->setting( 'AuthHeaderValueFile' ), $error );
        return $value === null ? null : $name . ': ' . $value;
    }

    /** Fills {name} placeholders; every value is URL-encoded unless listed in $raw. */
    public static function fill( $template, array $values, array $raw = array() )
    {
        $replace = array();
        foreach ( $values as $key => $value )
            $replace['{' . $key . '}'] = in_array( $key, $raw, true ) ? (string)$value : rawurlencode( (string)$value );
        return strtr( (string)$template, $replace );
    }

    /** Splits a list into chunks of at most $size (a size below 1 means one chunk). */
    protected static function chunks( array $items, $size )
    {
        $size = (int)$size;
        return $size > 0 ? array_chunk( $items, $size ) : ( $items ? array( $items ) : array() );
    }
}
