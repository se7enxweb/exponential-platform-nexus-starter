<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Translation;

use DOMDocument;
use DOMXPath;
use Exponential\Platform\CustomTags\Library\Definition;
use Exponential\Platform\CustomTags\Library\TypeMap;

/**
 * The library's labels as XLIFF 1.2 files (custom_tags.<locale>.xliff), with the key scheme the rich text editor
 * looks up: <prefix>.<tag>.label, .description, .attributes.<attribute>.label and
 * .attributes.<attribute>.choices.<value>.label. Aliases get the keys of their own name too, because the editor
 * shows the stored name when such a tag is edited.
 */
final class XliffCatalogue
{
    /** @var string */
    private $prefix;
    /** @var array locale => key => text */
    private $messages = array();

    /**
     * @param string $prefix e.g. ibexa_richtext.custom_tags
     * @param array $messages locale => key => text
     */
    public function __construct( $prefix, array $messages = array() )
    {
        $this->prefix = (string)$prefix;
        $this->messages = $messages;
    }

    /**
     * Reads every custom_tags.<locale>.xliff of a directory.
     *
     * @param string $prefix
     * @param string $directory
     * @param string $domain
     * @return self
     */
    public static function fromDirectory( $prefix, $directory, $domain = 'custom_tags' )
    {
        $messages = array();
        $files = glob( rtrim( $directory, '/' ) . '/' . $domain . '.*.xliff' );
        sort( $files );
        foreach ( $files as $file )
        {
            if ( !preg_match( '/\.([A-Za-z_\-]+)\.xliff$/', $file, $match ) )
            {
                continue;
            }
            $messages[$match[1]] = self::read( $file );
        }
        return new self( $prefix, $messages );
    }

    /**
     * @param string $file
     * @return string[] key => target (source when there is no target)
     */
    public static function read( $file )
    {
        $document = new DOMDocument();
        $text = (string)file_get_contents( $file );
        if ( stripos( $text, '<!DOCTYPE' ) !== false || !$document->loadXML( $text, LIBXML_NONET ) )
        {
            throw new \InvalidArgumentException( "$file is not a valid XLIFF file" );
        }
        $xpath = new DOMXPath( $document );
        $xpath->registerNamespace( 'x', 'urn:oasis:names:tc:xliff:document:1.2' );
        $out = array();
        foreach ( $xpath->query( '//x:trans-unit' ) as $unit )
        {
            $source = $xpath->query( './x:source', $unit )->item( 0 );
            $target = $xpath->query( './x:target', $unit )->item( 0 );
            $key = $unit->getAttribute( 'resname' ) !== '' ? $unit->getAttribute( 'resname' ) : ( $source ? $source->textContent : '' );
            if ( $key === '' )
            {
                continue;
            }
            $out[$key] = $target && $target->textContent !== '' ? $target->textContent : ( $source ? $source->textContent : '' );
        }
        return $out;
    }

    /** @return string[] */
    public function locales()
    {
        $locales = array_keys( $this->messages );
        sort( $locales );
        return $locales;
    }

    /**
     * Every key a tag needs, with its English text.
     *
     * @param Definition $definition
     * @return string[] key => English text
     */
    public function keys( Definition $definition )
    {
        $out = array();
        foreach ( array_merge( array( $definition->id() ), $definition->aliases() ) as $name )
        {
            $base = $this->prefix . '.' . $name;
            $out[$base . '.label'] = $definition->label();
            $out[$base . '.description'] = $definition->description() !== '' ? $definition->description() : $definition->label();
            foreach ( $definition->attributes() as $attributeName => $attribute )
            {
                $out[$base . '.attributes.' . $attributeName . '.label'] = $attribute->label();
                foreach ( TypeMap::platformType( $attribute ) === 'choice' ? TypeMap::choices( $attribute ) : array() as $choice )
                {
                    $out[$base . '.attributes.' . $attributeName . '.choices.' . $choice . '.label'] = $attribute->optionLabel( $choice );
                }
            }
        }
        return $out;
    }

    /**
     * @param Definition $definition
     * @return array locale => missing keys
     */
    public function missingKeys( Definition $definition )
    {
        $out = array();
        $keys = array_keys( $this->keys( $definition ) );
        foreach ( $this->locales() as $locale )
        {
            $missing = array_values( array_diff( $keys, array_keys( $this->messages[$locale] ) ) );
            if ( $missing )
            {
                $out[$locale] = $missing;
            }
        }
        return $out;
    }

    /**
     * An XLIFF 1.2 document, keys sorted, byte-stable.
     *
     * @param string $locale e.g. en, de
     * @param string[] $messages key => text
     * @param string $domain
     * @return string
     */
    public static function write( $locale, array $messages, $domain = 'custom_tags' )
    {
        ksort( $messages );
        $escape = function ( $text )
        {
            return htmlspecialchars( (string)$text, ENT_XML1 | ENT_QUOTES, 'UTF-8' );
        };
        $xml = "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n"
             . "<xliff xmlns=\"urn:oasis:names:tc:xliff:document:1.2\" version=\"1.2\">\n"
             . '  <file source-language="en" target-language="' . $escape( $locale ) . '" datatype="plaintext" original="' . $escape( $domain ) . "\">\n"
             . "    <body>\n";
        foreach ( $messages as $key => $text )
        {
            $xml .= '      <trans-unit id="' . sha1( $key ) . '" resname="' . $escape( $key ) . "\">\n"
                  . '        <source>' . $escape( $key ) . "</source>\n"
                  . '        <target>' . $escape( $text ) . "</target>\n"
                  . "      </trans-unit>\n";
        }
        return $xml . "    </body>\n  </file>\n</xliff>\n";
    }
}
