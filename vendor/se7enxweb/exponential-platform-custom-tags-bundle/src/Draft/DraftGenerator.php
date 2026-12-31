<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Draft;

use Exponential\Platform\CustomTags\Library\Attribute;
use Exponential\Platform\CustomTags\Library\Definition;
use Exponential\Platform\CustomTags\Library\Library;
use Exponential\Platform\CustomTags\Manifest\Manifest;
use Exponential\Platform\CustomTags\Translation\XliffCatalogue;
use Symfony\Component\Yaml\Yaml;

/**
 * Proposes Platform library entries for kernel tags the library does not have yet: library yaml per family,
 * a Twig template per tag and the XLIFF labels (English, and every shipped language the manifest carries).
 *
 * It writes drafts into a review directory and never touches the library itself: the Platform library owns its
 * definitions (decision 23). A person moves the reviewed files into src/Resources.
 *
 * The templates follow the content rules of the kernel library: every value is escaped by Twig, addresses pass
 * exp_custom_tag_url() (no javascript: or data: link), select and color values only become classes when they are
 * one of the defined options, labels are translated, and a third-party tag (consent) loads nothing from its
 * provider before the reader chose to: it renders the consent facade and a link that works without JavaScript.
 */
final class DraftGenerator
{
    /** Keys of a manifest tag that belong in the Platform library definition */
    const LIBRARY_KEYS = array( 'label', 'description', 'family', 'since', 'icon', 'inline', 'in_default_set', 'aliases',
                                'attribute_aliases', 'contains', 'allowed_children', 'interactive', 'consent', 'schema_type',
                                'schema_properties' );

    const ATTRIBUTE_KEYS = array( 'type', 'required', 'default', 'min', 'max', 'options', 'option_labels', 'pattern', 'schemes', 'label' );

    /** Select attributes that set the look of a tag only: a class, not a value shown to the reader */
    const PRESENTATION = array( 'variant', 'style', 'size', 'position', 'layout', 'tone', 'kind', 'theme', 'width',
                                'alignment', 'level', 'appearance', 'shape', 'density', 'columns', 'mode', 'provider',
                                'emphasis', 'spacing', 'border', 'shadow', 'ratio', 'aspect', 'orientation', 'icon' );

    /** @var Manifest */
    private $manifest;
    /** @var Library */
    private $library;
    /** @var string[] tag id => reason */
    private $exceptions;
    /** @var string */
    private $prefix;
    /** @var string[]|null the scripts the bundle ships (Resources/public/js), null for every script */
    private $scripts;
    /** @var string[]|null the family stylesheets the bundle ships (Resources/public/css), null for every one */
    private $stylesheets;
    /** @var string[] bundle locale => manifest (kernel) locale */
    private $locales;

    /**
     * @param Manifest $manifest
     * @param Library $library
     * @param string[] $exceptions
     * @param string $translationPrefix
     * @param string[]|null $scripts the script file names the bundle ships; a kernel script it does not ship is left out
     * @param string[] $locales bundle locale => manifest locale (de => ger-DE); only these languages are drafted
     *                          (exponential:custom-tags:sync takes over the labels of every shipped language)
     */
    public function __construct( Manifest $manifest, Library $library, array $exceptions, $translationPrefix, ?array $scripts = null, array $locales = array(), ?array $stylesheets = null )
    {
        $this->manifest = $manifest;
        $this->library = $library;
        $this->exceptions = $exceptions;
        $this->prefix = (string)$translationPrefix;
        $this->scripts = $scripts;
        $this->stylesheets = $stylesheets;
        $this->locales = $locales;
    }

    /**
     * The bundle locale of each manifest locale for the languages the bundle ships: the kernel locale whose region
     * is the language (de => ger-DE, fr => fre-FR), when exactly one manifest locale has it.
     *
     * @param string[] $bundleLocales
     * @param string[] $manifestLocales
     * @return string[] bundle locale => manifest locale
     */
    public static function localeMap( array $bundleLocales, array $manifestLocales )
    {
        $out = array();
        foreach ( $bundleLocales as $locale )
        {
            if ( $locale === 'en' )
            {
                continue;
            }
            $found = array();
            foreach ( $manifestLocales as $kernelLocale )
            {
                if ( $kernelLocale === $locale || preg_match( '/^[a-z]{3}-' . preg_quote( strtoupper( $locale ), '/' ) . '$/', $kernelLocale ) )
                {
                    $found[] = $kernelLocale;
                }
            }
            if ( count( $found ) === 1 )
            {
                $out[$locale] = $found[0];
            }
        }
        return $out;
    }

