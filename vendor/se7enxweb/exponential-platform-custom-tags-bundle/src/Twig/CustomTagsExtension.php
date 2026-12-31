<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Twig;

use Exponential\Platform\CustomTags\Consent\ConsentFacade;
use Exponential\Platform\CustomTags\Consent\VideoFacade;
use Exponential\Platform\CustomTags\Library\Attribute;
use Exponential\Platform\CustomTags\Library\Library;
use Exponential\Platform\CustomTags\Media\MediaResolver;
use Twig\Extension\AbstractExtension;
use Twig\TwigFunction;

/**
 * exp_custom_tag_assets(id): the stylesheet and the scripts a library tag needs, each written once per page.
 * exp_custom_tag_label(id): the label of a tag in the current language (English when there is no translation).
 * exp_custom_tag_params(name, params): the values by canonical attribute name (attribute aliases resolved, defaults
 *     filled in), so one template serves a tag and every alias it is stored under.
 * exp_custom_tag_video(url, start): the consent facade of a video address, or null.
 * exp_custom_tag_id(name): a page-unique element id for a tag (aria-labelledby and the like).
 * exp_custom_tag_consent(name, params): the consent facade of a third-party tag (its consent kind), or null when the
 *     content cannot be shown. Nothing is loaded from the provider before the reader chose to.
 * exp_custom_tag_attribute_label(name, attribute): the label of an attribute in the current language.
 * exp_custom_tag_choice_label(name, attribute, value): the label of a select or color value in the current language.
 * exp_custom_tag_url(value): an address safe for href (http, https, mailto, tel; a location link when a router can
 *     generate it), or '' for anything else.
 *
 * The templates ported from the kernel library (the tags with a script, and those whose meaning lies in their
 * elements) read their values the way the kernel's templates read $customtag:
 * exp_custom_tag(name, params): attr (printable strings: a safe address, a class-safe color, '1' or '' for a
 *     boolean, the ISO date), value (typed: number, bool, location id, array( iso, timestamp ) for a date, the
 *     default for an empty or invalid value), id (page-unique) and label.
 * exp_custom_tag_text(english, params): a text of the kernel's tag templates in the current language
 *     (translation domain custom_tags_texts; the English text is the id).
 * exp_custom_tag_date(timestamp, format, custom): a date as the kernel's l10n / datetime operators write it.
 * exp_custom_tag_time(month, day, year): a timestamp (the kernel's makedate); without arguments the current time.
 * exp_custom_tag_int(value): the integer part of a number.
 * exp_custom_tag_size(bytes): a file size as the kernel's si( 'byte', 'auto' ) writes it (1.00 MB; under 1 kB in bytes).
 * exp_custom_tag_media(kind, parameters): an image, images, a file or files of the repository (MediaResolver).
 * exp_custom_tag_media_labels(): the data-exp-l-* attributes with the button labels the media scripts use.
 * exp_custom_tag_jsonld(name, tag, content): the schema.org JSON-LD element of a tag that declares a schema type.
 */
final class CustomTagsExtension extends AbstractExtension
{
    const PUBLIC_PATH = '/bundles/exponentialplatformcustomtags/';

    /** @var Library */
    private $library;
    /** @var bool */
    private $enabled;
    /** @var bool[] */
    private $written = array();
    /** @var int */
    private $counter = 0;
    /** @var object|null a translator (trans( id, parameters, domain )) */
    private $translator;
    /** @var string */
    private $prefix;
    /** @var ConsentFacade|null */
    private $consent;
    /** @var string */
    private $consentFile;
    /** @var string[] */
    private $consentHosts;
    /** @var object|null a request stack (getCurrentRequest()) */
    private $requestStack;
    /** @var object|null a router (generate( route, parameters )) */
    private $router;
    /** @var bool whether the stylesheets are linked */
    private $stylesheets = true;
    /** @var MediaResolver|object|null a resolver (fetch( kind, parameters )) */
    private $media;

    /** The media scripts' button labels: data-exp-l-<key> => English text (kernel customtag/media_labels.tpl) */
    const MEDIA_LABELS = array( 'prev' => 'Previous', 'next' => 'Next', 'play' => 'Play', 'pause' => 'Pause', 'close' => 'Close',
                                'zoomin' => 'Zoom in', 'zoomout' => 'Zoom out', 'left' => 'Look left', 'right' => 'Look right',
                                'on' => 'Sound on', 'off' => 'Sound off', 'read' => 'Read aloud', 'stop' => 'Stop',
                                'swap' => 'Show the other image', 'position' => 'Position' );

