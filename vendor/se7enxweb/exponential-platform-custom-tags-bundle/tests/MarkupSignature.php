<?php

/**
 * The markup contract of a rendered custom tag, for comparing the bundle's ported templates with the kernel's
 * rendering (tests/fixtures/kernel-markup.json): the elements of the tag's root element in document order, each with
 * its name and sorted attributes (class, data-*, aria-*, role, href, src, ...), the selectors and hooks the kernel's
 * scripts and stylesheets rely on. Generated ids and formatted dates are normalized; nested library tags, the inner
 * content paragraph, script and link elements are left out. Text is not part of the contract.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

final class MarkupSignature
{
    /** The media fixtures of the kernel's gallery (expCustomTagGalleryWriterTest) */
    const IMAGE = array( 'url' => '/design/standard/images/class_1.png', 'width' => 128, 'height' => 128,
                         'full_url' => '/design/standard/images/class_1.png', 'alt' => 'Fixture photo', 'name' => 'Fixture photo',
                         'node_url' => '/media/fixture-photo' );
    const FILE = array( 'url' => '/content/download/9/99/file/fixture.mp4', 'name' => 'Fixture file', 'filename' => 'fixture.mp4',
                        'mime' => 'video/mp4', 'size' => 1048576, 'node_url' => '/media/fixture-file', 'poster' => false );

    /**
     * The values the kernel's gallery renders a tag with (expCustomTagLibraryRenderTest::tagBody()).
     *
     * @param \Exponential\Platform\CustomTags\Library\Definition $definition
     * @return string[]
     */
    public static function sampleValues( $definition )
    {
        $values = array();
        foreach ( $definition->attributes() as $name => $attribute )
        {
            $value = $attribute->defaultValue();
            if ( $value === null || $value === '' )
            {
                switch ( $attribute->type() )
                {
                    case 'number': $value = $attribute->min() !== null ? (string)$attribute->min() : '1'; break;
                    case 'url': $value = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'; break;
                    case 'color': $value = 'accent'; break;
                    case 'node': case 'image': $value = '2'; break;
                    case 'select': $options = $attribute->options(); $value = $options ? $options[0] : ''; break;
                    case 'boolean': $value = 'true'; break;
                    case 'date': $value = '2026-12-26'; break;
                    default: $value = 'Value';
                }
            }
            $values[$name] = is_bool( $value ) ? ( $value ? 'true' : 'false' ) : (string)$value;
        }
        return $values;
    }

    /**
     * @param \Exponential\Platform\CustomTags\Library\Definition $definition
     * @return string the inner content the gallery gives the tag
     */
    public static function sampleContent( $definition )
    {
        if ( $definition->isInline() || in_array( $definition->contains(), array( 'text', 'inline' ), true ) )
        {
            return 'Inside';
        }
        return $definition->contains() === 'none' ? '' : '<p>Inside</p>';
    }

    /**
     * @param string $html
     * @param string $id the tag id
     * @return string[]|null null when the tag's root element is not there
     */
    public static function of( $html, $id )
    {
        $document = new DOMDocument();
        $previous = libxml_use_internal_errors( true );
        $document->loadHTML( '<?xml encoding="utf-8"?><html><body>' . $html . '</body></html>', LIBXML_NONET );
        libxml_clear_errors();
        libxml_use_internal_errors( $previous );
        $nodes = ( new DOMXPath( $document ) )->query( '//*[@data-exp-tag="' . $id . '"]' );
        if ( !$nodes->length )
        {
            return null;
        }
        $elements = array();
        self::walk( $nodes->item( 0 ), $id, $elements, true );
        return $elements;
    }

    private static function walk( DOMNode $node, $id, array &$elements, $isRoot )
    {
        if ( !$node instanceof DOMElement )
        {
            return;
        }
        if ( !$isRoot && $node->hasAttribute( 'data-exp-tag' ) && $node->getAttribute( 'data-exp-tag' ) !== $id )
        {
            return;
        }
        if ( in_array( $node->tagName, array( 'script', 'link' ), true ) || ( !$isRoot && $node->tagName === 'p' && trim( $node->textContent ) === 'Inside' ) )
        {
            return;
        }
        $attributes = array();
        foreach ( $node->attributes as $attribute )
        {
            $value = preg_replace( '/exp-tag-[a-z0-9_\-]+?-\d+/', 'ID', $attribute->value );
            $value = preg_replace( '#\b\d{1,2}[/.]\d{1,2}[/.]\d{2,4}(?:,? \d{1,2}:\d{2}(?::\d{2})?)?#', 'DATE', $value );
            $attributes[] = $attribute->name . '=' . $value;
        }
        sort( $attributes );
        $elements[] = $node->tagName . '[' . implode( ' ', $attributes ) . ']';
        foreach ( $node->childNodes as $child )
        {
            self::walk( $child, $id, $elements, false );
        }
    }
}