    /**
     * The kernel tags that need a draft: not in the library, not an exception, not trusted.
     *
     * @return array[] tag id => manifest entry
     */
    public function pending()
    {
        $out = array();
        $definitions = $this->library->definitions();
        foreach ( $this->manifest->tags() as $id => $tag )
        {
            if ( isset( $definitions[$id] ) || isset( $this->exceptions[$id] ) || !empty( $tag['trusted'] ) )
            {
                continue;
            }
            $out[$id] = $tag;
        }
        return $out;
    }

    /**
     * The draft files, relative path => contents. Nothing is written.
     *
     * @return string[]
     */
    public function files()
    {
        $files = array();
        $byFamily = array();
        $messages = array( 'en' => array() );
        $labels = $this->manifest->labels();
        $byManifestLocale = array_flip( $this->locales );
        foreach ( $this->pending() as $id => $tag )
        {
            $entry = self::libraryEntry( $tag, $this->scripts, $this->stylesheets );
            $definition = new Definition( $id, $entry );
            $byFamily[$definition->family()][$id] = $entry;
            $files['views/themes/standard/custom_tags/' . $id . '.html.twig'] = self::template( $definition );
            $catalogue = new XliffCatalogue( $this->prefix );
            $english = $catalogue->keys( $definition );
            $messages['en'] += $english;
            foreach ( $labels as $manifestLocale => $tags )
            {
                if ( !isset( $byManifestLocale[$manifestLocale] ) )
                {
                    continue;
                }
                $locale = $byManifestLocale[$manifestLocale];
                $messages[$locale] = ( isset( $messages[$locale] ) ? $messages[$locale] : array() )
                                   + self::translated( $english, isset( $tags[$id] ) ? $tags[$id] : array(), $definition, $this->prefix );
            }
        }
        foreach ( $byFamily as $family => $tags )
        {
            ksort( $tags );
            $files['config/library/' . $family . '.yaml'] = "# Draft from the kernel manifest " . $this->manifest->kernelVersion() . ": review, then merge into src/Resources/config/library/$family.yaml\n"
                                                          . Yaml::dump( array( 'tags' => $tags ), 6, 4 );
        }
        if ( $byFamily )
        {
            foreach ( $messages as $locale => $map )
            {
                $files['translations/custom_tags.' . $locale . '.xliff'] = XliffCatalogue::write( $locale, $map );
            }
        }
        ksort( $files );
        return $files;
    }

    /**
     * @param array $tag manifest entry
     * @param string[]|null $scripts the scripts the bundle ships, null for every script
     * @param string[]|null $stylesheets the family stylesheets the bundle ships, null for every one
     * @return array library yaml entry
     */
    public static function libraryEntry( array $tag, ?array $scripts = null, ?array $stylesheets = null )
    {
        $entry = array();
        foreach ( self::LIBRARY_KEYS as $key )
        {
            if ( !array_key_exists( $key, $tag ) )
            {
                continue;
            }
            $value = $tag[$key];
            if ( $value === '' || $value === array() || $value === null || $value === false )
            {
                continue;
            }
            $entry[$key] = $value;
        }
        if ( !empty( $tag['javascript'] ) )
        {
            $javascript = array_values( array_unique( array_map( 'basename', (array)$tag['javascript'] ) ) );
            if ( $scripts !== null )
            {
                $javascript = array_values( array_intersect( $javascript, $scripts ) );
            }
            if ( $javascript )
            {
                $entry['javascript'] = $javascript;
            }
        }
        if ( !empty( $tag['stylesheets'] ) )
        {
            $css = array_values( array_unique( array_map( 'basename', (array)$tag['stylesheets'] ) ) );
            if ( $stylesheets !== null )
            {
                $css = array_values( array_intersect( $css, $stylesheets ) );
            }
            if ( $css )
            {
                $entry['stylesheets'] = $css;
            }
        }
        if ( isset( $entry['contains'] ) && $entry['contains'] === 'any' )
        {
            unset( $entry['contains'] );
        }
        $attributes = array();
        foreach ( isset( $tag['attributes'] ) ? (array)$tag['attributes'] : array() as $name => $spec )
        {
            $attribute = array();
            foreach ( self::ATTRIBUTE_KEYS as $key )
            {
                if ( !array_key_exists( $key, $spec ) )
                {
                    continue;
                }
                $value = $spec[$key];
                if ( $value === '' || $value === array() || $value === null || ( $value === false && $key !== 'required' ) )
                {
                    continue;
                }
                if ( $key === 'required' && !$value )
                {
                    continue;
                }
                if ( $key === 'option_labels' )
                {
                    $value = self::optionLabels( (array)$value );
                    if ( !$value )
                    {
                        continue;
                    }
                }
                $attribute[$key] = $value;
            }
            $attributes[$name] = $attribute;
        }
        if ( $attributes )
        {
            $entry['attributes'] = $attributes;
        }
        return $entry;
    }

