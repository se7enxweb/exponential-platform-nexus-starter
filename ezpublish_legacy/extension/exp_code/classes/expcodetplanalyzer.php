<?php
/**
 * File containing the expCodeTplAnalyzer class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * A structural reading of an Exponential template (.tpl) for the editor, stricter than the template parser about
 * blocks: every block function ({if}, {foreach}, {section}, {cache-block} ...) must be closed by its own end tag, an
 * end tag must close the innermost open block, else/elseif only inside if, section-else inside section, delimiter
 * inside foreach or section. Also gives the outline (blocks, def, include), the variables a template defines, the
 * included templates, and a re-indentation of the template tags. Pure PHP: the block names come from the template
 * system (expCodeLanguage::catalog()) or the defaults below.
 */
class expCodeTplAnalyzer
{
    /** Blocks of the kernel's template functions (hasChildren() true), plus the parser's own: case, delimiter */
    const DEFAULT_BLOCKS = array( 'section', 'switch', 'let', 'default', 'set-block', 'append-block', 'run-once', 'cache-block', 'if',
                                  'while', 'for', 'foreach', 'do', 'debug-timing-point', 'debug-accumulator', 'debug-trace', 'case', 'delimiter' );
    /** Tags inside a block that close nothing: the block they belong in */
    const INTERMEDIATE = array( 'else' => array( 'if', 'section', 'switch', 'case' ), 'elseif' => array( 'if' ),
                                'section-else' => array( 'section' ), 'section-exclude' => array( 'section' ), 'section-include' => array( 'section' ),
                                'skip' => array( 'foreach', 'section', 'while', 'for', 'do' ), 'break' => array( 'foreach', 'section', 'while', 'for', 'do', 'switch' ),
                                'continue' => array( 'foreach', 'section', 'while', 'for', 'do' ) );

    /** @var string[] */
    protected $blocks;
    /** @var string[]|null known function names, null: not checked */
    protected $functions;

    /**
     * @param string[]|null $blocks block function names
     * @param string[]|null $functions every function name (for "unknown function" warnings)
     */
    public function __construct( array $blocks = null, array $functions = null )
    {
        $this->blocks = $blocks === null ? self::DEFAULT_BLOCKS : array_values( array_unique( array_merge( $blocks, array( 'case', 'delimiter' ) ) ) );
        $this->functions = $functions;
    }

    /**
     * The tags of a template: name, closing, line, column (1-based), offset, length, text (inside the braces).
     * Comments {* *} and {literal}...{/literal} are skipped; "{" followed by white space or a character that cannot
     * start a tag is text, as for the template parser.
     *
     * @param string $text
     * @return array[]
     */
    public static function tags( $text )
    {
        $tags = array();
        $len = strlen( $text );
        $i = 0;
        while ( $i < $len )
        {
            $p = strpos( $text, '{', $i );
            if ( $p === false )
                break;
            if ( substr( $text, $p, 2 ) === '{*' )
            {
                $end = strpos( $text, '*}', $p + 2 );
                $i = $end === false ? $len : $end + 2;
                continue;
            }
            $next = $p + 1 < $len ? $text[$p + 1] : '';
            if ( $next === '' || !preg_match( '/[A-Za-z_$\/\'"(\-0-9]/', $next ) )
            {
                $i = $p + 1;
                continue;
            }
            // the closing brace, outside quotes
            $q = null;
            $j = $p + 1;
            for ( ; $j < $len; $j++ )
            {
                $c = $text[$j];
                if ( $q !== null )
                {
                    if ( $c === '\\' )
                        $j++;
                    else if ( $c === $q )
                        $q = null;
                }
                else if ( $c === '"' || $c === "'" )
                    $q = $c;
                else if ( $c === '}' )
                    break;
                else if ( $c === "\n" && $j - $p > 2000 )
                    break;
            }
            $inner = substr( $text, $p + 1, $j - $p - 1 );
            $tag = array( 'name' => '', 'closing' => false, 'offset' => $p, 'length' => $j - $p + 1, 'text' => $inner,
                          'line' => substr_count( $text, "\n", 0, $p ) + 1, 'column' => $p - (int)strrpos( "\n" . substr( $text, 0, $p ), "\n" ) + 1,
                          'unterminated' => $j >= $len );
            if ( preg_match( '#^(/?)([A-Za-z_][\w-]*)#', $inner, $m ) )
            {
                $tag['closing'] = $m[1] === '/';
                $tag['name'] = $m[2];
            }
            $tags[] = $tag;
            if ( !$tag['closing'] && $tag['name'] === 'literal' )
            {
                $end = strpos( $text, '{/literal}', $j );
                if ( $end === false )
                {
                    $tag['unterminated_literal'] = true;
                    $tags[count( $tags ) - 1] = $tag;
                    break;
                }
                $i = $end + strlen( '{/literal}' );
                continue;
            }
            $i = $j + 1;
        }
        return $tags;
    }

