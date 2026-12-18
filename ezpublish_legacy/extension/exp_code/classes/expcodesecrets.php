<?php
/**
 * File containing the expCodeSecrets class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * Secret values in files: the secret files of code.ini [SecretSettings] SecretFiles[] (settings/override,
 * config.php, .env ...) and, in any INI, PHP or environment file, the value of a setting, define() or array key whose
 * name matches SecretKeyPattern. The editor, its drafts, search and diffs only ever see them masked (MASK); a publish
 * puts the real values back for every value still masked (unmask()), so a masked file can be edited without its
 * secrets ever reaching the browser. One value is revealed at a time (reveal()), with the secrets policy, after
 * "Verify it's you", and recorded to the audit.
 */
class expCodeSecrets
{
    const MASK = '••••••••';

    /** @var string[] */
    protected $filePatterns;
    /** @var string */
    protected $keyPattern;

    /**
     * @param string[]|null $filePatterns
     * @param string|null $keyPattern a regular expression without delimiters
     */
    public function __construct( array $filePatterns = null, $keyPattern = null )
    {
        if ( $filePatterns === null || $keyPattern === null )
        {
            $ini = eZINI::instance( 'code.ini' );
            if ( $filePatterns === null )
                $filePatterns = (array)$ini->variable( 'SecretSettings', 'SecretFiles' );
            if ( $keyPattern === null )
                $keyPattern = (string)$ini->variable( 'SecretSettings', 'SecretKeyPattern' );
        }
        $this->filePatterns = array_values( array_filter( $filePatterns, 'strlen' ) );
        $this->keyPattern = $keyPattern !== '' ? $keyPattern : '(pass(word|wd)?|secret|token|api_?key|private_?key|client_?secret|salt|dsn|credential)';
    }

    /**
     * @param string $path normalized
     * @return bool
     */
    public function isSecretFile( $path )
    {
        foreach ( $this->filePatterns as $pattern )
            if ( @preg_match( $pattern, $path ) === 1 )
                return true;
        return false;
    }

    /**
     * @param string $name
     * @return bool
     */
    public function isSecretKey( $name )
    {
        return preg_match( '/' . str_replace( '/', '\/', $this->keyPattern ) . '/i', (string)$name ) === 1;
    }

    /** Whether values in a file of this name are looked at. */
    public static function scanned( $path )
    {
        $lang = expCodeWorkspace::language( $path );
        return in_array( $lang, array( 'ini', 'php', 'yaml', 'json' ), true ) || substr( (string)$path, -4 ) === '.dba';
    }

    /**
     * Every secret value of a text: line (1-based), key, offset and length of the value in the text.
     *
     * @param string $text
     * @param string $path
     * @return array[]
     */
    public function find( $text, $path )
    {
        if ( !self::scanned( $path ) )
            return array();
        $found = array();
        $offset = 0;
        foreach ( preg_split( '/(?<=\n)/', (string)$text ) as $i => $line )
        {
            foreach ( $this->valuesOfLine( $line ) as $v )
                $found[] = array( 'line' => $i + 1, 'key' => $v['key'], 'offset' => $offset + $v['offset'], 'length' => $v['length'] );
            $offset += strlen( $line );
        }
        return $found;
    }