    /**
     * A starting Twig template: the shared root markup, translated labels, every value escaped, the inner content
     * raw (it is the rendered rich text). A tag with consent renders the consent facade instead.
     *
     * @param Definition $definition
     * @return string
     */
    public static function template( Definition $definition )
    {
        $id = $definition->id();
        $description = trim( $definition->label() . ( $definition->description() !== '' ? ': ' . $definition->description() : '' ) );
        $twig = "{#- Library tag $id (" . $definition->family() . ' family): ' . self::comment( $description ) . "\n"
              . "    Drafted from the kernel library: every value is escaped, addresses pass exp_custom_tag_url(), the inner\n"
              . "    content is the rendered rich text. Override per design: templates/themes/<theme>/custom_tags/$id.html.twig -#}\n"
              . "{%- set p = exp_custom_tag_params(name, params|default({})) -%}\n";
        if ( (string)$definition->get( 'consent', '' ) !== '' )
        {
            return $twig . self::consentTemplate( $definition );
        }
        $attributes = $definition->attributes();
        $hasTitle = isset( $attributes['title'] ) && in_array( $attributes['title']->type(), array( 'text', 'textarea' ), true );
        $inline = $definition->isInline();
        $classes = array();
        $fields = array();
        foreach ( $attributes as $name => $attribute )
        {
            if ( $name === 'title' && $hasTitle )
            {
                continue;
            }
            $value = self::param( $name );
            switch ( $attribute->type() )
            {
                case 'boolean':
                    $classes[] = '{% if ((' . $value . "|default('false')) ~ '')|lower in ['true', '1', 'yes', 'on'] %} exp-tag-" . self::css( $id ) . '--' . self::css( $name ) . '{% endif %}';
                    break;
                case 'select':
                case 'color':
                    $safe = array_values( array_filter( $attribute->options(), function ( $option ) { return (bool)preg_match( '/^[A-Za-z0-9_\-]{1,40}$/', $option ); } ) );
                    if ( $safe )
                    {
                        $classes[] = '{% if ' . $value . "|default('') in " . self::twigList( $safe ) . ' %} exp-tag-' . self::css( $id ) . '--' . self::css( $name ) . '-{{ ' . $value . ' }}{% endif %}';
                    }
                    if ( !in_array( $name, self::PRESENTATION, true ) && $attribute->type() === 'select' )
                    {
                        $fields[$name] = '{{ exp_custom_tag_choice_label(name, ' . self::string( $name ) . ', ' . $value . ') }}';
                    }
                    break;
                default:
                    $fields[$name] = self::valueMarkup( $name, $attribute, $inline );
            }
        }
        $element = $inline ? 'span' : ( $hasTitle ? 'section' : 'div' );
        $root = 'exp-tag exp-tag-' . self::css( $id ) . ' exp-tag-family-' . self::css( $definition->family() ) . implode( '', $classes );
        if ( $hasTitle && !$inline )
        {
            $twig .= "{%- set heading_id = p['title']|default('') is not empty ? exp_custom_tag_id(" . self::string( $id ) . ") : null -%}\n";
        }
        $twig .= '<' . $element . ' class="' . $root . '" data-exp-tag="' . $id . '"';
        if ( $hasTitle && !$inline )
        {
            $twig .= '{% if heading_id %} aria-labelledby="{{ heading_id }}"{% endif %}>' . "\n"
                   . "{%- if heading_id %}<p class=\"exp-tag__title\" id=\"{{ heading_id }}\">{{ p['title'] }}</p>{% endif -%}\n";
        }
        elseif ( $hasTitle )
        {
            $twig .= "{% if p['title']|default('') is not empty %} title=\"{{ p['title'] }}\"{% endif %}>";
        }
        else
        {
            $twig .= '>' . ( $inline ? '' : "\n" );
        }
        if ( $inline )
        {
            if ( $definition->contains() !== 'none' )
            {
                $twig .= '{{ content|default(\'\')|raw }}';
            }
            foreach ( $fields as $name => $markup )
            {
                $twig .= '{% if ' . self::param( $name ) . "|default('') is not empty %}<span class=\"exp-tag__value exp-tag__value--" . self::css( $name ) . '">' . $markup . '</span>{% endif %}';
            }
            return $twig . '</span>{{ exp_custom_tag_assets(' . self::string( $id ) . ") }}\n";
        }
        if ( $fields )
        {
            $any = array();
            foreach ( array_keys( $fields ) as $name )
            {
                $any[] = self::param( $name ) . "|default('') is not empty";
            }
            $twig .= '{%- if ' . implode( ' or ', $any ) . " %}<dl class=\"exp-tag__fields\">\n";
            foreach ( $fields as $name => $markup )
            {
                $twig .= '{%- if ' . self::param( $name ) . "|default('') is not empty %}<div class=\"exp-tag__field exp-tag__field--" . self::css( $name ) . '"><dt>{{ exp_custom_tag_attribute_label(name, ' . self::string( $name ) . ') }}</dt><dd>' . $markup . "</dd></div>{% endif %}\n";
            }
            $twig .= "</dl>{% endif -%}\n";
        }
        if ( $definition->contains() !== 'none' )
        {
            $twig .= "{%- if content|default('')|trim is not empty %}<div class=\"exp-tag__body\">{{ content|raw }}</div>{% endif -%}\n";
        }
        return $twig . '</' . $element . '>{{ exp_custom_tag_assets(' . self::string( $id ) . ") }}\n";
    }

