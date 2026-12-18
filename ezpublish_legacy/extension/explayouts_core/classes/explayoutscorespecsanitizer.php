<?php
/**
 * The checks the layout spec applies to text a block parameter receives. No database.
 *
 * - Rich text (the parameters [SpecSettings] RichTextParameters[] lists, e.g. rich_text/content): an allowlist of
 *   elements and attributes; everything else (script, style, iframe, event handlers, style attributes, unsafe link
 *   schemes) is removed, and the caller is told how much was removed.
 * - Plain text (every other text parameter): no markup at all, no control characters.
 * - Links: http, https, mailto, tel, a path on the site ("/..."), a relative path or an anchor; javascript:, data:,
 *   vbscript:, other schemes and protocol-relative ("//host") addresses are refused.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreSpecSanitizer
{
    /** element => allowed attributes */
    protected static $allowed = array(
        'p' => array(), 'br' => array(), 'hr' => array(), 'div' => array(), 'span' => array(),
        'strong' => array(), 'b' => array(), 'em' => array(), 'i' => array(), 'u' => array(), 's' => array(),
        'sub' => array(), 'sup' => array(), 'small' => array(), 'mark' => array(), 'code' => array(), 'pre' => array(),
        'blockquote' => array(), 'cite' => array(), 'q' => array(),
        'h2' => array(), 'h3' => array(), 'h4' => array(), 'h5' => array(), 'h6' => array(),
        'ul' => array(), 'ol' => array( 'start' ), 'li' => array(), 'dl' => array(), 'dt' => array(), 'dd' => array(),
        'a' => array( 'href', 'title', 'target', 'rel' ),
        'table' => array(), 'thead' => array(), 'tbody' => array(), 'tfoot' => array(), 'tr' => array(),
        'th' => array( 'colspan', 'rowspan', 'scope' ), 'td' => array( 'colspan', 'rowspan' ), 'caption' => array(),
    );

    /** Elements removed with everything inside them (not only unwrapped). */
    protected static $dropWithContent = array( 'script', 'style', 'iframe', 'object', 'embed', 'template', 'noscript',
                                               'svg', 'math', 'form', 'input', 'button', 'select', 'textarea', 'link', 'meta', 'base', 'head', 'title' );

    /**
     * Rich text through the allowlist.
     *
     * @param string $html
     * @return array array( sanitised html, number of elements and attributes removed )
     */
    public static function richText( $html )
    {
        $html = (string)$html;
        if ( $html === '' )
            return array( '', 0 );
        if ( !class_exists( 'DOMDocument' ) )
            return array( htmlspecialchars( $html, ENT_QUOTES, 'UTF-8' ), 1 );

        $document = new DOMDocument( '1.0', 'UTF-8' );
        $previous = libxml_use_internal_errors( true );
        $document->loadHTML( '<?xml encoding="UTF-8"?><!DOCTYPE html><html><body><div id="exp-spec-root">' . $html . '</div></body></html>',
                             LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING );
        libxml_clear_errors();
        libxml_use_internal_errors( $previous );

        $root = null;
        foreach ( $document->getElementsByTagName( 'div' ) as $div )
        {
            if ( $div->getAttribute( 'id' ) === 'exp-spec-root' )
            {
                $root = $div;
                break;
            }
        }
        if ( !$root )
            return array( htmlspecialchars( $html, ENT_QUOTES, 'UTF-8' ), 1 );

        $removed = 0;
        self::clean( $root, $removed, 0 );

        $out = '';
        foreach ( $root->childNodes as $child )
            $out .= $document->saveHTML( $child );
        return array( $out, $removed );
    }

    protected static function clean( DOMNode $node, &$removed, $depth )
    {
        // a copy: the loop changes the list
        $children = array();
        foreach ( $node->childNodes as $child )
            $children[] = $child;

        foreach ( $children as $child )
        {
            if ( $child instanceof DOMText )
                continue;
            if ( !$child instanceof DOMElement || $depth > 40 )
            {
                // comments, processing instructions, CDATA
                $node->removeChild( $child );
                $removed++;
                continue;
            }
            $name = strtolower( $child->nodeName );
            if ( in_array( $name, self::$dropWithContent, true ) )
            {
                $node->removeChild( $child );
                $removed++;
                continue;
            }
            if ( !isset( self::$allowed[$name] ) )
            {
                // an unknown element is unwrapped: its text stays
                self::clean( $child, $removed, $depth + 1 );
                while ( $child->firstChild )
                    $node->insertBefore( $child->firstChild, $child );
                $node->removeChild( $child );
                $removed++;
                continue;
            }

            $attributes = array();
            foreach ( $child->attributes as $attribute )
                $attributes[] = $attribute->nodeName;
            foreach ( $attributes as $attribute )
            {
                $lower = strtolower( $attribute );
                if ( !in_array( $lower, self::$allowed[$name], true ) )
                {
                    $child->removeAttribute( $attribute );
                    $removed++;
                    continue;
                }
                $value = $child->getAttribute( $attribute );
                if ( $lower === 'href' && self::urlProblem( $value ) !== null )
                {
                    $child->removeAttribute( $attribute );
                    $removed++;
                }
                elseif ( $lower === 'target' && !in_array( $value, array( '_blank', '_self' ), true ) )
                {
                    $child->removeAttribute( $attribute );
                    $removed++;
                }
                elseif ( in_array( $lower, array( 'colspan', 'rowspan', 'start' ), true ) && !ctype_digit( $value ) )
                {
                    $child->removeAttribute( $attribute );
                    $removed++;
                }
            }
            if ( $name === 'a' && $child->getAttribute( 'target' ) === '_blank' )
                $child->setAttribute( 'rel', 'noopener noreferrer' );

            self::clean( $child, $removed, $depth + 1 );
        }
    }

    /**
     * Why a text cannot be a plain-text parameter, null when it can.
     *
     * @param string $text
     * @return string|null
     */
    public static function plainTextProblem( $text )
    {
        $text = (string)$text;
        if ( !mb_check_encoding( $text, 'UTF-8' ) )
            return 'is not valid UTF-8';
        if ( preg_match( '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $text ) )
            return 'contains control characters';
        if ( preg_match( '/<[A-Za-z!\/?]/', $text ) )
            return 'contains markup; this parameter takes plain text';
        return null;
    }

    /**
     * Why a value cannot be a link, null when it can. '' is no link and is fine.
     *
     * @param string $url
     * @return string|null
     */
    public static function urlProblem( $url )
    {
        $url = trim( (string)$url );
        if ( $url === '' )
            return null;
        if ( preg_match( '/[\x00-\x20\x7F<>"\\\\]/', $url ) )
            return 'contains spaces, quotes or control characters';
        if ( substr( $url, 0, 2 ) === '//' )
            return 'is protocol-relative; write https://...';
        if ( preg_match( '/^([A-Za-z][A-Za-z0-9+.\-]*):/', $url, $match ) )
        {
            $scheme = strtolower( $match[1] );
            if ( !in_array( $scheme, array( 'http', 'https', 'mailto', 'tel' ), true ) )
                return 'uses the scheme "' . $scheme . ':", allowed are http, https, mailto and tel';
            if ( ( $scheme === 'http' || $scheme === 'https' ) && !preg_match( '#^https?://[^/?\#]+#i', $url ) )
                return 'has no host';
        }
        return null;
    }
}