    /** The translation domain of the template texts */
    const TEXT_DOMAIN = 'custom_tags_texts';

    /**
     * @param Library $library
     * @param bool $enabled
     * @param object|null $translator
     * @param string $translationPrefix
     * @param string $consentFile consent-providers.yaml ('' for the bundle's own)
     * @param string[] $consentHosts the project's consent_frame_hosts
     * @param object|null $requestStack
     * @param object|null $router
     */
    public function __construct( Library $library, $enabled = true, $translator = null, $translationPrefix = '', $consentFile = '', array $consentHosts = array(), $requestStack = null, $router = null )
    {
        $this->consentFile = $consentFile !== '' ? (string)$consentFile : dirname( __DIR__ ) . '/Resources/config/consent-providers.yaml';
        $this->consentHosts = $consentHosts;
        $this->requestStack = is_object( $requestStack ) && method_exists( $requestStack, 'getCurrentRequest' ) ? $requestStack : null;
        $this->router = is_object( $router ) && method_exists( $router, 'generate' ) ? $router : null;
        $this->library = $library;
        $this->enabled = (bool)$enabled;
        $this->translator = is_object( $translator ) && method_exists( $translator, 'trans' ) ? $translator : null;
        $this->prefix = (string)$translationPrefix;
    }

    /** @return TwigFunction[] */
    public function getFunctions(): array
    {
        return array(
            new TwigFunction( 'exp_custom_tag_assets', array( $this, 'assets' ), array( 'is_safe' => array( 'html' ) ) ),
            new TwigFunction( 'exp_custom_tag_label', array( $this, 'label' ) ),
            new TwigFunction( 'exp_custom_tag_params', array( $this, 'params' ) ),
            new TwigFunction( 'exp_custom_tag_video', array( VideoFacade::class, 'video' ) ),
            new TwigFunction( 'exp_custom_tag_id', array( $this, 'elementId' ) ),
            new TwigFunction( 'exp_custom_tag_consent', array( $this, 'consent' ) ),
            new TwigFunction( 'exp_custom_tag_attribute_label', array( $this, 'attributeLabel' ) ),
            new TwigFunction( 'exp_custom_tag_choice_label', array( $this, 'choiceLabel' ) ),
            new TwigFunction( 'exp_custom_tag_url', array( $this, 'url' ) ),
            new TwigFunction( 'exp_custom_tag', array( $this, 'tag' ) ),
            new TwigFunction( 'exp_custom_tag_text', array( $this, 'text' ) ),
            new TwigFunction( 'exp_custom_tag_date', array( $this, 'date' ) ),
            new TwigFunction( 'exp_custom_tag_time', array( $this, 'time' ) ),
            new TwigFunction( 'exp_custom_tag_int', array( $this, 'integer' ) ),
            new TwigFunction( 'exp_custom_tag_size', array( $this, 'size' ) ),
            new TwigFunction( 'exp_custom_tag_media', array( $this, 'media' ) ),
            new TwigFunction( 'exp_custom_tag_media_labels', array( $this, 'mediaLabels' ), array( 'is_safe' => array( 'html' ) ) ),
            new TwigFunction( 'exp_custom_tag_jsonld', array( $this, 'jsonLd' ), array( 'is_safe' => array( 'html' ) ) ),
        );
    }

    /**
     * @param string $name a tag id or alias
     * @return string HTML
     */
    public function assets( $name )
    {
        if ( !$this->enabled )
        {
            return '';
        }
        $html = '';
        $files = $this->stylesheets ? array( 'css/customtags.css' ) : array();
        $definition = $this->library->resolve( (string)$name );
        if ( $definition )
        {
            foreach ( $this->stylesheets ? $definition->get( 'stylesheets', array() ) : array() as $stylesheet )
            {
                $files[] = 'css/' . $stylesheet;
            }
            foreach ( $definition->get( 'javascript', array() ) as $script )
            {
                $files[] = 'js/' . $script;
            }
        }
        foreach ( $files as $file )
        {
            if ( isset( $this->written[$file] ) )
            {
                continue;
            }
            $this->written[$file] = true;
            $url = htmlspecialchars( self::PUBLIC_PATH . $file, ENT_QUOTES, 'UTF-8' );
            $html .= substr( $file, -4 ) === '.css'
                ? '<link rel="stylesheet" href="' . $url . '">'
                : '<script src="' . $url . '" defer></script>';
        }
        return $html;
    }

