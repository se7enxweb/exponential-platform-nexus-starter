<?php
/**
 * The normalized DOM diff of exp:react:parity: a page of the PHP media design against the same page rendered by
 * react_media. Both documents become a list of tokens (elements with their significant attributes, and text),
 * with what is allowed to differ normalized away: whitespace, attribute order, class order, the address form of an
 * image alias, the packer's file names, script bodies. The similarity is matching tokens over all tokens.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x. All rights reserved.
 * @license MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later
 * @package sevenx_themes_react
 */

class expReactParityDom
{
    /** Attributes compared; every data-* attribute is compared too. */
    const KEEP = array( 'id', 'class', 'href', 'src', 'alt', 'title', 'rel', 'type', 'name', 'role', 'for', 'aria-label',
                        'aria-controls', 'aria-hidden', 'width', 'height', 'datetime', 'target', 'hidden', 'action', 'method',
                        'placeholder', 'content', 'property', 'lang', 'sizes', 'loading' );

    /**
     * @param string $html a whole document
     * @param string $part 'body', 'head' or 'all'
     * @return string[] the tokens
     */
    public static function tokens( $html, $part = 'body' )
    {
        $doc = new DOMDocument();
        $previous = libxml_use_internal_errors( true );
        $doc->loadHTML( '<?xml encoding="utf-8"?>' . $html, LIBXML_NONET | LIBXML_COMPACT );
        libxml_clear_errors();
        libxml_use_internal_errors( $previous );
        $root = $doc->documentElement;
        if ( $part !== 'all' )
        {
            $list = $doc->getElementsByTagName( $part );
            $root = $list->length ? $list->item( 0 ) : null;
        }
        $out = array();
        if ( $root )
            self::walk( $root, $out );
        return $out;
    }

    public static function normalizeUrl( $value )
    {
        $value = preg_replace( '#^https?://[^/]+#', '', $value );
        $value = preg_replace( '#/content/image/[^/]+/#', '/var/IMG/', $value );
        $value = preg_replace( '#/var/[^ ]*/storage/images/[^ ]*/([^/ ]+)$#', '/var/IMG/$1', $value );
        return preg_replace( '#/var/[^/]+/cache/public/(stylesheets|javascript)/[0-9a-f]+_[0-9]+#', '/var/PACKED/$1', $value );
    }

    private static function walk( DOMNode $node, array &$out )
    {
        foreach ( $node->childNodes as $child )
        {
            if ( $child instanceof DOMText )
            {
                $text = trim( preg_replace( '/\s+/u', ' ', $child->nodeValue ) );
                if ( $text !== '' )
                    $out[] = '#' . $text;
                continue;
            }
            if ( !$child instanceof DOMElement )
                continue;
            $tag = strtolower( $child->tagName );
            if ( $tag === 'script' || $tag === 'style' || $tag === 'svg' )
            {
                $out[] = '<' . $tag . ( $tag === 'script' ? ' ' . self::normalizeUrl( $child->getAttribute( 'src' ) ) : '' ) . '>';
                continue;
            }
            $attrs = array();
            foreach ( $child->attributes as $attr )
            {
                $name = strtolower( $attr->name );
                if ( !in_array( $name, self::KEEP, true ) && strpos( $name, 'data-' ) !== 0 )
                    continue;
                $value = $attr->value;
                if ( $name === 'class' )
                {
                    $classes = preg_split( '/\s+/', trim( $value ), -1, PREG_SPLIT_NO_EMPTY );
                    sort( $classes );
                    $value = implode( ' ', $classes );
                }
                elseif ( $name === 'hidden' )
                    $value = '';
                elseif ( in_array( $name, array( 'href', 'src', 'content' ), true ) )
                    $value = self::normalizeUrl( $value );
                $attrs[$name] = $name . '=' . $value;
            }
            ksort( $attrs );
            $out[] = '<' . $tag . ( $attrs ? ' ' . implode( ' ', $attrs ) : '' ) . '>';
            self::walk( $child, $out );
            $out[] = '</' . $tag . '>';
        }
    }

    /**
     * Matching tokens of two lists (longest common subsequence, two rows of memory) and the similarity.
     *
     * @return array ( 'a' => n, 'b' => n, 'matching' => n, 'similarity' => percent )
     */
    public static function compare( array $a, array $b )
    {
        $n = count( $a );
        $m = count( $b );
        $prev = array_fill( 0, $m + 1, 0 );
        for ( $i = 1; $i <= $n; $i++ )
        {
            $cur = array( 0 );
            $ai = $a[$i - 1];
            for ( $j = 1; $j <= $m; $j++ )
                $cur[$j] = $ai === $b[$j - 1] ? $prev[$j - 1] + 1 : max( $prev[$j], $cur[$j - 1] );
            $prev = $cur;
        }
        $matching = $prev[$m];
        return array( 'a' => $n, 'b' => $m, 'matching' => $matching,
                      'similarity' => $n + $m ? round( 200.0 * $matching / ( $n + $m ), 2 ) : 100.0 );
    }
}
