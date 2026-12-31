<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Validation;

use DOMDocument;
use DOMElement;
use DOMXPath;
use Exponential\Platform\CustomTags\Library\Attribute;
use Exponential\Platform\CustomTags\Library\Library;

/**
 * Checks the library tags of a rich text DocBook document: typed attribute values (min, max, pattern, URL schemes,
 * options, dates, location ids) and nesting (contains, allowed_children). Platform's own validator only checks
 * that a tag is configured and that required attributes are not empty.
 *
 * Tags that are not in the library are left alone (Platform's validator decides about them), and so are attributes
 * a library tag does not declare: stored content is never refused for what it already contains beyond that.
 */
final class DocumentValidator
{
    const DOCBOOK_NS = 'http://docbook.org/ns/docbook';

    /** @var Library */
    private $library;
    /** @var string[] */
    private $colorTokens;

    /**
     * @param Library $library
     * @param string[] $colorTokens
     */
    public function __construct( Library $library, array $colorTokens = Attribute::DEFAULT_COLOR_TOKENS )
    {
        $this->library = $library;
        $this->colorTokens = $colorTokens;
    }

    /**
     * @param DOMDocument $document
     * @return string[] English messages, each naming the tag and the line
     */
    public function validateDocument( DOMDocument $document )
    {
        $errors = array();
        $xpath = new DOMXPath( $document );
        $xpath->registerNamespace( 'docbook', self::DOCBOOK_NS );
        $elements = $xpath->query( '//docbook:eztemplate | //docbook:eztemplateinline' );
        if ( !$elements )
        {
            return $errors;
        }
        foreach ( $elements as $element )
        {
            if ( !$element instanceof DOMElement || $element->getAttribute( 'type' ) === 'style' )
            {
                continue;
            }
            $name = $element->getAttribute( 'name' );
            $definition = $this->library->resolve( $name );
            if ( !$definition )
            {
                continue;
            }
            $where = "custom tag '$name' (line " . $element->getLineNo() . ')';
            $values = array();
            $config = $xpath->query( './docbook:ezconfig/docbook:ezvalue', $element );
            if ( $config )
            {
                foreach ( $config as $value )
                {
                    if ( $value instanceof DOMElement )
                    {
                        $values[$value->getAttribute( 'key' )] = $value->textContent;
                    }
                }
            }
            $present = array();
            foreach ( $values as $key => $value )
            {
                $attribute = $definition->attribute( $key );
                if ( !$attribute )
                {
                    continue;
                }
                $present[$attribute->name()] = true;
                $problem = $attribute->validate( $value, $this->colorTokens );
                if ( $problem !== null )
                {
                    $errors[] = "$where: $problem";
                }
            }
            foreach ( $definition->attributes() as $attributeName => $attribute )
            {
                if ( $attribute->isRequired() && !isset( $present[$attributeName] ) && $attribute->defaultValue() === null )
                {
                    $errors[] = "$where: Attribute '$attributeName' is required";
                }
            }
            $children = $xpath->query( './docbook:ezcontent//docbook:eztemplate | ./docbook:ezcontent//docbook:eztemplateinline', $element );
            if ( $children )
            {
                foreach ( $children as $child )
                {
                    if ( !$child instanceof DOMElement || $child->getAttribute( 'type' ) === 'style' )
                    {
                        continue;
                    }
                    if ( $this->nearestTemplateAncestor( $child ) !== $element )
                    {
                        continue;
                    }
                    $childName = $child->getAttribute( 'name' );
                    $childDefinition = $this->library->resolve( $childName );
                    $childId = $childDefinition ? $childDefinition->id() : $childName;
                    $childInline = $child->localName === 'eztemplateinline';
                    if ( !$definition->mayContain( $childId, $childInline ) )
                    {
                        $errors[] = "$where: may not contain custom tag '$childName' (line " . $child->getLineNo() . ')';
                    }
                }
            }
        }
        return $errors;
    }

    /**
     * @param DOMElement $element
     * @return DOMElement|null
     */
    private function nearestTemplateAncestor( DOMElement $element )
    {
        for ( $node = $element->parentNode; $node; $node = $node->parentNode )
        {
            if ( $node instanceof DOMElement && $node->namespaceURI === self::DOCBOOK_NS
                 && ( $node->localName === 'eztemplate' || $node->localName === 'eztemplateinline' )
                 && $node->getAttribute( 'type' ) !== 'style' )
            {
                return $node;
            }
        }
        return null;
    }
}
