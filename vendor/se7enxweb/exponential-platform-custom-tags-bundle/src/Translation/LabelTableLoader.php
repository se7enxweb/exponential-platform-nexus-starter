<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Translation;

use Exponential\Platform\CustomTags\Library\Library;
use Symfony\Component\Translation\Loader\LoaderInterface;
use Symfony\Component\Translation\MessageCatalogue;

/**
 * Loads the bundle's compact translation tables, Resources/translations/<domain>.<locale>.exptable: a JSON object
 * of English text => translation, as the kernel's catalogues keep them (written by exponential:custom-tags:sync).
 *
 * - custom_tags: the table translates the English labels; the loader gives every library key whose English text it
 *   has (prefix.<tag>.label, .attributes.<name>.label, ...choices.<value>.label). The same label text is translated
 *   once however many tags use it, which keeps a language at about a tenth of a keyed XLIFF file.
 * - any other domain (custom_tags_texts): the English text is the message id, so the table is the catalogue.
 *
 * A key the table has no translation for is left out, and the translator falls back to English
 * (custom_tags.en.xliff). Symfony caches the result like any catalogue, so a page never reads the table.
 */
final class LabelTableLoader implements LoaderInterface
{
    const FORMAT = 'exptable';

    /** @var Library */
    private $library;
    /** @var string */
    private $prefix;

    /**
     * @param Library $library
     * @param string $translationPrefix
     */
    public function __construct( Library $library, $translationPrefix )
    {
        $this->library = $library;
        $this->prefix = (string)$translationPrefix;
    }

    /**
     * @param mixed $resource the table file
     * @param string $locale
     * @param string $domain
     * @return MessageCatalogue
     */
    public function load( $resource, $locale, $domain = 'messages' ): MessageCatalogue
    {
        $catalogue = new MessageCatalogue( (string)$locale );
        $catalogue->add( $this->messages( self::read( (string)$resource ), (string)$domain ), (string)$domain );
        if ( class_exists( 'Symfony\\Component\\Config\\Resource\\FileResource' ) && is_file( (string)$resource ) )
        {
            $catalogue->addResource( new \Symfony\Component\Config\Resource\FileResource( (string)$resource ) );
        }
        return $catalogue;
    }

    /**
     * @param string[] $table English text => translation
     * @param string $domain
     * @return string[] message id => translation
     */
    public function messages( array $table, $domain )
    {
        if ( $domain !== 'custom_tags' )
        {
            return $table;
        }
        $messages = array();
        $keys = new XliffCatalogue( $this->prefix );
        foreach ( $this->library->definitions() as $definition )
        {
            foreach ( $keys->keys( $definition ) as $key => $english )
            {
                if ( isset( $table[$english] ) )
                {
                    $messages[$key] = $table[$english];
                }
            }
        }
        return $messages;
    }

    /**
     * @param string $file
     * @return string[]
     */
    public static function read( $file )
    {
        $data = is_file( $file ) ? json_decode( (string)file_get_contents( $file ), true ) : null;
        if ( !is_array( $data ) )
        {
            throw new \InvalidArgumentException( "$file: expected a JSON object of English text => translation" );
        }
        $table = array();
        foreach ( $data as $english => $translation )
        {
            if ( is_string( $translation ) && $translation !== '' )
            {
                $table[(string)$english] = $translation;
            }
        }
        return $table;
    }

    /**
     * @param string[] $table
     * @return string the file contents: sorted, one entry per line, the same table gives the same bytes
     */
    public static function write( array $table )
    {
        ksort( $table, SORT_STRING );
        return json_encode( (object)$table, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . "\n";
    }

    /**
     * The locales of the tables in a directory.
     *
     * @param string $directory
     * @param string $domain
     * @return string[]
     */
    public static function locales( $directory, $domain = 'custom_tags' )
    {
        $locales = array();
        foreach ( glob( rtrim( $directory, '/' ) . '/' . $domain . '.*.' . self::FORMAT ) ?: array() as $file )
        {
            if ( preg_match( '/^' . preg_quote( $domain, '/' ) . '\.([A-Za-z_]+)\.' . self::FORMAT . '$/', basename( $file ), $match ) )
            {
                $locales[] = $match[1];
            }
        }
        sort( $locales );
        return $locales;
    }
}