    /**
     * @param string $text
     * @return array problems[], symbols[], variables[], includes[]
     */
    public function analyze( $text )
    {
        $text = (string)$text;
        $problems = array();
        $symbols = array();
        $variables = array();
        $includes = array();
        $stack = array();
        foreach ( self::tags( $text ) as $tag )
        {
            $name = $tag['name'];
            if ( !empty( $tag['unterminated'] ) )
            {
                $problems[] = self::problem( 'error', $tag, 'The tag "{' . substr( $tag['text'], 0, 30 ) . '" has no closing brace.' );
                continue;
            }
            if ( !empty( $tag['unterminated_literal'] ) )
                $problems[] = self::problem( 'error', $tag, '{literal} is never closed by {/literal}.' );
            if ( $name === '' )
                continue;
            if ( $tag['closing'] )
            {
                if ( !$stack )
                {
                    $problems[] = self::problem( 'error', $tag, 'End tag {/' . $name . '} without a start tag.' );
                    continue;
                }
                $top = end( $stack );
                if ( $top['name'] === $name )
                {
                    array_pop( $stack );
                    $symbols[$top['symbol']]['endLine'] = $tag['line'];
                    continue;
                }
                // a missing end tag of the innermost block: name it, then close up to the matching block
                $found = null;
                for ( $k = count( $stack ) - 1; $k >= 0; $k-- )
                    if ( $stack[$k]['name'] === $name )
                    {
                        $found = $k;
                        break;
                    }
                if ( $found === null )
                {
                    $problems[] = self::problem( 'error', $tag, 'End tag {/' . $name . '} does not close {' . $top['name'] . '} (line ' . $top['line'] . ').' );
                    continue;
                }
                while ( count( $stack ) > $found + 1 )
                {
                    $open = array_pop( $stack );
                    $problems[] = self::problem( 'error', $open, '{' . $open['name'] . '} is not closed before {/' . $name . '} (line ' . $tag['line'] . ').' );
                    $symbols[$open['symbol']]['endLine'] = $tag['line'];
                }
                $open = array_pop( $stack );
                $symbols[$open['symbol']]['endLine'] = $tag['line'];
                continue;
            }
            if ( isset( self::INTERMEDIATE[$name] ) )
            {
                $parent = $stack ? end( $stack ) : null;
                $allowedIn = self::INTERMEDIATE[$name];
                $inside = false;
                foreach ( array_reverse( $stack ) as $s )
                    if ( in_array( $s['name'], $allowedIn, true ) )
                    {
                        $inside = true;
                        break;
                    }
                if ( !$inside || ( in_array( $name, array( 'else', 'elseif', 'section-else' ), true ) && $parent && !in_array( $parent['name'], $allowedIn, true ) ) )
                    $problems[] = self::problem( 'error', $tag, '{' . $name . '} belongs inside {' . implode( '}, {', $allowedIn ) . '}.' );
                continue;
            }
            if ( in_array( $name, array( 'def', 'let', 'set-block', 'append-block', 'foreach', 'section', 'for', 'default' ), true ) )
                foreach ( self::definedVariables( $name, $tag['text'] ) as $v )
                    $variables[$v] = isset( $variables[$v] ) ? $variables[$v] : $tag['line'];
            if ( $name === 'include' && preg_match( '/uri\s*=\s*([\'"])([^\'"]+)\1/', $tag['text'], $m ) )
                $includes[] = array( 'uri' => $m[2], 'line' => $tag['line'], 'column' => $tag['column'] + strpos( $tag['text'], $m[2] ) + 1, 'length' => strlen( $m[2] ) );
            $isBlock = in_array( $name, $this->blocks, true );
            if ( $isBlock || in_array( $name, array( 'def', 'include', 'set', 'undef' ), true ) || substr( $name, -4 ) === '_gui' )
            {
                $symbols[] = array( 'name' => $name, 'detail' => trim( preg_replace( '/\s+/', ' ', substr( $tag['text'], strlen( $name ), 60 ) ) ),
                                    'line' => $tag['line'], 'column' => $tag['column'], 'endLine' => $tag['line'],
                                    'depth' => count( $stack ), 'block' => $isBlock );
            }
            if ( $isBlock )
                $stack[] = array( 'name' => $name, 'line' => $tag['line'], 'column' => $tag['column'], 'offset' => $tag['offset'],
                                  'length' => $tag['length'], 'symbol' => count( $symbols ) - 1 );
            else if ( $this->functions !== null && !in_array( $name, $this->functions, true )
                      && !in_array( $name, array( 'literal', 'ldelim', 'rdelim', 'true', 'false' ), true ) && !preg_match( '/^[0-9]/', $name )
                      && !preg_match( '/^[\w-]+\s*\(/', $tag['text'] ) && strpos( $tag['text'], '|' ) !== 0 )
                $problems[] = self::problem( 'warning', $tag, 'Unknown template function {' . $name . '}.' );
        }
        foreach ( array_reverse( $stack ) as $open )
            $problems[] = self::problem( 'error', $open, '{' . $open['name'] . '} (line ' . $open['line'] . ') is never closed by {/' . $open['name'] . '}.' );
        return array( 'problems' => $problems, 'symbols' => array_values( $symbols ), 'variables' => $variables, 'includes' => $includes );
    }