    /**
     * @param string $name
     * @return string
     */
    public function label( $name )
    {
        $definition = $this->library->resolve( (string)$name );
        if ( !$definition )
        {
            return (string)$name;
        }
        if ( $this->translator && $this->prefix !== '' )
        {
            $key = $this->prefix . '.' . $definition->id() . '.label';
            $text = (string)$this->translator->trans( $key, array(), 'custom_tags' );
            if ( $text !== '' && $text !== $key )
            {
                return $text;
            }
        }
        return $definition->label();
    }

    /**
     * @param string $name the stored tag name
     * @param array|null $params the stored values
     * @return array canonical attribute name => value (defaults for missing values, unknown names kept)
     */
    public function params( $name, $params )
    {
        $params = is_array( $params ) ? $params : array();
        $definition = $this->library->resolve( (string)$name );
        if ( !$definition )
        {
            return $params;
        }
        $out = array();
        foreach ( $params as $key => $value )
        {
            $attribute = $definition->attribute( (string)$key );
            $canonical = $attribute ? $attribute->name() : (string)$key;
            if ( !isset( $out[$canonical] ) || $canonical === (string)$key )
            {
                $out[$canonical] = $value;
            }
        }
        foreach ( $definition->attributes() as $attributeName => $attribute )
        {
            if ( ( !isset( $out[$attributeName] ) || $out[$attributeName] === '' ) && $attribute->defaultValue() !== null )
            {
                $out[$attributeName] = $attribute->defaultValue();
            }
        }
        return $out;
    }

    /**
     * @param string $name
     * @return string
     */
    public function elementId( $name )
    {
        $this->counter++;
        return 'exp-tag-' . preg_replace( '/[^A-Za-z0-9_\-]/', '', (string)$name ) . '-' . $this->counter;
    }

    /**
     * @param string $name a tag id or alias
     * @param array|null $params the values (exp_custom_tag_params())
     * @return array|null array( kind, provider, provider_name, frame, link )
     */
    public function consent( $name, $params )
    {
        $definition = $this->library->resolve( (string)$name );
        if ( !$definition || (string)$definition->get( 'consent', '' ) === '' )
        {
            return null;
        }
        if ( $this->consent === null )
        {
            $this->consent = ConsentFacade::fromFile( $this->consentFile, $this->consentHosts );
        }
        $host = 'localhost';
        $request = $this->requestStack ? $this->requestStack->getCurrentRequest() : null;
        if ( is_object( $request ) && method_exists( $request, 'getHost' ) )
        {
            $host = (string)$request->getHost();
        }
        return $this->consent->facade( (string)$definition->get( 'consent' ), is_array( $params ) ? $params : array(), $host );
    }

    /**
     * @param string $name
     * @param string $attribute
     * @return string
     */
    public function attributeLabel( $name, $attribute )
    {
        $definition = $this->library->resolve( (string)$name );
        $spec = $definition ? $definition->attribute( (string)$attribute ) : null;
        if ( !$spec )
        {
            return (string)$attribute;
        }
        return $this->translated( $definition->id() . '.attributes.' . $spec->name() . '.label', $spec->label() );
    }

    /**
     * @param string $name
     * @param string $attribute
     * @param string $value
     * @return string
     */
    public function choiceLabel( $name, $attribute, $value )
    {
        $definition = $this->library->resolve( (string)$name );
        $spec = $definition ? $definition->attribute( (string)$attribute ) : null;
        if ( !$spec )
        {
            return (string)$value;
        }
        return $this->translated( $definition->id() . '.attributes.' . $spec->name() . '.choices.' . $value . '.label', $spec->optionLabel( $value ) );
    }

