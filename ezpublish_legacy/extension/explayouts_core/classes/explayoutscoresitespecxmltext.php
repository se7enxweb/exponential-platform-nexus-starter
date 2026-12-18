<?php
/**
 * Rich text of a site spec: HTML for people (and scripts, and assistants) to write, the internal XML of the ezxmltext
 * datatype to store. No database: links are turned into ezurl ids (and back) by callables the caller gives.
 *
 *   $xml  = expLayoutsCoreSiteSpecXmlText::fromHtml( $html, $registerUrl, $warnings );
 *   $html = expLayoutsCoreSiteSpecXmlText::toHtml( $xml, $urlOf, $warnings );
 *
 * The HTML goes through expLayoutsCoreSpecSanitizer::richText() first (the allowlist of the layout spec), then maps:
 *
 *   p                    paragraph
 *   br                   line (a paragraph with line breaks holds one line element per line)
 *   h2 .. h6             header of level 1 .. 5, in nested sections
 *   strong, b / em, i    strong / emphasize
 *   u                    custom underline
 *   a href               link url_id (registered through $registerUrl); a href="#name" is link anchor_name
 *   ul, ol, li           ul, ol, li (in a paragraph; every li holds paragraphs)
 *   table, tr, th, td    table, tr, th, td (in a paragraph; every cell holds paragraphs)
 *   blockquote           custom quote
 *   pre                  literal
 *   everything else      its text is kept, the element is left out (div, span, code, sub, sup, ...)
 *
 * toHtml() is the way back and reads what the editors store as well: links to nodes and objects
 * (/content/view/full/<node>), embedded objects and images are left out with a warning, unknown custom tags keep
 * their text. fromHtml( toHtml( $xml ) ) gives $xml again for everything in the list above, so a site read with
 * exp:layouts:spec export and applied again changes nothing.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreSiteSpecXmlText
{
    const NS_IMAGE = 'http://ez.no/namespaces/ezpublish3/image/';
    const NS_XHTML = 'http://ez.no/namespaces/ezpublish3/xhtml/';
    const NS_CUSTOM = 'http://ez.no/namespaces/ezpublish3/custom/';

    /** An empty ezxmltext value, as the datatype stores it. */
    public static function emptyXml()
    {
        return '<?xml version="1.0" encoding="utf-8"?>' . "\n"
             . '<section xmlns:image="' . self::NS_IMAGE . '" xmlns:xhtml="' . self::NS_XHTML . '" xmlns:custom="' . self::NS_CUSTOM . '"/>' . "\n";
    }

    // ------------------------------------------------------------------ HTML -> XML

    /**
     * @param string $html
     * @param callable|null $registerUrl function( string $url ): int, the ezurl id of a link (eZURL::registerURL());
     *                                   null: links keep their text only
     * @param array $warnings receives array( code, message ) for what was cleaned or left out
     * @return string the internal XML
     */
    public static function fromHtml( $html, $registerUrl = null, &$warnings = null )
    {
        $warnings = array();
        list( $clean, $removed ) = expLayoutsCoreSpecSanitizer::richText( (string)$html );
        if ( $removed > 0 )
            $warnings[] = array( 'code' => 'rich_text_cleaned', 'message' => $removed . ' element(s) or attribute(s) the allowlist does not hold were removed.' );

        $source = new DOMDocument( '1.0', 'UTF-8' );
        $previous = libxml_use_internal_errors( true );
        $source->loadHTML( '<?xml encoding="UTF-8"?><!DOCTYPE html><html><body><div id="exp-site-spec-root">' . $clean . '</div></body></html>',
                           LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING );
        libxml_clear_errors();
        libxml_use_internal_errors( $previous );
        $root = null;
        foreach ( $source->getElementsByTagName( 'div' ) as $div )
            if ( $div->getAttribute( 'id' ) === 'exp-site-spec-root' )
            {
                $root = $div;
                break;
            }

        $out = new DOMDocument( '1.0', 'utf-8' );
        $section = $out->createElement( 'section' );
        $section->setAttribute( 'xmlns:image', self::NS_IMAGE );
        $section->setAttribute( 'xmlns:xhtml', self::NS_XHTML );
        $section->setAttribute( 'xmlns:custom', self::NS_CUSTOM );
        $out->appendChild( $section );

        $state = (object)array( 'out' => $out, 'stack' => array( $section ), 'register' => $registerUrl, 'warnings' => array(), 'dropped' => array() );
        if ( $root )
            self::blocks( $root, $state );
        foreach ( $state->warnings as $warning )
            $warnings[] = $warning;
        foreach ( array_unique( $state->dropped ) as $dropped )
            $warnings[] = array( 'code' => 'rich_text_simplified', 'message' => 'The element <' . $dropped . '> is not kept in rich text fields; its text is.' );

        $xml = $out->saveXML( $out->documentElement );
        return '<?xml version="1.0" encoding="utf-8"?>' . "\n" . $xml . "\n";
    }

    protected static function top( $state )
    {
        return $state->stack[count( $state->stack ) - 1];
    }

    /**
     * The block content of an HTML element into the current section.
     */
    protected static function blocks( DOMNode $parent, $state )
    {
        $inline = array();
        foreach ( iterator_to_array( $parent->childNodes ) as $node )
        {
            $name = $node instanceof DOMElement ? strtolower( $node->nodeName ) : '#text';
            if ( self::isBlock( $name ) )
            {
                self::flushInline( $inline, $state );
                self::block( $node, $name, $state );
            }
            else
                $inline[] = $node;
        }
        self::flushInline( $inline, $state );
    }

    protected static function isBlock( $name )
    {
        return in_array( $name, array( 'p', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'table', 'blockquote', 'pre', 'div', 'dl', 'hr' ), true );
    }

    /**
     * Loose inline nodes between blocks become one paragraph (when they hold more than white space).
     */
    protected static function flushInline( array &$inline, $state )
    {
        if ( !$inline )
            return;
        $nodes = $inline;
        $inline = array();
        $text = '';
        foreach ( $nodes as $node )
            $text .= $node->textContent;
        if ( trim( $text ) === '' && !self::hasElement( $nodes, 'br' ) )
            return;
        $paragraph = self::paragraph( $nodes, $state );
        if ( $paragraph )
            self::top( $state )->appendChild( $paragraph );
    }

    protected static function hasElement( array $nodes, $name )
    {
        foreach ( $nodes as $node )
            if ( $node instanceof DOMElement && strtolower( $node->nodeName ) === $name )
                return true;
        return false;
    }

    protected static function block( DOMElement $node, $name, $state )
    {
        $out = $state->out;
        switch ( $name )
        {
            case 'p':
                $paragraph = self::paragraph( iterator_to_array( $node->childNodes ), $state );
                if ( $paragraph )
                    self::top( $state )->appendChild( $paragraph );
                return;
            case 'h2': case 'h3': case 'h4': case 'h5': case 'h6':
                $level = (int)substr( $name, 1 ) - 1;
                while ( count( $state->stack ) - 1 >= $level )
                    array_pop( $state->stack );
                while ( count( $state->stack ) - 1 < $level - 1 )
                {
                    $empty = $out->createElement( 'section' );
                    self::top( $state )->appendChild( $empty );
                    $state->stack[] = $empty;
                }
                $section = $out->createElement( 'section' );
                $header = $out->createElement( 'header' );
                self::inline( $node, $header, $state );
                $section->appendChild( $header );
                self::top( $state )->appendChild( $section );
                $state->stack[] = $section;
                return;
            case 'ul': case 'ol':
                $wrapper = $out->createElement( 'paragraph' );
                $wrapper->appendChild( self::lists( $node, $name, $state ) );
                self::top( $state )->appendChild( $wrapper );
                return;
            case 'table':
                $wrapper = $out->createElement( 'paragraph' );
                $wrapper->appendChild( self::table( $node, $state ) );
                self::top( $state )->appendChild( $wrapper );
                return;
            case 'blockquote':
                $wrapper = $out->createElement( 'paragraph' );
                $custom = $out->createElement( 'custom' );
                $custom->setAttribute( 'name', 'quote' );
                self::nested( $node, $custom, $state );
                $wrapper->appendChild( $custom );
                self::top( $state )->appendChild( $wrapper );
                return;
            case 'pre':
                $wrapper = $out->createElement( 'paragraph' );
                $literal = $out->createElement( 'literal' );
                $literal->appendChild( $out->createTextNode( $node->textContent ) );
                $wrapper->appendChild( $literal );
                self::top( $state )->appendChild( $wrapper );
                return;
            case 'hr':
                $state->dropped[] = 'hr';
                return;
            default:
                // div, dl: their content, as blocks
                if ( $name !== 'div' )
                    $state->dropped[] = $name;
                self::blocks( $node, $state );
        }
    }

    /**
     * Block content (paragraphs, lists, tables) inside a list item, a table cell or a quote.
     */
    protected static function nested( DOMElement $node, DOMElement $target, $state )
    {
        $stack = $state->stack;
        $holder = $state->out->createElement( 'section' );
        $state->stack = array( $holder );
        self::blocks( $node, $state );
        $state->stack = $stack;
        // headers inside a nested block have no place in the XML: their sections are flattened
        self::moveChildren( $holder, $target, $state );
        if ( !$target->hasChildNodes() )
            $target->appendChild( $state->out->createElement( 'paragraph' ) );
    }

    protected static function moveChildren( DOMElement $from, DOMElement $to, $state )
    {
        foreach ( iterator_to_array( $from->childNodes ) as $child )
        {
            if ( $child instanceof DOMElement && $child->nodeName === 'section' )
            {
                self::moveChildren( $child, $to, $state );
                continue;
            }
            if ( $child instanceof DOMElement && $child->nodeName === 'header' )
            {
                $state->dropped[] = 'h2-h6 inside a list, table or quote';
                $paragraph = $state->out->createElement( 'paragraph' );
                foreach ( iterator_to_array( $child->childNodes ) as $inner )
                    $paragraph->appendChild( $inner );
                $to->appendChild( $paragraph );
                continue;
            }
            $to->appendChild( $child );
        }
    }

    protected static function lists( DOMElement $node, $name, $state )
    {
        $list = $state->out->createElement( $name );
        foreach ( iterator_to_array( $node->childNodes ) as $child )
        {
            if ( $child instanceof DOMElement && strtolower( $child->nodeName ) === 'li' )
            {
                $item = $state->out->createElement( 'li' );
                self::nested( $child, $item, $state );
                $list->appendChild( $item );
            }
            elseif ( trim( $child->textContent ) !== '' )
            {
                $item = $state->out->createElement( 'li' );
                $paragraph = self::paragraph( array( $child ), $state );
                $item->appendChild( $paragraph ? $paragraph : $state->out->createElement( 'paragraph' ) );
                $list->appendChild( $item );
            }
        }
        return $list;
    }

    protected static function table( DOMElement $node, $state )
    {
        $table = $state->out->createElement( 'table' );
        $table->setAttribute( 'class', '' );
        $table->setAttribute( 'border', '0' );
        $table->setAttribute( 'width', '100%' );
        $rows = array();
        foreach ( iterator_to_array( $node->childNodes ) as $child )
        {
            if ( !$child instanceof DOMElement )
                continue;
            $childName = strtolower( $child->nodeName );
            if ( $childName === 'tr' )
                $rows[] = $child;
            elseif ( in_array( $childName, array( 'thead', 'tbody', 'tfoot' ), true ) )
                foreach ( $child->childNodes as $row )
                    if ( $row instanceof DOMElement && strtolower( $row->nodeName ) === 'tr' )
                        $rows[] = $row;
            elseif ( $childName === 'caption' )
                $state->dropped[] = 'caption';
        }
        foreach ( $rows as $row )
        {
            $tr = $state->out->createElement( 'tr' );
            foreach ( $row->childNodes as $cell )
            {
                if ( !$cell instanceof DOMElement || !in_array( strtolower( $cell->nodeName ), array( 'td', 'th' ), true ) )
                    continue;
                $out = $state->out->createElement( strtolower( $cell->nodeName ) );
                foreach ( array( 'colspan', 'rowspan' ) as $attribute )
                {
                    $value = $cell->getAttribute( $attribute );
                    if ( $value !== '' && ctype_digit( $value ) && (int)$value > 1 && (int)$value <= 100 )
                        $out->setAttribute( 'xhtml:' . $attribute, (string)(int)$value );
                }
                self::nested( $cell, $out, $state );
                $tr->appendChild( $out );
            }
            $table->appendChild( $tr );
        }
        return $table;
    }

    /**
     * A paragraph of inline nodes; with line breaks, one line element per line. null when it holds nothing.
     */
    protected static function paragraph( array $nodes, $state )
    {
        $out = $state->out;
        $paragraph = $out->createElement( 'paragraph' );
        $lines = array( array() );
        foreach ( $nodes as $node )
        {
            if ( $node instanceof DOMElement && strtolower( $node->nodeName ) === 'br' )
                $lines[] = array();
            else
                $lines[count( $lines ) - 1][] = $node;
        }
        if ( count( $lines ) === 1 )
        {
            foreach ( $lines[0] as $node )
                self::inlineNode( $node, $paragraph, $state );
            self::trim( $paragraph );
            return $paragraph->hasChildNodes() ? $paragraph : null;
        }
        foreach ( $lines as $line )
        {
            $element = $out->createElement( 'line' );
            foreach ( $line as $node )
                self::inlineNode( $node, $element, $state );
            self::trim( $element );
            $paragraph->appendChild( $element );
        }
        return $paragraph;
    }

    /**
     * Leading and trailing white space of the first and last text of an element.
     */
    protected static function trim( DOMElement $element )
    {
        $first = $element->firstChild;
        if ( $first instanceof DOMText )
        {
            $first->data = ltrim( $first->data );
            if ( $first->data === '' )
                $element->removeChild( $first );
        }
        $last = $element->lastChild;
        if ( $last instanceof DOMText )
        {
            $last->data = rtrim( $last->data );
            if ( $last->data === '' )
                $element->removeChild( $last );
        }
    }

    protected static function inline( DOMNode $node, DOMElement $target, $state )
    {
        foreach ( iterator_to_array( $node->childNodes ) as $child )
            self::inlineNode( $child, $target, $state );
        self::trim( $target );
    }

    protected static function inlineNode( DOMNode $node, DOMElement $target, $state )
    {
        $out = $state->out;
        if ( $node instanceof DOMText )
        {
            $text = preg_replace( '/\s+/u', ' ', $node->data );
            if ( $text !== '' )
                $target->appendChild( $out->createTextNode( $text ) );
            return;
        }
        if ( !$node instanceof DOMElement )
            return;
        $name = strtolower( $node->nodeName );
        switch ( $name )
        {
            case 'strong': case 'b':
                $element = $out->createElement( 'strong' );
                break;
            case 'em': case 'i':
                $element = $out->createElement( 'emphasize' );
                break;
            case 'u':
                $element = $out->createElement( 'custom' );
                $element->setAttribute( 'name', 'underline' );
                break;
            case 'a':
                $element = self::link( $node, $state );
                break;
            case 'br':
                // a break in a header or a nested inline element: a space
                $target->appendChild( $out->createTextNode( ' ' ) );
                return;
            default:
                if ( self::isBlock( $name ) || $name === 'li' )
                {
                    // a block inside inline content (a list in a header): its text
                    $target->appendChild( $out->createTextNode( preg_replace( '/\s+/u', ' ', $node->textContent ) ) );
                    $state->dropped[] = $name;
                    return;
                }
                if ( !in_array( $name, array( 'span' ), true ) )
                    $state->dropped[] = $name;
                foreach ( iterator_to_array( $node->childNodes ) as $child )
                    self::inlineNode( $child, $target, $state );
                return;
        }
        if ( $element === null )
        {
            foreach ( iterator_to_array( $node->childNodes ) as $child )
                self::inlineNode( $child, $target, $state );
            return;
        }
        foreach ( iterator_to_array( $node->childNodes ) as $child )
            self::inlineNode( $child, $element, $state );
        if ( $element->hasChildNodes() )
            $target->appendChild( $element );
    }

    /**
     * A link element, or null when the link is kept as text only.
     */
    protected static function link( DOMElement $node, $state )
    {
        $href = trim( $node->getAttribute( 'href' ) );
        if ( $href === '' || expLayoutsCoreSpecSanitizer::urlProblem( $href ) !== null )
            return null;
        $link = $state->out->createElement( 'link' );
        if ( $href[0] === '#' )
        {
            $name = substr( $href, 1 );
            if ( $name === '' || !preg_match( '/^[A-Za-z0-9_.:\-]{1,100}$/', $name ) )
                return null;
            $link->setAttribute( 'anchor_name', $name );
        }
        else
        {
            if ( !is_callable( $state->register ) )
            {
                $state->warnings[] = array( 'code' => 'link_not_kept', 'message' => 'The link to ' . $href . ' is kept as text (no link store).' );
                return null;
            }
            $id = (int)call_user_func( $state->register, $href );
            if ( $id < 1 )
            {
                $state->warnings[] = array( 'code' => 'link_not_kept', 'message' => 'The link to ' . $href . ' could not be stored; its text is kept.' );
                return null;
            }
            $link->setAttribute( 'url_id', (string)$id );
        }
        if ( $node->getAttribute( 'target' ) === '_blank' )
            $link->setAttribute( 'target', '_blank' );
        $title = trim( $node->getAttribute( 'title' ) );
        if ( $title !== '' && expLayoutsCoreSpecSanitizer::plainTextProblem( $title ) === null )
            $link->setAttribute( 'xhtml:title', mb_substr( $title, 0, 255 ) );
        return $link;
    }

    // ------------------------------------------------------------------ XML -> HTML

    /**
     * @param string $xml the stored ezxmltext value
     * @param callable|null $urlOf function( int $urlId ): string|null, the address of an ezurl id (eZURL::url());
     *                             null: links keep their text only
     * @param array $warnings receives array( code, message ) for what was left out
     * @return string HTML of the allowlist
     */
    public static function toHtml( $xml, $urlOf = null, &$warnings = null )
    {
        $warnings = array();
        $xml = trim( (string)$xml );
        if ( $xml === '' )
            return '';
        $document = new DOMDocument();
        $previous = libxml_use_internal_errors( true );
        $loaded = $document->loadXML( $xml, LIBXML_NONET );
        libxml_clear_errors();
        libxml_use_internal_errors( $previous );
        if ( !$loaded || !$document->documentElement )
        {
            $warnings[] = array( 'code' => 'rich_text_unreadable', 'message' => 'The stored rich text is not valid XML; it is left out.' );
            return '';
        }
        $state = (object)array( 'urlOf' => $urlOf, 'warnings' => array() );
        $html = self::sectionHtml( $document->documentElement, 0, $state );
        foreach ( array_unique( array_map( 'serialize', $state->warnings ) ) as $warning )
            $warnings[] = unserialize( $warning );
        return $html;
    }

    protected static function sectionHtml( DOMElement $section, $depth, $state )
    {
        $html = '';
        foreach ( $section->childNodes as $child )
        {
            if ( !$child instanceof DOMElement )
                continue;
            switch ( $child->localName )
            {
                case 'section':
                    $html .= self::sectionHtml( $child, $depth + 1, $state );
                    break;
                case 'header':
                    $level = min( 6, max( 2, $depth + 1 ) );
                    $html .= '<h' . $level . '>' . self::inlineHtml( $child, $state ) . '</h' . $level . '>';
                    break;
                case 'paragraph':
                    $html .= self::paragraphHtml( $child, $state );
                    break;
                default:
                    $state->warnings[] = array( 'code' => 'rich_text_left_out', 'message' => 'The element <' . $child->localName . '> of the stored rich text is left out.' );
            }
        }
        return $html;
    }

    /**
     * A paragraph: its inline runs as <p>, its block elements (lists, tables, literals, quotes) as they are.
     */
    protected static function paragraphHtml( DOMElement $paragraph, $state )
    {
        $html = '';
        $run = '';
        $lines = array();
        foreach ( $paragraph->childNodes as $child )
        {
            $name = $child instanceof DOMElement ? $child->localName : '#text';
            if ( in_array( $name, array( 'ul', 'ol', 'table', 'literal' ), true ) || ( $name === 'custom' && $child->getAttribute( 'name' ) === 'quote' ) )
            {
                $html .= self::flushRun( $run, $lines );
                $html .= self::blockHtml( $child, $state );
            }
            elseif ( $name === 'line' )
                $lines[] = self::inlineHtml( $child, $state );
            else
                $run .= self::inlineNodeHtml( $child, $state );
        }
        return $html . self::flushRun( $run, $lines );
    }

    protected static function flushRun( &$run, array &$lines )
    {
        $html = '';
        if ( $lines )
            $html = '<p>' . implode( '<br>', $lines ) . ( trim( $run ) !== '' ? '<br>' . trim( $run ) : '' ) . '</p>';
        elseif ( trim( $run ) !== '' )
            $html = '<p>' . trim( $run ) . '</p>';
        $run = '';
        $lines = array();
        return $html;
    }

    protected static function blockHtml( DOMElement $element, $state )
    {
        switch ( $element->localName )
        {
            case 'ul': case 'ol':
                $html = '<' . $element->localName . '>';
                foreach ( $element->childNodes as $item )
                    if ( $item instanceof DOMElement && $item->localName === 'li' )
                        $html .= '<li>' . self::cellHtml( $item, $state ) . '</li>';
                return $html . '</' . $element->localName . '>';
            case 'table':
                $html = '<table>';
                foreach ( $element->childNodes as $row )
                {
                    if ( !$row instanceof DOMElement || $row->localName !== 'tr' )
                        continue;
                    $html .= '<tr>';
                    foreach ( $row->childNodes as $cell )
                    {
                        if ( !$cell instanceof DOMElement || !in_array( $cell->localName, array( 'td', 'th' ), true ) )
                            continue;
                        $attributes = '';
                        foreach ( array( 'colspan', 'rowspan' ) as $name )
                        {
                            $value = $cell->getAttributeNS( self::NS_XHTML, $name );
                            if ( $value !== '' && ctype_digit( $value ) && (int)$value > 1 )
                                $attributes .= ' ' . $name . '="' . (int)$value . '"';
                        }
                        $html .= '<' . $cell->localName . $attributes . '>' . self::cellHtml( $cell, $state ) . '</' . $cell->localName . '>';
                    }
                    $html .= '</tr>';
                }
                return $html . '</table>';
            case 'literal':
                return '<pre>' . htmlspecialchars( $element->textContent, ENT_QUOTES, 'UTF-8' ) . '</pre>';
            default:
                // custom quote
                return '<blockquote>' . self::cellHtml( $element, $state ) . '</blockquote>';
        }
    }

    /**
     * The content of a list item, a cell or a quote: paragraphs (and sections of the editors).
     */
    protected static function cellHtml( DOMElement $element, $state )
    {
        $html = '';
        foreach ( $element->childNodes as $child )
        {
            if ( !$child instanceof DOMElement )
            {
                if ( trim( $child->textContent ) !== '' )
                    $html .= '<p>' . htmlspecialchars( trim( $child->textContent ), ENT_QUOTES, 'UTF-8' ) . '</p>';
                continue;
            }
            if ( $child->localName === 'paragraph' )
                $html .= self::paragraphHtml( $child, $state );
            elseif ( $child->localName === 'section' )
                $html .= self::sectionHtml( $child, 0, $state );
            elseif ( in_array( $child->localName, array( 'ul', 'ol', 'table', 'literal' ), true ) || ( $child->localName === 'custom' && $child->getAttribute( 'name' ) === 'quote' ) )
                $html .= self::blockHtml( $child, $state );
            else
            {
                $text = self::inlineNodeHtml( $child, $state );
                if ( trim( $text ) !== '' )
                    $html .= '<p>' . trim( $text ) . '</p>';
            }
        }
        return $html;
    }

    protected static function inlineHtml( DOMElement $element, $state )
    {
        $html = '';
        foreach ( $element->childNodes as $child )
            $html .= self::inlineNodeHtml( $child, $state );
        return trim( $html );
    }

    protected static function inlineNodeHtml( DOMNode $node, $state )
    {
        if ( $node instanceof DOMText )
            return htmlspecialchars( preg_replace( '/\s+/u', ' ', $node->data ), ENT_QUOTES, 'UTF-8' );
        if ( !$node instanceof DOMElement )
            return '';
        $inner = '';
        foreach ( $node->childNodes as $child )
            $inner .= self::inlineNodeHtml( $child, $state );
        switch ( $node->localName )
        {
            case 'strong':
                return '<strong>' . $inner . '</strong>';
            case 'emphasize':
                return '<em>' . $inner . '</em>';
            case 'custom':
                return $node->getAttribute( 'name' ) === 'underline' ? '<u>' . $inner . '</u>' : $inner;
            case 'link':
                $href = self::linkHref( $node, $state );
                if ( $href === null )
                    return $inner;
                $attributes = ' href="' . htmlspecialchars( $href, ENT_QUOTES, 'UTF-8' ) . '"';
                if ( $node->getAttribute( 'target' ) === '_blank' )
                    $attributes .= ' target="_blank"';
                $title = $node->getAttributeNS( self::NS_XHTML, 'title' );
                if ( $title !== '' )
                    $attributes .= ' title="' . htmlspecialchars( $title, ENT_QUOTES, 'UTF-8' ) . '"';
                return '<a' . $attributes . '>' . $inner . '</a>';
            case 'embed': case 'embed-inline': case 'object':
                $state->warnings[] = array( 'code' => 'rich_text_left_out', 'message' => 'Embedded objects of the stored rich text are left out.' );
                return '';
            case 'anchor':
                return '';
            default:
                return $inner;
        }
    }

    protected static function linkHref( DOMElement $link, $state )
    {
        if ( $link->hasAttribute( 'url_id' ) )
        {
            $url = is_callable( $state->urlOf ) ? call_user_func( $state->urlOf, (int)$link->getAttribute( 'url_id' ) ) : null;
            if ( !is_string( $url ) || $url === '' || expLayoutsCoreSpecSanitizer::urlProblem( $url ) !== null )
            {
                $state->warnings[] = array( 'code' => 'link_not_kept', 'message' => 'A link of the stored rich text is kept as text.' );
                return null;
            }
            return $url;
        }
        if ( $link->hasAttribute( 'node_id' ) && ctype_digit( $link->getAttribute( 'node_id' ) ) )
            return '/content/view/full/' . (int)$link->getAttribute( 'node_id' );
        if ( $link->hasAttribute( 'anchor_name' ) && $link->getAttribute( 'anchor_name' ) !== '' && !$link->hasAttribute( 'object_id' ) )
            return '#' . $link->getAttribute( 'anchor_name' );
        $state->warnings[] = array( 'code' => 'link_not_kept', 'message' => 'A link to a content object of the stored rich text is kept as text.' );
        return null;
    }

    /**
     * Whether two ezxmltext values say the same (compared as the HTML they read as; link ids compared as ids).
     */
    public static function same( $xmlA, $xmlB )
    {
        $ids = function ( $id ) { return '/exp-url-id/' . (int)$id; };
        return self::toHtml( $xmlA, $ids ) === self::toHtml( $xmlB, $ids );
    }
}