    /**
     * The secret values of one line: key, offset, length (bytes, within the line). Empty values are not secret.
     *
     * @param string $line
     * @return array[]
     */
    protected function valuesOfLine( $line )
    {
        $values = array();
        // PHP: define( 'NAME', 'value' ) and 'name' => 'value'
        $php = false;
        if ( preg_match_all( '/(?:define\s*\(\s*([\'"])([A-Za-z0-9_.\-]+)\1\s*,\s*|([\'"])([A-Za-z0-9_.\-]+)\3\s*=>\s*)([\'"])((?:\\\\.|(?!\5).)*)\5/', $line, $m, PREG_SET_ORDER | PREG_OFFSET_CAPTURE ) )
        {
            $php = true;
            foreach ( $m as $match )
            {
                $key = $match[2][0] !== '' ? $match[2][0] : $match[4][0];
                if ( $match[6][0] !== '' && $this->isSecretKey( $key ) )
                    $values[] = array( 'key' => $key, 'offset' => $match[6][1], 'length' => strlen( $match[6][0] ) );
            }
        }
        // PHP: const NAME = 'value' (also typed class constants), $name = and ->name = 'value' (variables, properties)
        if ( preg_match_all( '/(?:\bconst\s+(?:[A-Za-z_\\\\?|]+\s+)?([A-Za-z0-9_]+)|(?:\$|->)([A-Za-z0-9_]+))\s*=\s*([\'"])((?:\\\\.|(?!\3).)*)\3/', $line, $m, PREG_SET_ORDER | PREG_OFFSET_CAPTURE ) )
        {
            $php = true;
            foreach ( $m as $match )
            {
                $key = $match[1][0] !== '' ? $match[1][0] : $match[2][0];
                if ( $match[4][0] !== '' && $this->isSecretKey( $key ) )
                    $values[] = array( 'key' => $key, 'offset' => $match[4][1], 'length' => strlen( $match[4][0] ) );
            }
        }
        if ( $php )
        {
            usort( $values, function ( $x, $y ) { return $x['offset'] - $y['offset']; } );
            return $values;
        }
        // INI and environment files: Key=value, Key[]=value, export KEY=value, YAML key: value
        if ( preg_match( '/^(\s*(?:export\s+)?)([A-Za-z0-9_.\-]+)(\[[^\]]*\])?(\s*[=:]\s*)(.*?)(\r?\n)?$/', $line, $m, PREG_OFFSET_CAPTURE ) )
        {
            $value = $m[5][0];
            if ( $value !== '' && $this->isSecretKey( $m[2][0] ) )
            {
                $start = $m[5][1];
                // a quoted value keeps its quotes
                if ( strlen( $value ) >= 2 && ( $value[0] === '"' || $value[0] === "'" ) && substr( $value, -1 ) === $value[0] )
                {
                    $start++;
                    $value = substr( $value, 1, -1 );
                }
                if ( $value !== '' )
                    $values[] = array( 'key' => $m[2][0], 'offset' => $start, 'length' => strlen( $value ) );
            }
        }
        return $values;
    }

    /**
     * The text with every secret value replaced by MASK.
     *
     * @param string $text
     * @param string $path
     * @return array( 'text' => string, 'count' => int )
     */
    public function mask( $text, $path )
    {
        $found = $this->find( $text, $path );
        $text = (string)$text;
        foreach ( array_reverse( $found ) as $f )
            $text = substr_replace( $text, self::MASK, $f['offset'], $f['length'] );
        return array( 'text' => $text, 'count' => count( $found ) );
    }

    /**
     * Puts the real values back: each MASK of an edited text gets the value its key had in the original, the n-th
     * masked occurrence of a key the n-th value of that key.
     *
     * @param string $edited the text from the browser (masked)
     * @param string|null $original the file as it is on disk
     * @param string $path
     * @return string
     * @throws expCodeException 422 when a masked value has no original value
     */
    public function unmask( $edited, $original, $path )
    {
        $edited = (string)$edited;
        if ( strpos( $edited, self::MASK ) === false )
            return $edited;
        $originals = array();
        foreach ( $this->find( (string)$original, $path ) as $f )
            $originals[$f['key']][] = substr( (string)$original, $f['offset'], $f['length'] );
        $used = array();
        $lines = preg_split( '/(?<=\n)/', $edited );
        foreach ( $lines as $n => $line )
        {
            if ( strpos( $line, self::MASK ) === false )
                continue;
            foreach ( array_reverse( $this->valuesOfLine( $line ) ) as $v )
            {
                if ( substr( $line, $v['offset'], $v['length'] ) !== self::MASK )
                    continue;
                $k = $v['key'];
                $i = isset( $used[$k] ) ? $used[$k] : 0;
                if ( !isset( $originals[$k][$i] ) )
                    throw new expCodeException( 422, 'A masked value has no value to put back (line %line). Type the value or remove the line.', array( 'line' => $n + 1 ) );
                $line = substr_replace( $line, $originals[$k][$i], $v['offset'], $v['length'] );
                $used[$k] = $i + 1;
            }
            if ( strpos( $line, self::MASK ) !== false )
                throw new expCodeException( 422, 'A masked value has no value to put back (line %line). Type the value or remove the line.', array( 'line' => $n + 1 ) );
            $lines[$n] = $line;
        }
        return implode( '', $lines );
    }

    /**
     * The real value of the secret on a line of the file on disk.
     *
     * @param string $original
     * @param string $path
     * @param int $line 1-based
     * @return array( 'key' => string, 'value' => string )
     * @throws expCodeException 404 when the line holds no secret
     */
    public function reveal( $original, $path, $line )
    {
        foreach ( $this->find( (string)$original, $path ) as $f )
            if ( $f['line'] === (int)$line )
                return array( 'key' => $f['key'], 'value' => substr( (string)$original, $f['offset'], $f['length'] ) );
        throw new expCodeException( 404, 'The line holds no secret value.' );
    }
}
