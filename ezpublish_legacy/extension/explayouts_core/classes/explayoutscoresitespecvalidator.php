<?php
/**
 * Checks a site spec and returns it normalised. No database: what the installation holds comes in as a catalog
 * (content classes and their fields, the layout catalog of expLayoutsCoreSpecCatalog) and as callables of the
 * context, so the checks run in unit tests as they run on a site.
 *
 *   $result = expLayoutsCoreSiteSpecValidator::validate( $spec, $catalog, $context );
 *   $result['ok'], ['errors'], ['warnings']   errors and warnings: code, path (JSON pointer), message
 *   $result['site']                           the normalised spec (when ok), see normalised() below
 *   $result['counts']                         items, layouts, rules, settings
 *
 * $catalog:
 *   classes         identifier => array( identifier, name, is_container, fields => identifier => array( datatype,
 *                   required, max_length, min, max, options (names, ezselection), multiple ) )
 *   denied_classes  class identifiers a spec may not create (users, user groups: accounts are made elsewhere)
 *   layouts         the layout catalog (expLayoutsCoreSpecCatalog::build())
 *   limits          max_spec_bytes, max_items, max_depth, max_field_bytes, max_layouts, max_rules
 *
 * $context:
 *   node_exists, object_exists  callable( int ) => bool for ids written as numbers (default: not checked)
 *   layout_exists               callable( string identifier ) => bool, for rules of layouts the spec does not hold
 *   existing_item               callable( string remote id ) => array( node_id (null when not published), object_id ) of
 *                               content the site holds already, or null. Required fields are required of new items
 *                               only, and a reference to an existing item is checked with its real ids.
 *   layout_validate             callable( array layout spec ) => result of expLayoutsCoreSpecValidator::validate();
 *                               the service checks an existing layout against what it holds. Default: as a new layout.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreSiteSpecValidator
{
    /** Ids the checks give content items that do not exist yet; never real ids. */
    const PLACEHOLDER_NODE = 2000000000;
    const PLACEHOLDER_OBJECT = 2100000000;

    public static $defaultLimits = array(
        'max_spec_bytes' => 4194304,
        'max_items' => 1000,
        'max_depth' => 10,
        'max_field_bytes' => 262144,
        'max_layouts' => 50,
        'max_rules' => 200,
    );

    /** The datatypes a spec can set, and how. */
    public static $datatypes = array( 'ezstring', 'eztext', 'ezinteger', 'ezfloat', 'ezboolean', 'ezemail', 'ezurl', 'ezkeyword',
                                      'ezdate', 'ezdatetime', 'ezselection', 'ezxmltext' );

    /** The keys of site.settings and the site.ini values they set. */
    public static $settings = array(
        'site_name' => 'SiteSettings/SiteName',
        'meta_description' => 'SiteSettings/MetaDataArray[description]',
        'meta_keywords' => 'SiteSettings/MetaDataArray[keywords]',
        'meta_author' => 'SiteSettings/MetaDataArray[author]',
        'meta_copyright' => 'SiteSettings/MetaDataArray[copyright]',
    );

    protected $catalog;
    protected $context;
    protected $limits;
    protected $errors = array();
    protected $warnings = array();
    protected $items = array();
    protected $itemIndex = array();
    protected $remoteIds = array();
    protected $layoutIdentifiers = array();

    protected function __construct( array $catalog, array $context )
    {
        $this->catalog = $catalog + array( 'classes' => array(), 'denied_classes' => array( 'user', 'user_group' ), 'layouts' => array() );
        $this->limits = ( isset( $catalog['limits'] ) && is_array( $catalog['limits'] ) ? $catalog['limits'] : array() ) + self::$defaultLimits;
        $this->context = $context + array( 'node_exists' => null, 'object_exists' => null, 'layout_exists' => null, 'layout_validate' => null, 'existing_item' => null );
    }

    public static function validate( $spec, array $catalog, array $context = array() )
    {
        $validator = new static( $catalog, $context );
        return $validator->run( $spec );
    }

    protected function error( $code, $path, $message )
    {
        $this->errors[] = array( 'code' => $code, 'path' => $path, 'message' => $message );
    }

    protected function warning( $code, $path, $message )
    {
        $this->warnings[] = array( 'code' => $code, 'path' => $path, 'message' => $message );
    }

    protected static function isList( $value )
    {
        return is_array( $value ) && ( !$value || array_keys( $value ) === range( 0, count( $value ) - 1 ) );
    }

    protected static function isMap( $value )
    {
        return is_array( $value ) && ( !$value || array_keys( $value ) !== range( 0, count( $value ) - 1 ) );
    }

    protected static function pointer( $path, $key )
    {
        return $path . '/' . str_replace( array( '~', '/' ), array( '~0', '~1' ), (string)$key );
    }

    protected function unknownKeys( array $data, array $allowed, $path )
    {
        foreach ( array_keys( $data ) as $key )
            if ( !in_array( (string)$key, $allowed, true ) )
                $this->error( 'unknown_property', self::pointer( $path, $key ), 'Unknown property "' . $key . '"; allowed: ' . implode( ', ', $allowed ) . '.' );
    }

    protected function plain( $value, $path, $label, $maxChars = 255, $singleLine = true )
    {
        if ( !is_string( $value ) )
        {
            $this->error( 'invalid_type', $path, $label . ' is text.' );
            return null;
        }
        $problem = expLayoutsCoreSpecSanitizer::plainTextProblem( $value );
        if ( $problem === null && $singleLine && preg_match( '/[\r\n\t]/', $value ) )
            $problem = 'is one line of text (no line breaks or tabs)';
        if ( $problem !== null )
        {
            $this->error( 'markup_not_allowed', $path, $label . ' ' . $problem . '.' );
            return null;
        }
        if ( mb_strlen( $value, 'UTF-8' ) > $maxChars )
        {
            $this->error( 'value_too_long', $path, $label . ' is at most ' . $maxChars . ' characters.' );
            return null;
        }
        return $value;
    }

    protected function run( $spec )
    {
        if ( is_string( $spec ) )
        {
            $spec = expLayoutsCoreSiteSpecFormat::decode( $spec, $error, (int)$this->limits['max_spec_bytes'] );
            if ( $spec === null )
                return $this->result( array( array( 'code' => 'invalid_json', 'path' => '', 'message' => $error ) ) );
        }
        else
            $spec = expLayoutsCoreSpecFormat::plain( $spec );
        if ( !self::isMap( $spec ) || !$spec )
            return $this->result( array( array( 'code' => 'invalid_spec', 'path' => '', 'message' => 'A site spec is a JSON object.' ) ) );
        $encoded = json_encode( $spec );
        if ( $encoded === false )
            return $this->result( array( array( 'code' => 'invalid_spec', 'path' => '', 'message' => 'The site spec holds text that is not UTF-8.' ) ) );
        if ( strlen( $encoded ) > (int)$this->limits['max_spec_bytes'] )
            return $this->result( array( array( 'code' => 'spec_too_large', 'path' => '', 'message' => 'The site spec is larger than ' . (int)$this->limits['max_spec_bytes'] . ' bytes.' ) ) );
        if ( !isset( $spec['format'] ) || $spec['format'] !== expLayoutsCoreSiteSpecFormat::FORMAT )
            return $this->result( array( array( 'code' => 'format_unknown', 'path' => '/format', 'message' => '"format" must be "' . expLayoutsCoreSiteSpecFormat::FORMAT . '".' ) ) );
        if ( !isset( $spec['version'] ) || !is_int( $spec['version'] ) )
            return $this->result( array( array( 'code' => 'version_unsupported', 'path' => '/version', 'message' => '"version" must be the number 1.' ) ) );
        if ( $spec['version'] !== expLayoutsCoreSiteSpecFormat::VERSION )
            return $this->result( array( array( 'code' => 'version_unsupported', 'path' => '/version', 'message' => 'Version ' . $spec['version'] . ' of the site spec is not known here; this installation reads version 1.' ) ) );

        $this->unknownKeys( $spec, array( 'format', 'version', 'site', 'content', 'layouts', 'rules', 'settings' ), '' );

        $site = $this->checkSite( isset( $spec['site'] ) ? $spec['site'] : null );
        $content = $this->checkContent( isset( $spec['content'] ) ? $spec['content'] : array(), $site ? $site['identifier'] : 'site' );
        $layouts = $this->checkLayouts( isset( $spec['layouts'] ) ? $spec['layouts'] : array() );
        $rules = $this->checkRules( isset( $spec['rules'] ) ? $spec['rules'] : array(), $layouts );
        $settings = $this->checkSettings( isset( $spec['settings'] ) ? $spec['settings'] : array() );

        if ( $this->errors )
            return $this->result( $this->errors );
        return array(
            'ok' => true,
            'errors' => array(),
            'warnings' => $this->warnings,
            'site' => array(
                'site' => $site,
                'parent' => $content['parent'],
                'items' => $this->items,
                'layouts' => $layouts,
                'rules' => $rules,
                'settings' => $settings,
            ),
            'counts' => array( 'items' => count( $this->items ), 'layouts' => count( $layouts ), 'rules' => count( $rules ), 'settings' => count( $settings ) ),
        );
    }

    protected function result( array $errors )
    {
        return array( 'ok' => false, 'errors' => $errors, 'warnings' => $this->warnings, 'counts' => array( 'items' => 0, 'layouts' => 0, 'rules' => 0, 'settings' => 0 ) );
    }

    // ------------------------------------------------------------------ site, settings

    protected function checkSite( $site )
    {
        if ( !self::isMap( $site ) || !$site )
        {
            $this->error( 'invalid_type', '/site', '"site" is an object with "identifier" (and "name").' );
            return null;
        }
        $this->unknownKeys( $site, array( 'identifier', 'name' ), '/site' );
        if ( !isset( $site['identifier'] ) || !is_string( $site['identifier'] ) || !preg_match( expLayoutsCoreSiteSpecFormat::SITE_PATTERN, $site['identifier'] ) )
        {
            $this->error( 'invalid_identifier', '/site/identifier', 'site.identifier is 1-40 lower-case letters, digits, "_" or "-", starting with a letter or digit.' );
            return null;
        }
        $name = isset( $site['name'] ) ? $this->plain( $site['name'], '/site/name', 'site.name' ) : null;
        return array( 'identifier' => $site['identifier'], 'name' => $name === null ? $site['identifier'] : $name );
    }

    protected function checkSettings( $settings )
    {
        if ( $settings === array() || $settings === null )
            return array();
        if ( !self::isMap( $settings ) )
        {
            $this->error( 'invalid_type', '/settings', '"settings" is an object.' );
            return array();
        }
        $out = array();
        foreach ( $settings as $key => $value )
        {
            $path = self::pointer( '/settings', $key );
            if ( !isset( self::$settings[$key] ) )
            {
                $this->error( 'unknown_setting', $path, 'Unknown setting "' . $key . '"; a spec sets only: ' . implode( ', ', array_keys( self::$settings ) ) . '.' );
                continue;
            }
            $value = $this->plain( $value, $path, 'The setting ' . $key, $key === 'site_name' ? 255 : 1000 );
            if ( $value !== null )
                $out[$key] = $value;
        }
        ksort( $out );
        return $out;
    }

    // ------------------------------------------------------------------ content

    protected function checkContent( $content, $siteIdentifier )
    {
        $out = array( 'parent' => 2 );
        if ( !self::isMap( $content ) )
        {
            $this->error( 'invalid_type', '/content', '"content" is an object with "parent" and "items".' );
            return $out;
        }
        $this->unknownKeys( $content, array( 'parent', 'items' ), '/content' );
        if ( isset( $content['parent'] ) )
        {
            $parent = $content['parent'];
            if ( is_int( $parent ) && $parent > 0 )
            {
                if ( is_callable( $this->context['node_exists'] ) && !call_user_func( $this->context['node_exists'], $parent ) )
                    $this->error( 'node_not_found', '/content/parent', 'There is no node ' . $parent . ' you may read.' );
                $out['parent'] = $parent;
            }
            elseif ( self::isMap( $parent ) && count( $parent ) === 1 && isset( $parent['remote_id'] ) && is_string( $parent['remote_id'] )
                     && preg_match( expLayoutsCoreSiteSpecFormat::REMOTE_ID_PATTERN, $parent['remote_id'] ) )
                $out['parent'] = array( 'remote_id' => $parent['remote_id'] );
            else
                $this->error( 'invalid_type', '/content/parent', '"parent" is a node id or { "remote_id": "..." } (default: 2, the top of the content tree).' );
        }
        $items = isset( $content['items'] ) ? $content['items'] : array();
        if ( !self::isList( $items ) )
            $this->error( 'invalid_type', '/content/items', '"items" is a list.' );
        else
        {
            // ids first, so a reference may name an item that comes later
            $this->collectIds( $items, '/content/items', $siteIdentifier, 1 );
            $this->checkItems( $items, '/content/items', null, 1 );
        }
        return $out;
    }

    protected function collectIds( array $items, $path, $site, $depth )
    {
        foreach ( $items as $index => $item )
        {
            $itemPath = $path . '/' . $index;
            if ( !self::isMap( $item ) || !isset( $item['id'] ) )
                continue;
            if ( !is_string( $item['id'] ) || !preg_match( expLayoutsCoreSiteSpecFormat::ITEM_PATTERN, $item['id'] ) )
            {
                $this->error( 'invalid_identifier', $itemPath . '/id', 'An item id is 1-50 letters, digits, "_" or "-".' );
                continue;
            }
            if ( isset( $this->itemIndex[$item['id']] ) )
            {
                $this->error( 'duplicate_item', $itemPath . '/id', 'The item id "' . $item['id'] . '" is used twice.' );
                continue;
            }
            $remoteId = expLayoutsCoreSiteSpecFormat::defaultRemoteId( $site, $item['id'] );
            if ( isset( $item['remote_id'] ) )
            {
                if ( !is_string( $item['remote_id'] ) || !preg_match( expLayoutsCoreSiteSpecFormat::REMOTE_ID_PATTERN, $item['remote_id'] ) )
                    $this->error( 'invalid_identifier', $itemPath . '/remote_id', 'A remote id is 1-100 letters, digits, "_", ".", ":" or "-".' );
                else
                    $remoteId = $item['remote_id'];
            }
            if ( isset( $this->remoteIds[$remoteId] ) )
                $this->error( 'duplicate_item', $itemPath . '/remote_id', 'The remote id "' . $remoteId . '" is used twice.' );
            $this->remoteIds[$remoteId] = true;
            $this->itemIndex[$item['id']] = array( 'index' => count( $this->itemIndex ), 'remote_id' => $remoteId );
            if ( $depth < (int)$this->limits['max_depth'] && isset( $item['children'] ) && self::isList( $item['children'] ) )
                $this->collectIds( $item['children'], $itemPath . '/children', $site, $depth + 1 );
        }
    }

    protected function checkItems( array $items, $path, $parentId, $depth )
    {
        if ( $depth > (int)$this->limits['max_depth'] )
        {
            $this->error( 'too_deep', $path, 'The content tree of a spec is at most ' . (int)$this->limits['max_depth'] . ' levels deep.' );
            return;
        }
        foreach ( $items as $index => $item )
        {
            $itemPath = $path . '/' . $index;
            if ( count( $this->items ) >= (int)$this->limits['max_items'] )
            {
                $this->error( 'too_many_items', $itemPath, 'A spec holds at most ' . (int)$this->limits['max_items'] . ' content items.' );
                return;
            }
            if ( !self::isMap( $item ) )
            {
                $this->error( 'invalid_type', $itemPath, 'An item is an object with "id", "class" and "fields".' );
                continue;
            }
            $this->unknownKeys( $item, array( 'id', 'class', 'remote_id', 'fields', 'children' ), $itemPath );
            if ( !isset( $item['id'] ) )
            {
                $this->error( 'invalid_identifier', $itemPath . '/id', 'Every item has an "id", which other parts of the spec use as "@<id>".' );
                continue;
            }
            if ( !is_string( $item['id'] ) || !isset( $this->itemIndex[$item['id']] ) )
                continue;
            $class = isset( $item['class'] ) && is_string( $item['class'] ) ? $item['class'] : null;
            $definition = $class !== null && isset( $this->catalog['classes'][$class] ) ? $this->catalog['classes'][$class] : null;
            if ( $class === null )
                $this->error( 'unknown_class', $itemPath . '/class', 'Every item names its content class ("class").' );
            elseif ( in_array( $class, (array)$this->catalog['denied_classes'], true ) )
                $this->error( 'class_not_allowed', $itemPath . '/class', 'Content of the class "' . $class . '" is not made through site specs.' );
            elseif ( !$definition )
                $this->error( 'unknown_class', $itemPath . '/class', 'There is no content class "' . $class . '" here.' );

            $fields = isset( $item['fields'] ) ? $item['fields'] : array();
            $normalised = array();
            $existing = $this->existing( $item['id'] );
            if ( !self::isMap( $fields ) )
                $this->error( 'invalid_type', $itemPath . '/fields', '"fields" is an object: field identifier => value.' );
            elseif ( $definition && !in_array( $class, (array)$this->catalog['denied_classes'], true ) )
                $normalised = $this->checkFields( $fields, $definition, $itemPath . '/fields', $existing === null );

            $this->items[] = array(
                'id' => $item['id'],
                'remote_id' => $this->itemIndex[$item['id']]['remote_id'],
                'class' => $class,
                'parent' => $parentId,
                'depth' => $depth,
                'path' => $itemPath,
                'fields' => $normalised,
            );

            if ( isset( $item['children'] ) )
            {
                if ( !self::isList( $item['children'] ) )
                    $this->error( 'invalid_type', $itemPath . '/children', '"children" is a list of items.' );
                elseif ( $item['children'] )
                {
                    if ( $definition && empty( $definition['is_container'] ) )
                        $this->error( 'not_a_container', $itemPath . '/children', 'Content of the class "' . $class . '" holds no children.' );
                    $this->checkItems( $item['children'], $itemPath . '/children', $item['id'], $depth + 1 );
                }
            }
        }
    }

    protected function checkFields( array $fields, array $class, $path, $creating = true )
    {
        $out = array();
        foreach ( $fields as $identifier => $value )
        {
            $identifier = (string)$identifier;
            $fieldPath = self::pointer( $path, $identifier );
            if ( !isset( $class['fields'][$identifier] ) )
            {
                $this->error( 'unknown_field', $fieldPath, 'The class "' . $class['identifier'] . '" has no field "' . $identifier . '"; it has: ' . implode( ', ', array_keys( $class['fields'] ) ) . '.' );
                continue;
            }
            $field = $class['fields'][$identifier];
            if ( !in_array( $field['datatype'], self::$datatypes, true ) )
            {
                $this->error( 'unsupported_datatype', $fieldPath, 'The field "' . $identifier . '" is of the type ' . $field['datatype'] . ', which a site spec does not set (it takes: ' . implode( ', ', self::$datatypes ) . ').' );
                continue;
            }
            $normalised = $this->checkValue( $field + array( 'required' => false ), $value, $fieldPath, $identifier, $creating );
            if ( $normalised !== null )
                $out[$identifier] = $normalised;
        }
        foreach ( $class['fields'] as $identifier => $field )
            if ( $creating && !empty( $field['required'] ) && !array_key_exists( $identifier, $fields ) && in_array( $field['datatype'], self::$datatypes, true ) )
                $this->error( 'required_field_missing', $path, 'The field "' . $identifier . '" of "' . $class['identifier'] . '" is required.' );
        ksort( $out );
        return $out;
    }

    /**
     * A field value as the text the datatype's fromString() takes (ezxmltext: the cleaned HTML), null on an error.
     */
    protected function checkValue( array $field, $value, $path, $identifier, $creating = true )
    {
        $label = 'The field "' . $identifier . '"';
        $maxBytes = (int)$this->limits['max_field_bytes'];
        // content the site holds already may keep a required field empty (the field of an information collector)
        $required = !empty( $field['required'] ) && $creating;
        // no value: the stored form of an empty number, date or link
        if ( $value === '' && in_array( $field['datatype'], array( 'ezinteger', 'ezfloat', 'ezdate', 'ezdatetime', 'ezurl', 'ezemail', 'ezkeyword', 'ezselection', 'ezxmltext' ), true ) )
            return '';
        if ( is_string( $value ) && strlen( $value ) > $maxBytes )
        {
            $this->error( 'value_too_long', $path, $label . ' is at most ' . $maxBytes . ' bytes.' );
            return null;
        }
        switch ( $field['datatype'] )
        {
            case 'ezstring':
                if ( is_int( $value ) || is_float( $value ) )
                    $value = (string)$value;
                $max = isset( $field['max_length'] ) && (int)$field['max_length'] > 0 ? (int)$field['max_length'] : 255;
                $value = $this->plain( $value, $path, $label, $max );
                if ( $value !== null && $required && trim( $value ) === '' )
                {
                    $this->error( 'required_field_missing', $path, $label . ' is required and may not be empty.' );
                    return null;
                }
                return $value;
            case 'eztext':
                $value = $this->plain( $value, $path, $label, $maxBytes, false );
                if ( $value !== null && $required && trim( $value ) === '' )
                {
                    $this->error( 'required_field_missing', $path, $label . ' is required and may not be empty.' );
                    return null;
                }
                return $value;
            case 'ezinteger':
                if ( is_string( $value ) && preg_match( '/^-?[0-9]{1,18}$/', $value ) )
                    $value = (int)$value;
                if ( !is_int( $value ) )
                {
                    $this->error( 'invalid_field_value', $path, $label . ' is a whole number.' );
                    return null;
                }
                if ( ( isset( $field['min'] ) && $field['min'] !== null && $value < $field['min'] ) || ( isset( $field['max'] ) && $field['max'] !== null && $value > $field['max'] ) )
                {
                    $this->error( 'invalid_field_value', $path, $label . ' is from ' . ( isset( $field['min'] ) ? $field['min'] : '...' ) . ' to ' . ( isset( $field['max'] ) ? $field['max'] : '...' ) . '.' );
                    return null;
                }
                return (string)$value;
            case 'ezfloat':
                if ( is_string( $value ) && is_numeric( $value ) )
                    $value = (float)$value;
                if ( !is_int( $value ) && !( is_float( $value ) && is_finite( $value ) ) )
                {
                    $this->error( 'invalid_field_value', $path, $label . ' is a number.' );
                    return null;
                }
                return (string)$value;
            case 'ezboolean':
                if ( $value === true || $value === 1 || $value === '1' )
                    return '1';
                if ( $value === false || $value === 0 || $value === '0' )
                    return '0';
                $this->error( 'invalid_field_value', $path, $label . ' is true or false.' );
                return null;
            case 'ezemail':
                $value = $this->plain( $value, $path, $label, 255 );
                if ( $value === null )
                    return null;
                if ( $value !== '' && filter_var( $value, FILTER_VALIDATE_EMAIL ) === false )
                {
                    $this->error( 'invalid_field_value', $path, $label . ' is an e-mail address.' );
                    return null;
                }
                return $value;
            case 'ezurl':
                $text = '';
                if ( self::isMap( $value ) )
                {
                    $this->unknownKeys( $value, array( 'url', 'text' ), $path );
                    $text = isset( $value['text'] ) ? $this->plain( $value['text'], $path . '/text', $label . ' (text)' ) : '';
                    $value = isset( $value['url'] ) ? $value['url'] : '';
                }
                elseif ( is_string( $value ) && strpos( $value, '|' ) !== false )
                {
                    // the stored form, as exp:layouts:spec export writes it: "<address>|<text>"
                    list( $value, $text ) = explode( '|', $value, 2 );
                    $text = $this->plain( $text, $path, $label . ' (text)' );
                }
                $value = $this->plain( $value, $path, $label, 2000 );
                if ( $value === null || $text === null )
                    return null;
                $problem = expLayoutsCoreSpecSanitizer::urlProblem( $value );
                if ( $problem !== null || strpos( $value, '|' ) !== false )
                {
                    $this->error( 'unsafe_url', $path, $label . ' ' . ( $problem !== null ? $problem : 'may not contain "|"' ) . '.' );
                    return null;
                }
                return $text !== '' ? $value . '|' . $text : $value;
            case 'ezkeyword':
                $words = is_string( $value ) ? explode( ',', $value ) : $value;
                if ( !self::isList( $words ) )
                {
                    $this->error( 'invalid_field_value', $path, $label . ' is a list of keywords (or one text with commas).' );
                    return null;
                }
                $clean = array();
                foreach ( $words as $index => $word )
                {
                    $word = $this->plain( is_string( $word ) ? trim( $word ) : $word, $path . ( is_string( $value ) ? '' : '/' . $index ), 'A keyword', 255 );
                    if ( $word === null )
                        return null;
                    if ( strpos( $word, ',' ) !== false )
                    {
                        $this->error( 'invalid_field_value', $path . '/' . $index, 'A keyword holds no comma.' );
                        return null;
                    }
                    if ( $word !== '' && !in_array( $word, $clean, true ) )
                        $clean[] = $word;
                }
                return implode( ', ', $clean );
            case 'ezdate':
            case 'ezdatetime':
                if ( is_string( $value ) && preg_match( '/^-?[0-9]{1,12}$/', $value ) )
                    $value = (int)$value;
                if ( is_int( $value ) )
                    return (string)$value;
                $pattern = $field['datatype'] === 'ezdate' ? '/^\d{4}-\d{2}-\d{2}$/' : '/^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2})?([+\-]\d{2}:?\d{2}|Z)?)?$/';
                if ( !is_string( $value ) || !preg_match( $pattern, $value ) || ( $time = strtotime( $value ) ) === false
                     || !checkdate( (int)substr( $value, 5, 2 ), (int)substr( $value, 8, 2 ), (int)substr( $value, 0, 4 ) ) )
                {
                    $this->error( 'invalid_field_value', $path, $label . ' is a date' . ( $field['datatype'] === 'ezdate' ? ' (YYYY-MM-DD)' : ' and time (YYYY-MM-DDTHH:MM[:SS][+HH:MM])' ) . ' or a Unix time.' );
                    return null;
                }
                return (string)$time;
            case 'ezselection':
                $names = is_string( $value ) ? ( $value === '' ? array() : explode( '|', $value ) ) : $value;
                if ( !self::isList( $names ) )
                {
                    $this->error( 'invalid_field_value', $path, $label . ' is an option name, or a list of them.' );
                    return null;
                }
                $options = isset( $field['options'] ) ? (array)$field['options'] : array();
                if ( count( $names ) > 1 && empty( $field['multiple'] ) )
                {
                    $this->error( 'invalid_field_value', $path, $label . ' takes one option.' );
                    return null;
                }
                foreach ( $names as $name )
                    if ( !is_string( $name ) || !in_array( $name, $options, true ) || strpos( $name, '|' ) !== false )
                    {
                        $this->error( 'invalid_field_value', $path, $label . ' is one of: ' . implode( ', ', $options ) . '.' );
                        return null;
                    }
                return implode( '|', $names );
            case 'ezxmltext':
                if ( !is_string( $value ) )
                {
                    $this->error( 'invalid_type', $path, $label . ' is HTML text.' );
                    return null;
                }
                if ( !mb_check_encoding( $value, 'UTF-8' ) )
                {
                    $this->error( 'invalid_field_value', $path, $label . ' is not valid UTF-8.' );
                    return null;
                }
                expLayoutsCoreSiteSpecXmlText::fromHtml( $value, function () { return 1; }, $warnings );
                foreach ( $warnings as $warning )
                    $this->warning( $warning['code'], $path, $label . ': ' . $warning['message'] );
                return $value;
        }
        return null;
    }

    // ------------------------------------------------------------------ references

    /**
     * Resolves a reference during the checks: a placeholder id for an item of the spec.
     */
    public function placeholder( $kind, $item )
    {
        if ( !isset( $this->itemIndex[$item] ) )
            return null;
        $existing = $this->existing( $item );
        $id = $existing ? ( $kind === 'object' ? $existing['object_id'] : $existing['node_id'] ) : null;
        if ( $id )
            return (int)$id;
        return ( $kind === 'object' ? self::PLACEHOLDER_OBJECT : self::PLACEHOLDER_NODE ) + $this->itemIndex[$item]['index'];
    }

    /** @var array item id => existing_item answer */
    protected $existingMemo = array();

    /**
     * What the site holds of an item already (existing_item of the context), or null.
     */
    protected function existing( $item )
    {
        if ( !isset( $this->itemIndex[$item] ) || !is_callable( $this->context['existing_item'] ) )
            return null;
        if ( !array_key_exists( $item, $this->existingMemo ) )
        {
            $answer = call_user_func( $this->context['existing_item'], $this->itemIndex[$item]['remote_id'] );
            $this->existingMemo[$item] = is_array( $answer ) ? $answer + array( 'node_id' => null, 'object_id' => null ) : null;
        }
        return $this->existingMemo[$item];
    }

    protected function existsCallable( $kind )
    {
        $check = $this->context[$kind === 'object' ? 'object_exists' : 'node_exists'];
        $base = $kind === 'object' ? self::PLACEHOLDER_OBJECT : self::PLACEHOLDER_NODE;
        return function ( $id ) use ( $check, $base ) {
            if ( (int)$id >= $base && (int)$id < $base + 100000000 )
                return true;
            return is_callable( $check ) ? (bool)call_user_func( $check, (int)$id ) : true;
        };
    }

    // ------------------------------------------------------------------ layouts, rules

    protected function checkLayouts( $layouts )
    {
        if ( !self::isList( $layouts ) )
        {
            $this->error( 'invalid_type', '/layouts', '"layouts" is a list of layout specs.' );
            return array();
        }
        if ( count( $layouts ) > (int)$this->limits['max_layouts'] )
        {
            $this->error( 'too_many_layouts', '/layouts', 'A site spec holds at most ' . (int)$this->limits['max_layouts'] . ' layouts.' );
            return array();
        }
        $out = array();
        $seen = array();
        // a shared layout of the spec may be linked by the other layouts of the spec (it is published first)
        $layoutCatalog = (array)$this->catalog['layouts'];
        foreach ( $layouts as $layout )
        {
            if ( !self::isMap( $layout ) || empty( $layout['layout']['shared'] ) || !isset( $layout['layout']['identifier'], $layout['layout']['type'] )
                 || !is_string( $layout['layout']['identifier'] ) || !is_string( $layout['layout']['type'] )
                 || !isset( $layoutCatalog['layout_types'][$layout['layout']['type']] ) || isset( $layoutCatalog['shared_layouts'][$layout['layout']['identifier']] ) )
                continue;
            $type = $layoutCatalog['layout_types'][$layout['layout']['type']];
            $layoutCatalog['shared_layouts'][$layout['layout']['identifier']] = array( 'id' => 0, 'identifier' => $layout['layout']['identifier'],
                'name' => isset( $layout['layout']['name'] ) && is_string( $layout['layout']['name'] ) ? $layout['layout']['name'] : $layout['layout']['identifier'],
                'group' => $type['group'], 'zones' => $type['zones'], 'in_spec' => true );
        }
        foreach ( $layouts as $index => $layout )
        {
            $path = '/layouts/' . $index;
            if ( !self::isMap( $layout ) )
            {
                $this->error( 'invalid_type', $path, 'A layout is a layout spec (format exponential-layouts-spec).' );
                continue;
            }
            $layout += array( 'format' => expLayoutsCoreSpecFormat::FORMAT, 'version' => expLayoutsCoreSpecFormat::VERSION );
            $identifier = isset( $layout['layout']['identifier'] ) && is_string( $layout['layout']['identifier'] ) ? $layout['layout']['identifier'] : null;
            if ( $identifier === null || !preg_match( expLayoutsCoreSpecFormat::IDENTIFIER_PATTERN, $identifier ) )
            {
                $this->error( 'invalid_identifier', $path . '/layout/identifier', 'Every layout of a site spec names its identifier (layout.identifier).' );
                continue;
            }
            if ( isset( $seen[$identifier] ) )
            {
                $this->error( 'duplicate_layout', $path . '/layout/identifier', 'The layout "' . $identifier . '" is in the spec twice.' );
                continue;
            }
            $seen[$identifier] = true;
            $this->layoutIdentifiers[$identifier] = true;

            $errors = array();
            $used = array();
            $resolved = expLayoutsCoreSiteSpecFormat::resolveLayout( $layout, $layoutCatalog, array( $this, 'placeholder' ), $path, $errors, $used );
            foreach ( $errors as $error )
                $this->error( $error['code'], $error['path'], $error['message'] );
            if ( $errors )
                continue;

            if ( is_callable( $this->context['layout_validate'] ) )
                $result = call_user_func( $this->context['layout_validate'], $resolved, $this->existsCallable( 'node' ), $this->existsCallable( 'object' ), $layoutCatalog['shared_layouts'] );
            else
                $result = expLayoutsCoreSpecValidator::validate( $resolved, $layoutCatalog,
                    array( 'node_exists' => $this->existsCallable( 'node' ), 'object_exists' => $this->existsCallable( 'object' ) ) );
            foreach ( isset( $result['errors'] ) ? $result['errors'] : array() as $error )
                $this->error( $error['code'], $path . $error['path'], $error['message'] );
            foreach ( isset( $result['warnings'] ) ? $result['warnings'] : array() as $warning )
                if ( $warning['code'] !== 'layout_exists' )
                    $this->warning( $warning['code'], $path . $warning['path'], $warning['message'] );
            if ( !empty( $result['ok'] ) || isset( $result['spec'] ) )
            {
                $links = array();
                foreach ( isset( $layout['zones'] ) && is_array( $layout['zones'] ) ? $layout['zones'] : array() as $zone )
                    if ( is_array( $zone ) && isset( $zone['link']['layout'] ) && is_string( $zone['link']['layout'] ) )
                        $links[] = $zone['link']['layout'];
                $out[] = array( 'identifier' => $identifier, 'spec' => $layout, 'shared' => !empty( $layout['layout']['shared'] ),
                                'references' => array_keys( $used ), 'links' => array_values( array_unique( $links ) ) );
            }
        }
        return $out;
    }

    protected function checkRules( $rules, array $layouts )
    {
        if ( !self::isList( $rules ) )
        {
            $this->error( 'invalid_type', '/rules', '"rules" is a list.' );
            return array();
        }
        if ( count( $rules ) > (int)$this->limits['max_rules'] )
        {
            $this->error( 'too_many_rules', '/rules', 'A site spec holds at most ' . (int)$this->limits['max_rules'] . ' rules.' );
            return array();
        }
        $known = $this->layoutIdentifiers;
        $layoutCatalog = (array)$this->catalog['layouts'];
        $targetTypes = isset( $layoutCatalog['rule_target_types'] ) ? $layoutCatalog['rule_target_types'] : expLayoutsCoreSpecCatalog::$fallbackTargetTypes;
        $conditionTypes = isset( $layoutCatalog['rule_condition_types'] ) ? $layoutCatalog['rule_condition_types'] : expLayoutsCoreSpecCatalog::$fallbackConditionTypes;
        $out = array();
        $keys = array();
        foreach ( $rules as $index => $rule )
        {
            $path = '/rules/' . $index;
            if ( !self::isMap( $rule ) )
            {
                $this->error( 'invalid_type', $path, 'A rule is an object with "layout" and "targets".' );
                continue;
            }
            $this->unknownKeys( $rule, array( 'layout', 'targets', 'conditions', 'priority', 'enabled' ), $path );
            $layout = isset( $rule['layout'] ) && is_string( $rule['layout'] ) ? $rule['layout'] : null;
            if ( $layout === null )
            {
                $this->error( 'invalid_identifier', $path . '/layout', 'A rule names its layout ("layout").' );
                continue;
            }
            if ( !isset( $known[$layout] ) && !( is_callable( $this->context['layout_exists'] ) && call_user_func( $this->context['layout_exists'], $layout ) ) )
                $this->error( 'unknown_layout', $path . '/layout', 'The layout "' . $layout . '" is neither in the spec nor on the site.' );
            $normalised = array( 'layout' => $layout, 'targets' => array(), 'conditions' => array(),
                                 'priority' => null, 'enabled' => true );
            if ( array_key_exists( 'priority', $rule ) && $rule['priority'] !== null )
            {
                if ( !is_int( $rule['priority'] ) || abs( $rule['priority'] ) > 1000000 )
                    $this->error( 'invalid_type', $path . '/priority', '"priority" is a whole number (higher wins).' );
                else
                    $normalised['priority'] = $rule['priority'];
            }
            if ( array_key_exists( 'enabled', $rule ) )
            {
                if ( !is_bool( $rule['enabled'] ) )
                    $this->error( 'invalid_type', $path . '/enabled', '"enabled" is true or false.' );
                else
                    $normalised['enabled'] = $rule['enabled'];
            }
            foreach ( array( 'targets' => $targetTypes, 'conditions' => $conditionTypes ) as $key => $types )
            {
                $list = isset( $rule[$key] ) ? $rule[$key] : array();
                if ( !self::isList( $list ) )
                {
                    $this->error( 'invalid_type', $path . '/' . $key, '"' . $key . '" is a list of { "type", "value" }.' );
                    continue;
                }
                foreach ( $list as $n => $entry )
                {
                    $entryPath = $path . '/' . $key . '/' . $n;
                    if ( !self::isMap( $entry ) || !isset( $entry['type'] ) || !is_string( $entry['type'] ) || !array_key_exists( 'value', $entry ) || !is_scalar( $entry['value'] ) )
                    {
                        $this->error( 'invalid_type', $entryPath, 'An entry is { "type": "...", "value": "..." }.' );
                        continue;
                    }
                    $this->unknownKeys( $entry, array( 'type', 'value' ), $entryPath );
                    if ( !in_array( $entry['type'], $types, true ) )
                    {
                        $this->error( 'unknown_rule_type', $entryPath . '/type', 'Unknown ' . substr( $key, 0, -1 ) . ' type "' . $entry['type'] . '"; known: ' . implode( ', ', $types ) . '.' );
                        continue;
                    }
                    $value = is_bool( $entry['value'] ) ? ( $entry['value'] ? '1' : '0' ) : (string)$entry['value'];
                    if ( $key === 'targets' && in_array( $entry['type'], expLayoutsCoreTransferDiff::$nodeTargets, true ) )
                    {
                        $item = expLayoutsCoreSiteSpecFormat::reference( $value );
                        if ( $item !== null )
                        {
                            if ( !isset( $this->itemIndex[$item] ) )
                                $this->error( 'unknown_reference', $entryPath . '/value', 'There is no content item "' . $item . '" in the spec.' );
                        }
                        elseif ( !ctype_digit( $value ) || (int)$value < 1 )
                            $this->error( 'invalid_parameter_value', $entryPath . '/value', 'A ' . $entry['type'] . ' target is a node id or "@<item id>".' );
                        elseif ( is_callable( $this->context['node_exists'] ) && !call_user_func( $this->context['node_exists'], (int)$value ) )
                            $this->error( 'node_not_found', $entryPath . '/value', 'There is no node ' . $value . ' you may read.' );
                    }
                    elseif ( strlen( $value ) > 1000 || expLayoutsCoreSpecSanitizer::plainTextProblem( $value ) !== null || preg_match( '/[\r\n\t]/', $value ) )
                    {
                        $this->error( 'invalid_parameter_value', $entryPath . '/value', 'The value is plain text of at most 1000 bytes.' );
                        continue;
                    }
                    $normalised[$key][] = array( 'type' => $entry['type'], 'value' => $value );
                }
            }
            if ( empty( $rule['targets'] ) )
                $this->error( 'rule_without_target', $path . '/targets', 'A rule needs at least one target (which pages get the layout).' );
            $key = self::ruleKey( $normalised );
            if ( isset( $keys[$key] ) )
                $this->error( 'duplicate_rule', $path, 'The rule is in the spec twice (same layout and targets).' );
            $keys[$key] = true;
            $out[] = $normalised;
        }
        return $out;
    }

    /**
     * What makes a rule the same rule on the next run: its layout and its targets (in any order).
     */
    public static function ruleKey( array $rule )
    {
        $targets = array();
        foreach ( $rule['targets'] as $target )
            $targets[] = $target['type'] . '=' . $target['value'];
        sort( $targets );
        return $rule['layout'] . '|' . implode( '|', $targets );
    }
}