    /**
     * @param mixed $value an address or a location link (ezlocation://N, eznode://N)
     * @return string
     */
    public function url( $value )
    {
        $value = is_scalar( $value ) ? trim( (string)$value ) : '';
        if ( $value === '' || preg_match( '/[\x00-\x20\x7f"<>\\\\]/', $value ) )
        {
            return '';
        }
        if ( preg_match( '#^(?:ezlocation|eznode)://(\d+)$#', $value, $match ) || ctype_digit( $value ) )
        {
            $locationId = isset( $match[1] ) ? (int)$match[1] : (int)$value;
            foreach ( array( 'ibexa.url.alias', 'ez_urlalias' ) as $route )
            {
                if ( !$this->router )
                {
                    break;
                }
                try
                {
                    return (string)$this->router->generate( $route, array( 'locationId' => $locationId ) );
                }
                catch ( \Throwable $e )
                {
                    continue;
                }
            }
            return '';
        }
        if ( preg_match( '#^(https?)://[A-Za-z0-9.\-\[\]:]+(?:[/?\#]|$)#i', $value ) || preg_match( '#^(?:mailto|tel):[^/]#i', $value ) )
        {
            return $value;
        }
        if ( preg_match( '#^/(?!/)#', $value ) )
        {
            return $value;
        }
        return '';
    }

    /**
     * @param string $key the key below the translation prefix
     * @param string $english
     * @return string
     */
    private function translated( $key, $english )
    {
        if ( $this->translator && $this->prefix !== '' )
        {
            $key = $this->prefix . '.' . $key;
            $text = (string)$this->translator->trans( $key, array(), 'custom_tags' );
            if ( $text !== '' && $text !== $key )
            {
                return $text;
            }
        }
        return (string)$english;
    }

    /**
     * Whether the stylesheets (the shared customtags.css and the family stylesheets) are linked; a project with its
     * own styles switches them off (setting stylesheets: false). The scripts are linked either way.
     *
     * @param bool $enabled
     */
    public function setStylesheets( $enabled )
    {
        $this->stylesheets = (bool)$enabled;
    }

    /** @param MediaResolver|object|null $media the bundle's MediaResolver, or a project's object with fetch( kind, parameters ) */
    public function setMediaResolver( $media )
    {
        $this->media = is_object( $media ) && method_exists( $media, 'fetch' ) ? $media : null;
    }

    /**
     * The values of a tag the way the kernel's templates read $customtag.
     *
     * @param string $name the stored tag name
     * @param array|null $params the stored values
     * @return array array( attr, value, id, label )
     */
    public function tag( $name, $params )
    {
        $definition = $this->library->resolve( (string)$name );
        $values = $this->params( $name, $params );
        $attr = array();
        $typed = array();
        foreach ( $definition ? $definition->attributes() : array() as $attributeName => $attribute )
        {
            $value = isset( $values[$attributeName] ) && is_scalar( $values[$attributeName] ) ? (string)$values[$attributeName] : '';
            $typed[$attributeName] = $this->typed( $attribute, $value );
            $attr[$attributeName] = self::printable( $attribute, $typed[$attributeName] );
        }
        return array( 'attr' => $attr, 'value' => $typed, 'id' => $this->elementId( $definition ? $definition->id() : $name ),
                      'label' => $this->label( $name ) );
    }

    /**
     * The typed value of a stored value: the default when it is empty or invalid, null (false for a boolean) when
     * there is none (the kernel's expCustomTagAttribute::normalize()).
     *
     * @param Attribute $attribute
     * @param string $value
     * @return mixed
     */
    private function typed( Attribute $attribute, $value )
    {
        if ( trim( $value ) === '' || $attribute->validate( $value ) !== null )
        {
            $default = $attribute->defaultValue();
            if ( $default === null || $attribute->validate( (string)$default ) !== null )
            {
                return $attribute->type() === 'boolean' ? false : null;
            }
            $value = (string)$default;
        }
        $value = trim( $value );
        switch ( $attribute->type() )
        {
            case 'number':
                return preg_match( '/^-?[0-9]+$/', $value ) ? (int)$value : (float)$value;
            case 'boolean':
                return in_array( strtolower( $value ), array( 'true', '1', 'yes', 'on' ), true );
            case 'node':
            case 'image':
                return (int)preg_replace( '#^(?:ezlocation|eznode)://#', '', $value );
            case 'date':
                $time = strtotime( substr( $value, 0, 10 ) . ' 00:00:00 UTC' );
                return $time === false ? null : array( 'iso' => gmdate( 'Y-m-d', $time ), 'timestamp' => $time );
            case 'url':
                return $this->url( $value );
            case 'color':
                return preg_match( '/^[a-z][a-z0-9-]{0,63}$/', strtolower( $value ) ) ? strtolower( $value ) : null;
            default:
                return $value;
        }
    }