    /**
     * @param Definition $definition
     * @return string the facade part of a consent tag's template
     */
    private static function consentTemplate( Definition $definition )
    {
        $id = $definition->id();
        $attributes = $definition->attributes();
        $title = isset( $attributes['title'] ) ? "p['title']|default('')" : "''";
        $twig = "{%- set consent = exp_custom_tag_consent(name, p) -%}\n"
              . "{%- set caption = $title is not empty ? $title : exp_custom_tag_label(name) -%}\n"
              . '<figure class="exp-tag exp-tag-consent exp-tag-' . self::css( $id ) . '" data-exp-tag="' . $id . "\">\n"
              . "{%- if consent %}<div class=\"exp-tag-consent__placeholder\" data-exp-consent-frame=\"{{ consent.frame }}\" data-exp-consent-title=\"{{ caption }}\" data-exp-consent-provider=\"{{ consent.provider_name }}\">\n"
              . "<p class=\"exp-tag-consent__notice\">{{ 'exponential.custom_tags.consent.notice'|trans({'%provider%': consent.provider_name}, 'custom_tags') }}</p>\n"
              . "<button type=\"button\" class=\"exp-tag-consent__load\" hidden>{{ 'exponential.custom_tags.consent.load'|trans({'%provider%': consent.provider_name}, 'custom_tags') }}</button>\n"
              . "{%- if consent.link %}<a class=\"exp-tag-consent__link\" href=\"{{ consent.link }}\" rel=\"noopener noreferrer\">{{ caption }} ({{ consent.provider_name }})</a>{% endif %}\n"
              . "</div>\n"
              . "{%- else %}<p class=\"exp-tag-consent__unavailable\">{{ 'exponential.custom_tags.consent.unavailable'|trans({}, 'custom_tags') }}</p>{% endif -%}\n";
        if ( $definition->contains() !== 'none' )
        {
            $twig .= "{%- if content|default('')|trim is not empty %}<figcaption class=\"exp-tag-consent__caption\">{{ content|raw }}</figcaption>{% endif -%}\n";
        }
        $twig .= "</figure>\n";
        $schema = (string)$definition->get( 'schema_type', '' );
        if ( $schema !== '' && preg_match( '/^[A-Za-z]{1,60}$/', $schema ) )
        {
            $twig .= "{%- if consent %}<script type=\"application/ld+json\">{{ {'@context': 'https://schema.org', '@type': " . self::string( $schema )
                   . ", 'name': caption, 'embedUrl': consent.frame, 'url': consent.link}|json_encode(constant('JSON_UNESCAPED_SLASHES') b-or constant('JSON_HEX_TAG') b-or constant('JSON_HEX_AMP'))|raw }}</script>{% endif -%}\n";
        }
        return $twig . '{{ exp_custom_tag_assets(' . self::string( $id ) . ") }}\n";
    }