    /** @return string[] the variables a function tag defines */
    protected static function definedVariables( $name, $text )
    {
        $vars = array();
        $body = substr( $text, strlen( $name ) );
        if ( $name === 'foreach' && preg_match( '/\bas\s+\$([\w]+)(?:\s*=>\s*\$([\w]+))?/', $body, $m ) )
        {
            $vars[] = $m[1];
            if ( !empty( $m[2] ) )
                $vars[] = $m[2];
        }
        if ( in_array( $name, array( 'def', 'let', 'default' ), true ) && preg_match_all( '/\$([\w]+)\s*=/', $body, $m ) )
            $vars = array_merge( $vars, $m[1] );
        if ( in_array( $name, array( 'let', 'default' ), true ) && preg_match_all( '/(?:^|\s)([A-Za-z_]\w*)\s*=/', $body, $m ) )
            $vars = array_merge( $vars, $m[1] );
        if ( in_array( $name, array( 'set-block', 'append-block' ), true ) && preg_match( '/variable\s*=\s*\$?([\w]+)/', $body, $m ) )
            $vars[] = $m[1];
        if ( in_array( $name, array( 'section', 'for' ), true ) && preg_match( '/\b(?:var|as)\s*=?\s*\$?([\w]+)/', $body, $m ) )
            $vars[] = $m[1];
        return array_values( array_unique( $vars ) );
    }

    protected static function problem( $severity, array $tag, $message )
    {
        return array( 'severity' => $severity, 'source' => 'tpl structure', 'line' => (int)$tag['line'], 'column' => (int)$tag['column'],
                      'endColumn' => (int)$tag['column'] + max( 1, min( 80, (int)$tag['length'] ) ), 'message' => $message );
    }

    /**
     * Re-indents the lines that start with a template tag by the block depth; other lines are left as they are.
     *
     * @param string $text
     * @param string $unit one indentation step
     * @return string
     */
    public function reindent( $text, $unit = '    ' )
    {
        $lines = explode( "\n", (string)$text );
        $depth = 0;
        $out = array();
        foreach ( $lines as $line )
        {
            $trim = ltrim( $line, " \t" );
            $tags = self::tags( $trim );
            $starts = $tags && $tags[0]['offset'] === 0 && $tags[0]['name'] !== '';
            $lead = $starts ? $tags[0] : null;
            $level = $depth;
            if ( $lead && ( $lead['closing'] || isset( self::INTERMEDIATE[$lead['name']] ) && in_array( $lead['name'], array( 'else', 'elseif', 'section-else' ), true ) ) )
                $level = max( 0, $depth - 1 );
            $out[] = $starts ? ( $trim === '' ? '' : str_repeat( $unit, $level ) . $trim ) : $line;
            foreach ( $tags as $tag )
            {
                if ( $tag['name'] === '' || !in_array( $tag['name'], $this->blocks, true ) )
                    continue;
                $depth = $tag['closing'] ? max( 0, $depth - 1 ) : $depth + 1;
            }
        }
        return implode( "\n", $out );
    }
}