    /**
     * @param Attribute $attribute
     * @param mixed $typed
     * @return string the printable form (Twig escapes it)
     */
    private static function printable( Attribute $attribute, $typed )
    {
        if ( is_bool( $typed ) )
        {
            return $typed ? '1' : '';
        }
        if ( is_array( $typed ) )
        {
            return isset( $typed['iso'] ) ? (string)$typed['iso'] : '';
        }
        return $typed === null ? '' : (string)$typed;
    }

    /**
     * @param string $english a text of the kernel's tag templates
     * @param array|null $params placeholder => value
     * @return string
     */
    public function text( $english, $params = array() )
    {
        $english = (string)$english;
        $params = is_array( $params ) ? array_map( function ( $value ) { return is_scalar( $value ) ? (string)$value : ''; }, $params ) : array();
        if ( $this->translator )
        {
            $text = (string)$this->translator->trans( $english, $params, self::TEXT_DOMAIN );
            if ( $text !== '' )
            {
                return $text;
            }
        }
        return strtr( $english, $params );
    }

    /**
     * @param mixed $timestamp
     * @param string $format shortdate, date, shortdatetime, datetime, shorttime, time, or custom (with $custom)
     * @param string $custom the kernel's custom format: %X writes PHP's date( 'X' )
     * @return string
     */
    public function date( $timestamp, $format = 'shortdate', $custom = '' )
    {
        if ( !is_numeric( $timestamp ) )
        {
            return '';
        }
        $timestamp = (int)$timestamp;
        if ( (string)$format === 'custom' )
        {
            return (string)preg_replace_callback( '/%([A-Za-z%])/', function ( $match ) use ( $timestamp ) {
                return $match[1] === '%' ? '%' : gmdate( $match[1], $timestamp );
            }, (string)$custom );
        }
        $styles = array( 'shortdate' => array( 3, -1, 'Y-m-d' ), 'date' => array( 1, -1, 'j F Y' ),
                         'shortdatetime' => array( 3, 3, 'Y-m-d H:i' ), 'datetime' => array( 1, 3, 'j F Y H:i' ),
                         'shorttime' => array( -1, 3, 'H:i' ), 'time' => array( -1, 2, 'H:i:s' ) );
        $style = isset( $styles[$format] ) ? $styles[$format] : $styles['shortdate'];
        if ( class_exists( 'IntlDateFormatter' ) )
        {
            $formatter = new \IntlDateFormatter( $this->locale(), $style[0], $style[1], 'UTC' );
            $text = $formatter->format( $timestamp );
            if ( is_string( $text ) && $text !== '' )
            {
                return $text;
            }
        }
        return gmdate( $style[2], $timestamp );
    }

    /**
     * The kernel's makedate( month, day, year ) as a UTC timestamp; without arguments the current time.
     *
     * @param int|null $month
     * @param int|null $day
     * @param int|null $year
     * @return int
     */
    public function time( $month = null, $day = null, $year = null )
    {
        if ( $month === null )
        {
            return time();
        }
        return (int)gmmktime( 0, 0, 0, (int)$month, $day === null ? 1 : (int)$day, $year === null ? (int)gmdate( 'Y' ) : (int)$year );
    }

    /**
     * @param mixed $value
     * @return int
     */
    public function integer( $value )
    {
        return is_numeric( $value ) ? (int)$value : 0;
    }