    /**
     * The markup of one value by its type; Twig escapes it.
     *
     * @param string $name
     * @param Attribute $attribute
     * @param bool $inline
     * @return string
     */
    private static function valueMarkup( $name, Attribute $attribute, $inline )
    {
        $value = self::param( $name );
        switch ( $attribute->type() )
        {
            case 'url':
            case 'node':
                $text = $attribute->type() === 'url' ? $value : 'exp_custom_tag_attribute_label(name, ' . self::string( $name ) . ')';
                return '{% set href = exp_custom_tag_url(' . $value . ') %}{% if href %}<a href="{{ href }}">{{ ' . $text . ' }}</a>{% else %}{{ ' . $text . ' }}{% endif %}';
            case 'image':
                return '{% set href = exp_custom_tag_url(' . $value . ') %}{% if href %}<a href="{{ href }}">{{ exp_custom_tag_attribute_label(name, ' . self::string( $name ) . ') }}</a>{% endif %}';
            case 'date':
                return '<time datetime="{{ ' . $value . ' }}">{{ ' . $value . ' }}</time>';
            case 'textarea':
                return $inline ? '{{ ' . $value . ' }}' : '{{ ' . $value . '|nl2br }}';
            default:
                return '{{ ' . $value . ' }}';
        }
    }

    /**
     * @param string $name an attribute name
     * @return string the Twig expression of its value
     */
    private static function param( $name )
    {
        return 'p[' . self::string( $name ) . ']';
    }

    /**
     * @param string $text
     * @return string a single-quoted Twig string
     */
    private static function string( $text )
    {
        return "'" . str_replace( array( '\\', "'" ), array( '\\\\', "\\'" ), (string)$text ) . "'";
    }

    /**
     * @param string[] $values
     * @return string a Twig list of strings
     */
    private static function twigList( array $values )
    {
        return '[' . implode( ', ', array_map( array( __CLASS__, 'string' ), $values ) ) . ']';
    }

    /**
     * @param string $text
     * @return string a class name part (lower case, _ becomes -)
     */
    private static function css( $text )
    {
        return trim( preg_replace( '/[^a-z0-9\-]+/', '-', strtolower( str_replace( '_', '-', (string)$text ) ) ), '-' );
    }

    /**
     * @param string $text
     * @return string text safe inside a Twig comment, on one line
     */
    private static function comment( $text )
    {
        return str_replace( array( '#}', '{#', "\n", "\r" ), array( '# }', '{ #', ' ', ' ' ), (string)$text );
    }

    /**
     * @param array $labels option value => label
     * @return string[] only the labels that differ from the value in words
     */
    private static function optionLabels( array $labels )
    {
        $out = array();
        foreach ( $labels as $value => $text )
        {
            $text = (string)$text;
            if ( $text !== '' && $text !== ucfirst( str_replace( '_', ' ', (string)$value ) ) )
            {
                $out[(string)$value] = $text;
            }
        }
        return $out;
    }

    /**
     * @param string[] $english key => English text
     * @param array $labels the manifest's labels of one tag in one language
     * @param Definition $definition
     * @param string $prefix
     * @return string[]
     */
    private static function translated( array $english, array $labels, Definition $definition, $prefix )
    {
        $out = $english;
        foreach ( array_merge( array( $definition->id() ), $definition->aliases() ) as $name )
        {
            $base = $prefix . '.' . $name;
            if ( isset( $labels['label'] ) && $labels['label'] !== '' )
            {
                $out[$base . '.label'] = $labels['label'];
            }
            if ( isset( $labels['description'] ) && $labels['description'] !== '' )
            {
                $out[$base . '.description'] = $labels['description'];
            }
            foreach ( isset( $labels['attributes'] ) ? (array)$labels['attributes'] : array() as $attribute => $text )
            {
                if ( isset( $out[$base . '.attributes.' . $attribute . '.label'] ) && $text !== '' )
                {
                    $out[$base . '.attributes.' . $attribute . '.label'] = $text;
                }
            }
            foreach ( isset( $labels['choices'] ) ? (array)$labels['choices'] : array() as $attribute => $choices )
            {
                foreach ( (array)$choices as $value => $text )
                {
                    $key = $base . '.attributes.' . $attribute . '.choices.' . $value . '.label';
                    if ( isset( $out[$key] ) && $text !== '' )
                    {
                        $out[$key] = $text;
                    }
                }
            }
        }
        return $out;
    }
}