    /**
     * A file size with a binary prefix and two decimals in the current language, as the kernel's
     * si( 'byte', 'auto' ) writes it: 1.00 MB, 512.00 kB; a size under one kilobyte is the plain number of bytes.
     *
     * @param mixed $bytes
     * @return string
     */
    public function size( $bytes )
    {
        $bytes = is_numeric( $bytes ) ? (float)$bytes : 0.0;
        $prefixes = array( 60 => 'E', 50 => 'P', 40 => 'T', 30 => 'G', 20 => 'M', 10 => 'k' );
        foreach ( $prefixes as $power => $prefix )
        {
            $factor = pow( 2, $power );
            if ( abs( $bytes ) >= $factor )
            {
                $value = $bytes / $factor;
                if ( class_exists( 'NumberFormatter' ) )
                {
                    $formatter = new \NumberFormatter( $this->locale(), \NumberFormatter::DECIMAL );
                    $formatter->setAttribute( \NumberFormatter::MIN_FRACTION_DIGITS, 2 );
                    $formatter->setAttribute( \NumberFormatter::MAX_FRACTION_DIGITS, 2 );
                    $number = $formatter->format( $value );
                }
                else
                {
                    $number = number_format( $value, 2, '.', ',' );
                }
                return $number . ' ' . $prefix . 'B';
            }
        }
        return ( $bytes == (int)$bytes ? (string)(int)$bytes : (string)$bytes ) . ' B';
    }

    /**
     * @param string $kind image, images, file or files
     * @param array|null $parameters node_id / parent_node_id, alias, kind, limit
     * @return array|null|false an image or file (false when there is none), or a list
     */
    public function media( $kind, $parameters = array() )
    {
        $list = substr( (string)$kind, -1 ) === 's';
        $result = $this->media ? $this->media->fetch( (string)$kind, is_array( $parameters ) ? $parameters : array() ) : null;
        if ( $list )
        {
            return is_array( $result ) ? $result : array();
        }
        return is_array( $result ) ? $result : false;
    }

    /** @return string the data-exp-l-* attributes (with a leading space) */
    public function mediaLabels()
    {
        $html = '';
        foreach ( self::MEDIA_LABELS as $key => $english )
        {
            $html .= ' data-exp-l-' . $key . '="' . htmlspecialchars( $this->text( $english ), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8' ) . '"';
        }
        return $html;
    }

    /**
     * @param string $name
     * @param array $tag exp_custom_tag()
     * @param string $content the rendered inner content
     * @return string a <script type="application/ld+json"> element (data, not code) or ''
     */
    public function jsonLd( $name, $tag, $content = '' )
    {
        $definition = $this->library->resolve( (string)$name );
        $type = $definition ? (string)$definition->get( 'schema_type', '' ) : '';
        if ( $type === '' || !preg_match( '/^[A-Za-z]{1,60}$/', $type ) )
        {
            return '';
        }
        $values = is_array( $tag ) && isset( $tag['value'] ) && is_array( $tag['value'] ) ? $tag['value'] : array();
        $data = array( '@context' => 'https://schema.org', '@type' => $type );
        foreach ( (array)$definition->get( 'schema_properties', array() ) as $property => $source )
        {
            $value = null;
            if ( $source === '@content' )
            {
                $value = self::plain( $content );
            }
            elseif ( array_key_exists( $source, $values ) )
            {
                $value = $values[$source];
                if ( is_array( $value ) )
                {
                    $value = isset( $value['iso'] ) ? $value['iso'] : null;
                }
                elseif ( is_string( $value ) )
                {
                    $value = self::plain( $value );
                }
            }
            if ( $value !== null && $value !== '' && $value !== false )
            {
                $data[(string)$property] = $value;
            }
        }
        if ( count( $data ) === 2 )
        {
            return '';
        }
        $json = json_encode( $data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE
                                    | JSON_UNESCAPED_SLASHES | JSON_PARTIAL_OUTPUT_ON_ERROR );
        return '<script type="application/ld+json">' . ( $json === false ? 'null' : $json ) . '</script>';
    }

    /**
     * @param mixed $value
     * @return string text without markup, control characters or runs of white space
     */
    private static function plain( $value )
    {
        if ( !is_scalar( $value ) )
        {
            return '';
        }
        $value = html_entity_decode( strip_tags( (string)$value ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
        $value = (string)preg_replace( '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $value );
        return trim( (string)preg_replace( '/\s+/u', ' ', $value ) );
    }

    /** @return string the locale of the current request, or the default */
    private function locale()
    {
        $request = $this->requestStack ? $this->requestStack->getCurrentRequest() : null;
        if ( is_object( $request ) && method_exists( $request, 'getLocale' ) )
        {
            return (string)$request->getLocale();
        }
        return class_exists( 'Locale' ) ? (string)\Locale::getDefault() : 'en';
    }

    /** Forget what was written (long-running workers: one page per request). */
    public function reset(): void
    {
        $this->written = array();
        $this->counter = 0;
    }
}
