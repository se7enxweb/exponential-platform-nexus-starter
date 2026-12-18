<?php

class sevenxThemesMediaField implements ArrayAccess
{
    protected $value;
    protected $empty;

    public function __construct( $value, $empty )
    {
        $this->value = $value;
        $this->empty = (bool)$empty;
    }

    public function attribute( $name )
    {
        if ( $name === 'value' )
            return $this->value;
        if ( $name === 'empty' )
            return $this->empty;
        if ( is_array( $this->value ) && array_key_exists( $name, $this->value ) )
            return $this->value[$name];
        return null;
    }

    public function hasAttribute( $name )
    {
        if ( in_array( $name, array( 'value', 'empty' ) ) )
            return true;
        return is_array( $this->value ) && array_key_exists( $name, $this->value );
    }

    public function offsetExists( $offset ): bool
    {
        if ( $offset === 'empty' || $offset === 'value' )
            return true;
        return is_array( $this->value ) && array_key_exists( $offset, $this->value );
    }

    #[\ReturnTypeWillChange]
    public function offsetGet( $offset )
    {
        if ( $offset === 'empty' )
            return $this->empty;
        if ( $offset === 'value' )
            return $this->value;
        return $this->offsetExists( $offset ) ? $this->value[$offset] : null;
    }

    public function offsetSet( $offset, $value ): void
    {
    }

    public function offsetUnset( $offset ): void
    {
    }
}

class sevenxThemesMediaOperators
{
    /**
     * Flags for JSON printed inside a <script> element (JSON-LD). JSON_HEX_TAG
     * turns < and > into \u003C and \u003E, so a "</script>" in a title cannot
     * end the element; the other HEX flags do the same for & ' ", which keeps
     * the output safe in an HTML attribute too. Slashes and Unicode stay as
     * they are, so URLs and names remain readable.
     */
    const JSON_LD_FLAGS = JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE;

    /**
     * A value as JSON for a JSON-LD <script> block: "null" when it cannot be
     * encoded (invalid UTF-8), never false, so the block always parses.
     */
    public static function jsonLd( $value )
    {
        $json = json_encode( $value, self::JSON_LD_FLAGS );
        return $json === false ? 'null' : $json;
    }

    /**
     * The last five names are deprecated aliases kept for other designs and
     * installations that still call them: ibexa, ibexa_path, ibexa_url,
     * nglayouts_render_result and nglayouts_render_zone run exactly the same
     * code as exponential, exp_path, exp_url, explayouts_render_result and
     * explayouts_render_zone. The media theme's own templates use the new names.
     */
    public $Operators = array( 'absolute_url', 'app', 'asset', 'content_link', 'content_tags', 'controller', 'tpl_block_template', 'item_view_template', 'tag_url', 'layout_title', 'embed_image', 'component_content', 'enhanced_link', 'fieldRelation', 'fieldRelations', 'fieldValue', 'firstNonEmptyField', 'filterChildren', 'filterFieldRelationLocations', 'filterFieldRelations', 'getParameter', 'get_netgen_open_graph', 'hasField', 'hasParameter', 'haveToPaginate', 'exponential', 'exp_path', 'exp_url', 'explayouts_render_result', 'explayouts_render_zone', 'image', 'image_link', 'intro', 'item_content_link', 'item_image_link', 'item_params', 'ng_image_alias', 'ng_query', 'ng_render_field', 'ng_view_content', 'ngsite', 'ngsite_group_fields', 'ngsite_language_name', 'ngsite_topic_path', 'pagerfanta', 'parameter', 'parent', 'path', 'player', 'player_slide', 'poster', 'poster_slide', 'recipe_schema', 'json_ld', 'redirect_to_site_root', 'render', 'render_esi', 'saveXML', 'site_url', 'siteaccess_href', 'exp_can_login_to_siteaccess', 'title', 'trans', 'video_thumbnail', 'youtube_id', 'exp_focal_point', 'ibexa', 'ibexa_path', 'ibexa_url', 'nglayouts_render_result', 'nglayouts_render_zone' );
    public $MaxParam = 10;

    function operatorList()
    {
        return $this->Operators;
    }

    function namedParameterPerOperator()
    {
        return true;
    }

    function namedParameterList()
    {
        $def = array_fill( 0, $this->MaxParam, array( "type" => "mixed", "required" => false, "default" => null ) );
        $list = array();
        foreach ( $this->Operators as $op )
        {
            $list[$op] = $def;
        }
        return $list;
    }

    function modify( $tpl, $operatorName, $operatorParameters, $rootNamespace, $currentNamespace, &$operatorValue, $namedParameters )
    {
        $arg0 = $operatorValue !== null ? $operatorValue : ( isset( $namedParameters[0] ) ? $namedParameters[0] : null );
        $arg1 = isset( $namedParameters[1] ) ? $namedParameters[1] : null;

        switch ( $operatorName )
        {
            case 'ngsite':
                $operatorValue = $this->ngsiteGlobals();
                break;

            case 'app':
                $operatorValue = $this->appGlobals();
                break;

            case 'exponential':
            case 'ibexa': // deprecated alias of exponential
                $operatorValue = $this->exponentialGlobals();
                break;

            case 'trans':
                // 'key'|trans( hash( '%link%', ... ) ): the piped key is the
                // value, so the placeholders are the first parameter
                $operatorValue = $this->trans( $arg0, $operatorValue !== null ? ( isset( $namedParameters[0] ) ? $namedParameters[0] : null ) : $arg1 );
                break;

            case 'site_url':
                $operatorValue = $this->siteUrl( $arg0 );
                break;

            case 'siteaccess_href':
                $operatorValue = $this->siteaccessHref( $arg0 );
                break;

            case 'exp_can_login_to_siteaccess':
                $operatorValue = $this->canLoginToSiteAccess( $arg0 );
                break;

            case 'path':
            case 'exp_path':
            case 'exp_url':
            case 'ibexa_path': // deprecated alias of exp_path
            case 'ibexa_url': // deprecated alias of exp_url
                // path('exp.url.alias', hash('contentId', N)) or
                // hash('locationId', N): the route the reference templates
                // name (ibexa.url.alias there, still understood here). The
                // route name itself was taken for the thing to link and
                // printed as /ibexa.url.alias.
                if ( $arg0 === 'exp.url.alias' || $arg0 === 'ibexa.url.alias' )
                {
                    $arg0 = $this->urlAliasTarget( $arg1 );
                    if ( $arg0 === null )
                    {
                        $operatorValue = '';
                        break;
                    }
                }
                $operatorValue = $this->getUrl( $arg0, $operatorName === 'exp_url' || $operatorName === 'ibexa_url' );
                break;
            case 'absolute_url':
            case 'content_link':
            case 'item_content_link':
            case 'image_link':
            case 'item_image_link':
                $operatorValue = $this->getUrl( $arg0, $operatorName === 'absolute_url' );
                break;

            case 'asset':
                $operatorValue = $this->designUrl( $arg0, $arg1 );
                break;

            case 'image':
            case 'ng_image_alias':
            case 'poster':
            case 'item_image_link':
                $operatorValue = $this->getImageUrl( $arg0, $arg1 );
                break;

            case 'title':
            case 'intro':
                $arg2 = isset( $namedParameters[2] ) ? $namedParameters[2] : null;
                $operatorValue = $this->getText( $arg0, $arg1, $operatorName, $arg2 );
                break;

            case 'ng_render_field':
                $operatorValue = $this->renderField( $arg0, $arg1 );
                break;

            case 'ng_view_content':
                $arg2 = isset( $namedParameters[2] ) ? $namedParameters[2] : null;
                $operatorValue = $this->viewContent( $arg0, $arg1, $arg2 );
                break;

            case 'video_thumbnail':
                // video_thumbnail('youtube', $id, 'hqdefault'): the third
                // parameter is the YouTube image size (mqdefault by default)
                $operatorValue = $this->videoThumbnail( $arg0, $arg1, isset( $namedParameters[2] ) ? $namedParameters[2] : null );
                break;

            case 'exp_focal_point':
                // exp_focal_point( $image_attribute, 'i480' ): false, or hash( 'x', 81, 'y', 25 ),
                // the editor's focal point in whole percent of what the alias shows
                $operatorValue = self::focalPoint( $this->resolveValue( $arg0 ), $arg1 );
                break;

            case 'youtube_id':
                // $ident|youtube_id or youtube_id($ident): the 11-character id, or ''
                self::loadYouTube();
                $operatorValue = sevenxThemesMediaYouTube::id( $arg0 );
                break;

            case 'explayouts_render_result':
            case 'explayouts_render_zone':
            case 'nglayouts_render_result': // deprecated alias of explayouts_render_result
            case 'nglayouts_render_zone': // deprecated alias of explayouts_render_zone
                $operatorValue = $this->renderLayout( $arg0, $namedParameters, $operatorName );
                break;

            case 'parameter':
            case 'getParameter':
                $operatorValue = $this->getParam( $arg0, $arg1 );
                break;

            case 'hasParameter':
                $operatorValue = $this->hasParam( $arg0, $arg1 );
                break;

            case 'firstNonEmptyField':
                $fields = array();
                for ( $i = 1; $i < count( $namedParameters ); $i++ )
                {
                    if ( isset( $namedParameters[$i] ) && $namedParameters[$i] !== null )
                        $fields[] = $namedParameters[$i];
                }
                $operatorValue = $this->firstNonEmptyField( $arg0, $fields );
                break;

            case 'hasField':
                $operatorValue = $this->hasField( $arg0, $arg1 );
                break;

            case 'content_tags':
                $operatorValue = $this->contentTags( $arg0, $arg1 );
                break;

            case 'tpl_block_template':
                $operatorValue = $this->tplBlockTemplate( $arg0 );
                break;

            case 'item_view_template':
                $operatorValue = $this->itemViewTemplate( $arg0, $arg1 );
                break;

            case 'ngsite_topic_path':
                $operatorValue = $this->topicPath( $arg0 );
                break;

            case 'tag_url':
                $operatorValue = $this->tagUrl( $arg0 );
                break;

            case 'recipe_schema':
                $operatorValue = $this->recipeSchema( $arg0 );
                break;

            case 'json_ld':
                // {$value|json_ld}: the value as a JSON literal (quotes included)
                // for a JSON-LD <script> block, see JSON_LD_FLAGS.
                $operatorValue = self::jsonLd( $operatorValue );
                break;

            case 'layout_title':
                $operatorValue = $this->layoutTitle( $arg0 );
                break;

            case 'embed_image':
                $operatorValue = $this->embedImage( $arg0, $arg1 );
                break;

            case 'component_content':
                $operatorValue = $this->componentContent( $arg0 );
                break;

            case 'enhanced_link':
                $operatorValue = $this->enhancedLink( $arg0 );
                break;

            case 'fieldValue':
                $operatorValue = $this->getField( $arg0, $arg1 );
                break;

            case 'fieldRelations':
            case 'fieldRelation':
                $operatorValue = $this->getRelations( $arg0, $arg1 );
                break;

            case 'filterChildren':
            case 'filterFieldRelationLocations':
            case 'filterFieldRelations':
                $operatorValue = $this->filterChildren( $arg0,
                                                         $arg1 !== null ? $arg1 : array(),
                                                         isset( $namedParameters[2] ) ? (int)$namedParameters[2] : 100 );
                break;

            case 'parent':
                $operatorValue = $this->getParent( $arg0 );
                break;

            case 'get_netgen_open_graph':
                $operatorValue = $this->openGraph( $arg0 );
                break;

            case 'saveXML':
                $operatorValue = $this->saveXML( $arg0 );
                break;

            case 'ng_query':
                $operatorValue = $this->ngQuery( $arg0, $tpl );
                break;

            case 'pagerfanta':
            case 'haveToPaginate':
            case 'controller':
            case 'render':
            case 'render_esi':
            case 'player':
            case 'player_slide':
            case 'poster_slide':
            case 'ngsite_group_fields':
            case 'ngsite_language_name':
                $operatorValue = '';
                break;

            case 'item_params':
            {
                // Mirrors the reference toolbar macro: data-item + content/location ids.
                $ipNode = $this->toNode( isset( $namedParameters[2] ) ? $namedParameters[2] : $arg1 );
                if ( !$ipNode )
                    $ipNode = $this->toNode( $arg1 );
                if ( $ipNode instanceof eZContentObjectTreeNode )
                {
                    $operatorValue = 'data-item="true" data-content-id="' . (int)$ipNode->attribute( 'contentobject_id' ) . '" data-location-id="' . (int)$ipNode->attribute( 'node_id' ) . '"';
                }
                else
                {
                    $operatorValue = '';
                }
            } break;

            case 'redirect_to_site_root':
            {
                // The home page of the siteaccess being served, not the global
                // content root. content.ini NodeSettings/RootNode is node 2 for
                // every site, and its url_alias is empty, so this used to send a
                // container under Bold Agency to / - leaving the site entirely.
                // transformURI adds the index dir and, for a siteaccess matched
                // by uri, its prefix, so /bold_ger/karriere/offene-stellen lands
                // on /bold_ger the way it does on the reference site.
                $url = '/';
                eZURI::transformURI( $url, false, 'relative' );
                eZHTTPTool::redirect( $url );
                eZExecution::cleanExit();
            } break;

            default:
                $operatorValue = '<!--[sevenxThemesMedia:' . $operatorName . ']-->';
        }
    }

    protected function ngQuery( $queryType, $tpl )
    {
        // Only handle 'subtree' query type; others return empty string
        if ( $queryType !== 'subtree' )
        {
            return '';
        }

        // Resolve current node from template variables
        $node = $tpl->variable( 'node' );
        if ( !($node instanceof eZContentObjectTreeNode) )
        {
            $node = $tpl->variable( 'location' );
        }
        if ( !($node instanceof eZContentObjectTreeNode) )
        {
            return '';
        }

        // Read control fields from the category's data map
        $dataMap = $node->dataMap();

        // children_class_filter_include: text field, split on whitespace/commas
        $childrenClassFilter = array();
        if ( isset( $dataMap['children_class_filter_include'] ) )
        {
            $attr = $dataMap['children_class_filter_include'];
            if ( $attr instanceof eZContentObjectAttribute && $attr->hasContent() )
            {
                $text = trim( (string)$attr->content() );
                if ( $text )
                {
                    // Split on whitespace and/or commas
                    $classes = preg_split( '/[\s,]+/', $text, -1, PREG_SPLIT_NO_EMPTY );
                    if ( is_array( $classes ) && count( $classes ) > 0 )
                    {
                        $childrenClassFilter = $classes;
                    }
                }
            }
        }

        // page_limit: int > 0, default 12
        $pageLimit = 12;
        if ( isset( $dataMap['page_limit'] ) )
        {
            $attr = $dataMap['page_limit'];
            if ( $attr instanceof eZContentObjectAttribute && $attr->hasContent() )
            {
                $val = (int)$attr->content();
                if ( $val > 0 )
                {
                    $pageLimit = $val;
                }
            }
        }

        // fetch_subtree: bool, depth 1 if false, unlimited (null) if true
        $depth = 1;
        if ( isset( $dataMap['fetch_subtree'] ) )
        {
            $attr = $dataMap['fetch_subtree'];
            if ( $attr instanceof eZContentObjectAttribute && $attr->hasContent() )
            {
                $content = $attr->content();
                if ( $content )
                {
                    $depth = false; // false means unlimited depth in subTreeByNodeID
                }
            }
        }

        // Fetch children using the same API as filterChildren()
        $params = array(
            'ClassFilterType' => count( $childrenClassFilter ) > 0 ? 'include' : 'exclude',
            'ClassFilterArray' => $childrenClassFilter,
            'Limit' => $pageLimit,
            'SortBy' => $node->attribute( 'sort_array' ),
            'Depth' => $depth,
        );

        $children = eZContentObjectTreeNode::subTreeByNodeID( $params, $node->attribute( 'node_id' ) );
        return is_array( $children ) ? $children : array();
    }

    protected function ngsiteGlobals()
    {
        $siteObject = null;
        $remoteID = eZINI::instance( 'menu.ini' )->variable( 'SiteInfo', 'RemoteID' );
        if ( $remoteID )
        {
            $siteObject = eZContentObject::fetchByRemoteID( $remoteID );
        }

        if ( !$siteObject )
        {
            $classID = eZContentClass::classIDByIdentifier( 'ng_site_info' );
            if ( $classID )
            {
                $objects = eZContentObject::fetchSameClassList( $classID, true );
                if ( is_array( $objects ) && count( $objects ) > 0 )
                {
                    $siteObject = reset( $objects );
                }
            }
        }

        $fields = array();
        if ( $siteObject instanceof eZContentObject )
        {
            $dataMap = $siteObject->dataMap();
            foreach ( $dataMap as $identifier => $attr )
            {
                $fields[$identifier] = $this->wrapAttribute( $attr );
            }
        }

        return array(
            'siteInfoContent' => array(
                'fields' => $fields,
                'name' => $siteObject ? $siteObject->attribute( 'name' ) : '',
            ),
        );
    }

    protected function appGlobals()
    {
        $locale = eZINI::instance()->variable( 'RegionalSettings', 'Locale' );
        $sys = eZSys::instance();
        $host = eZINI::instance()->variable( 'SiteSettings', 'SiteURL' );
        $scheme = eZSys::isSSLNow() ? 'https' : 'http';
        $port = eZSys::serverPort();
        $httpHost = $host . ( $port ? ':' . $port : '' );

        return array(
            'request' => array(
                'locale' => $locale,
                'schemeAndHttpHost' => $scheme . '://' . $httpHost,
            ),
        );
    }

    protected function exponentialGlobals()
    {
        $rootNodeId = (int)eZINI::instance( 'content.ini' )->variable( 'NodeSettings', 'RootNode' );
        if ( $rootNodeId < 1 )
            $rootNodeId = 1;

        $rootNode = eZContentObjectTreeNode::fetch( $rootNodeId );
        $rootName = $rootNode ? $rootNode->attribute( 'name' ) : '';
        $rootUrl = $rootNode ? (string)$rootNode->attribute( 'url_alias' ) : '';

        $languages = eZINI::instance()->variable( 'RegionalSettings', 'SiteLanguageList' );
        if ( !is_array( $languages ) )
            $languages = array( $languages );

        return array(
            'rootLocation' => array(
                'url_alias' => $rootUrl,
                'path' => $rootUrl,
                'content' => array(
                    'name' => $rootName,
                ),
            ),
            'configResolver' => array(
                'parameters' => array(
                    'languages' => $languages,
                ),
            ),
            'availableLanguages' => $languages,
        );
    }

    protected function wrapAttribute( $attr )
    {
        if ( !$attr instanceof eZContentObjectAttribute )
        {
            return new sevenxThemesMediaField( array(), true );
        }

        $empty = !$attr->hasContent();
        $dataType = $attr->attribute( 'data_type_string' );
        $value = array();

        switch ( $dataType )
        {
            case 'ezstring':
            case 'eztext':
            case 'ezemail':
                $value = array( 'text' => $attr->toString() );
                break;

            case 'ezxmltext':
                $text = $this->renderAttribute( $attr, array() );
                $xml = '';
                $xmlObj = $attr->content();
                if ( $xmlObj instanceof eZXMLText )
                    $xml = (string)$xmlObj->attribute( 'xml_data' );
                $value = array( 'text' => $text, 'xml' => $xml );
                break;

            case 'ezurl':
                $url = (string)$attr->content();
                $value = array( 'link' => $url, 'text' => $url );
                break;

            case 'ezimage':
                $url = '';
                $width = 0;
                $height = 0;
                $alt = '';
                $handler = $attr->content();
                if ( $handler instanceof eZImageAliasHandler )
                {
                    $original = $handler->imageAlias( 'original' );
                    if ( $original )
                    {
                        $url = isset( $original['url'] ) ? $original['url'] : '';
                        $width = isset( $original['width'] ) ? (int)$original['width'] : 0;
                        $height = isset( $original['height'] ) ? (int)$original['height'] : 0;
                        $alt = isset( $original['alternative_text'] ) ? (string)$original['alternative_text'] : '';
                    }
                }
                $value = array(
                    'uri' => $url,
                    'id' => (int)$attr->attribute( 'id' ),
                    'alternativeText' => $alt,
                    'width' => $width,
                    'height' => $height,
                );
                break;

            case 'ezbinaryfile':
                $url = $this->binaryFileUrl( $attr );
                $mime = '';
                $file = $attr->content();
                if ( $file instanceof eZBinaryFile )
                    $mime = (string)$file->attribute( 'mime_type' );
                $value = array(
                    'id' => (int)$attr->attribute( 'id' ),
                    'uri' => $url,
                    'mimeType' => $mime,
                );
                break;

            case 'ezkeyword':
                // content() on an ezkeyword attribute returns an eZKeyword
                // object. It is never an array, so the is_array() guard that
                // used to stand here never passed and 'tags' came back empty
                // on every page that rendered one -- silently, because an
                // empty list looks like an object with no keywords.
                //
                // The array_map on the next line had no guard at all, so it
                // was handed the object and stopped the request with
                // "array_map(): Argument #2 must be of type array, eZKeyword
                // given". The guard was written once and needed twice, which
                // is why the visible fault and the silent one sat together.
                $content = $attr->content();
                $keywords = array();
                if ( $content instanceof eZKeyword )
                {
                    $keywords = $content->attribute( 'keywords' );
                }
                elseif ( is_array( $content ) )
                {
                    $keywords = $content;
                }
                if ( !is_array( $keywords ) )
                {
                    $keywords = array();
                }
                $tags = array();
                foreach ( $keywords as $keyword )
                {
                    $tags[] = array( 'keyword' => (string)$keyword );
                }
                $value = array( 'tags' => $tags, 'identifiers' => array_map( 'strval', $keywords ) );
                break;

            case 'ezselection':
                $selected = $attr->content();
                if ( !is_array( $selected ) )
                    $selected = array();
                $classAttr = $attr->attribute( 'contentclass_attribute' );
                $options = array();
                if ( $classAttr )
                {
                    $classContent = $classAttr->attribute( 'content' );
                    if ( isset( $classContent['options'] ) && is_array( $classContent['options'] ) )
                    {
                        foreach ( $classContent['options'] as $option )
                        {
                            $options[(string)$option['id']] = (string)$option['name'];
                        }
                    }
                }
                $names = array();
                foreach ( $selected as $sel )
                {
                    $selId = (string)$sel;
                    $name = isset( $options[$selId] ) ? $options[$selId] : $selId;
                    $names[] = $name;
                }
                $value = array(
                    'identifiers' => array_map( 'strtolower', $names ),
                    'names' => $names,
                );
                break;

            case 'ezboolean':
                $value = array( 'bool' => (bool)$attr->content() );
                break;

            case 'xrowmetadata':
                $value = array(
                    'metas' => array(
                        'keywords' => array( 'content' => '' ),
                        'description' => array( 'content' => '' ),
                    ),
                );
                break;

            case 'ezobjectrelation':
                $id = (int)$attr->content();
                $rel = $id ? eZContentObject::fetch( $id ) : null;
                $value = array( 'content' => $rel ? $rel : null );
                break;

            case 'ezobjectrelationlist':
                $list = $attr->content();
                $items = array();
                if ( is_array( $list ) )
                {
                    foreach ( $list as $item )
                    {
                        $id = isset( $item['contentobject_id'] ) ? (int)$item['contentobject_id'] : 0;
                        if ( $id )
                        {
                            $obj = eZContentObject::fetch( $id );
                            if ( $obj )
                                $items[] = $obj;
                        }
                    }
                }
                $value = array( 'contents' => $items );
                break;

            default:
                $value = array( 'text' => $attr->toString() );
        }

        $value['attribute'] = $attr;
        return new sevenxThemesMediaField( $value, $empty );
    }

    public function wrapField( $attr )
    {
        return $this->wrapAttribute( $attr );
    }

    protected function binaryFileUrl( $attr )
    {
        $content = $attr->content();
        if ( $content instanceof eZBinaryFile )
        {
            return '/content/download/' . (int)$attr->attribute( 'contentobject_id' ) . '/' . (int)$attr->attribute( 'id' ) . '/' . (int)$attr->attribute( 'version' ) . '/' . rawurlencode( $content->attribute( 'original_filename' ) );
        }
        return '';
    }

    /**
     * The English text of the Symfony translation keys the converted templates
     * use, as the reference site-bundle catalogs (ngsite, ngsite_user,
     * ngsite_mail) have them. trans() translates that text like |i18n does.
     */
    protected static $transCatalog = array(
        'ngsite.collected_info.button.send' => 'Send form',
        'ngsite.collected_info.form_errors.enter_valid_value' => 'Enter a valid',
        'ngsite.collected_info.form_errors.not_checked' => 'not checked',
        'ngsite.collected_info.information_collected' => 'The following information was collected',
        'ngsite.collected_info.mandatory_field' => 'Mandatory field',
        'ngsite.collected_info.success_text' => 'Thank you for your feedback.',
        'ngsite.job_application.deadline' => 'Application deadline',
        'ngsite.job_application.job_overview' => 'Job overview',
        'ngsite.job_application.requirements' => 'Requirements',
        'ngsite.job_application.responsibilities' => 'Responsibilities',
        'ngsite.layout.recipe.cal' => 'cal',
        'ngsite.layout.recipe.carbs' => 'carbs',
        'ngsite.layout.recipe.fat' => 'fat',
        'ngsite.layout.recipe.min' => 'min',
        'ngsite.layout.recipe.preparation_time' => 'Preparation time',
        'ngsite.layout.recipe.protein' => 'protein',
        'ngsite.layout.sponsored' => 'Sponsored',
        'ngsite.main_navigation' => 'Main navigation',
        'ngsite.read_more_about' => 'Read more about',
        'ngsite.search.button' => 'Search',
        'ngsite.search.did_you_mean' => 'Did you mean',
        'ngsite.search.no_results' => 'No results were found when searching for "%searchText%".',
        'ngsite.search.no_results.change_keywords' => 'Try changing some keywords (eg, "car" instead of "cars").',
        'ngsite.search.no_results.check_spelling' => 'Check spelling of keywords.',
        'ngsite.search.no_results.less_specific_keywords' => 'Try searching with less specific keywords.',
        'ngsite.search.no_results.reduce_keywords' => 'Reduce number of keywords to get more results.',
        'ngsite.search.placeholder' => 'Search',
        'ngsite.search.results' => 'Search for "%searchText%" returned %searchCount% matches',
        'ngsite.search.submit_search' => 'Submit search',
        'ngsite.tags.no_content' => 'No content has been tagged with this tag yet.',
        'ngsite.tags.related_tags' => 'Related tags',
        'ngsite.tags.tag' => 'Tag',
        'ngsite.user.account_information' => 'Your account information',
        'ngsite.user.activate.admin_activation_pending.text' => 'Your account was successfully created. Before you can log into the site, your account must be activated by the site administrator. You will receive an email confirming activation of your account soon.',
        'ngsite.user.activate.admin_activation_pending.title' => 'Account activation',
        'ngsite.user.activate.admin_activation_required.text' => 'This account is waiting for your activation',
        'ngsite.user.activate.already_active.text' => 'Your account is already active.',
        'ngsite.user.activate.disabled.text' => 'You have attempted to activate your account, but your account has been previously disabled.',
        'ngsite.user.activate.done.error.hash_expired' => 'Provided hash key has expired. Please request a new one <a href="%link%">here</a>.',
        'ngsite.user.activate.done.error.other' => 'Unspecified error occurred.',
        'ngsite.user.activate.done.text' => 'Your account has been activated. You can now <a href="%link%">log in here</a>.',
        'ngsite.user.activate.done.title' => 'Account activation',
        'ngsite.user.activate.not_registered.text' => 'You (or someone else) entered this e-mail address to receive an account activation link. However, this e-mail address is not registered on our site. If this was you, you probably used some other e-mail address during registration. If not, please ignore this e-mail.',
        'ngsite.user.activate.sent.text' => 'We have sent you an e-mail with further instructions. Please check your inbox (and spam folder). If you have not received the mail, click <a href="%link%">here</a> to send it again.',
        'ngsite.user.activate.sent.title' => 'Account activation',
        'ngsite.user.activate.text' => 'Enter your e-mail address below and we will send you an e-mail so you activate your account.',
        'ngsite.user.email' => 'E-mail',
        'ngsite.user.forgot_password.disabled.text' => 'You have attempted to reset your password, but your account has been previously disabled.',
        'ngsite.user.forgot_password.not_active.text' => 'You have attempted to reset your password, but your account is not active yet.',
        'ngsite.user.forgot_password.not_registered.text' => 'You (or someone else) entered this e-mail address to receive a password reset link. However, this e-mail address is not registered on our site. If this was you, you probably used some other e-mail address during registration. If not, please ignore this e-mail.',
        'ngsite.user.forgot_password.password_changed.text' => 'Your password has been successfully changed.',
        'ngsite.user.forgot_password.sent.text' => 'We have sent you an e-mail with further instructions. Please check your inbox (and spam folder). If you have not received the mail, click <a href="%link%">here</a> to send it again.',
        'ngsite.user.forgot_password.sent.title' => 'Forgot password?',
        'ngsite.user.forgot_password.submit' => 'Send',
        'ngsite.user.forgot_password.text' => 'Enter your e-mail address below and we will send you an e-mail so you can reset your password.',
        'ngsite.user.forgot_password.title' => 'Forgot password?',
        'ngsite.user.register.success.text' => 'Your account has successfully been created! You can now go ahead and <a href="%link%">log in</a>.',
        'ngsite.user.register.success.title' => 'You have been registered!',
        'ngsite.user.reset_password.done.error.hash_expired' => 'Provided hash key has expired. Please request a new one <a href="%link%">here</a>.',
        'ngsite.user.reset_password.done.error.other' => 'Unspecified error occurred.',
        'ngsite.user.reset_password.done.text' => 'Your password has been successfully changed. You can now <a href="%link%">login</a> with your new password.',
        'ngsite.user.reset_password.done.title' => 'Reset your password',
        'ngsite.user.reset_password.submit' => 'Reset password',
        'ngsite.user.reset_password.text' => 'Enter your new password into the fields below and we will change it for you.',
        'ngsite.user.reset_password.title' => 'Reset your password',
        'ngsite.user.username' => 'Username',
        'ngsite.user.welcome.text' => 'Thank you for registering at our site.',
    );

    /**
     * 'ngsite.some.key'|trans( hash( '%placeholder%', value ) ): the key's
     * English text translated into the siteaccess's language (context
     * design/media/ngsite of the theme's translations), placeholders filled
     * in. A key the catalog does not know is spelled out from its name, as
     * before, and is not translated.
     */
    protected function trans( $key, $parameters )
    {
        if ( is_object( $key ) )
            return '';
        $key = (string)$key;
        if ( !isset( self::$transCatalog[$key] ) )
            return ucwords( str_replace( array( '.', '_' ), ' ', $key ) );
        $arguments = array();
        if ( is_array( $parameters ) )
        {
            foreach ( $parameters as $name => $value )
            {
                if ( is_scalar( $value ) || $value === null )
                    $arguments[(string)$name] = (string)$value;
            }
        }
        return ezpI18n::tr( 'design/media/ngsite', self::$transCatalog[$key], null, $arguments );
    }

    protected function resolveValue( $value )
    {
        if ( $value instanceof expSiteAPILocation )
        {
            return $value->getNode();
        }
        if ( $value instanceof expSiteAPIContent )
        {
            return $value->getObject();
        }
        if ( $value instanceof sevenxThemesMediaField )
        {
            $v = $value->attribute( 'value' );
            if ( is_array( $v ) && isset( $v['attribute'] ) )
            {
                return $v['attribute'];
            }
            return null;
        }
        return $value;
    }

    /**
     * What path('exp.url.alias', hash(...)) links to: the location given as
     * locationId, or the main location of the content given as contentId.
     * Null when neither names something that exists.
     */
    protected function urlAliasTarget( $params )
    {
        if ( !is_array( $params ) )
        {
            return null;
        }
        if ( isset( $params['locationId'] ) && (int)$params['locationId'] > 0 )
        {
            $node = eZContentObjectTreeNode::fetch( (int)$params['locationId'] );
            return $node instanceof eZContentObjectTreeNode ? $node : null;
        }
        if ( isset( $params['contentId'] ) && (int)$params['contentId'] > 0 )
        {
            $object = eZContentObject::fetch( (int)$params['contentId'] );
            return $object instanceof eZContentObject ? $object : null;
        }
        return null;
    }

    protected function getUrl( $value, $absolute = false )
    {
        $value = $this->resolveValue( $value );

        $url = '';
        if ( $value instanceof eZContentObjectTreeNode )
        {
            $url = $value->attribute( 'url_alias' );
        }
        elseif ( $value instanceof eZContentObject )
        {
            $mainNode = eZContentObjectTreeNode::fetch( $value->attribute( 'main_node_id' ) );
            if ( $mainNode )
            {
                $url = $mainNode->attribute( 'url_alias' );
            }
        }
        elseif ( is_string( $value ) )
        {
            $url = $value;
        }
        elseif ( is_array( $value ) && isset( $value['url_alias'] ) )
        {
            $url = $value['url_alias'];
        }

        if ( $url === '' )
        {
            return '/';
        }

        // Already a whole URL, an anchor or another scheme: not ours to change.
        if ( preg_match( '#^([a-z][a-z0-9+.-]*:|//|\#)#i', $url ) )
        {
            return $url;
        }

        // Content of another site of a multisite installation: with
        // ezurlmultisite active, the address on the siteaccess that serves it
        // (/video/... from Bold Agency), not /<this siteaccess>/<its prefix>/...,
        // which answers 404.
        if ( class_exists( 'eZURLMultisite' ) && eZURLMultisite::isActive() )
        {
            $crossSite = eZURLMultisite::crossSiteURL( $value instanceof eZContentObjectTreeNode ? $value : $url, $absolute ? 'full' : 'relative' );
            if ( $crossSite !== false )
            {
                return $crossSite;
            }
        }

        $uri = new eZURI( $url );
        $out = '/' . $uri->elements( true );
        // A finished URL, as Twig's path() gives and as the templates use it --
        // printed straight into href, never through ezurl. It was the bare
        // url_alias, so under a siteaccess matched by URI every link these
        // operators made (exp_path, content_link, ...) dropped the
        // siteaccess: an article on /site/healthy-eating linked to
        // /healthy-eating/..., and the same items loaded by "Load more".
        // transformURI() adds the index and the siteaccess, as ezurl does.
        eZURI::transformURI( $out, false, 'relative' );
        if ( $absolute )
        {
            $host = eZINI::instance()->variable( 'SiteSettings', 'SiteURL' );
            $scheme = eZSys::isSSLNow() ? 'https' : 'http';
            $out = $scheme . '://' . rtrim( preg_replace( '#^[a-z]+://#i', '', $host ), '/' ) . $out;
        }
        return $out;
    }

    protected function designUrl( $value, $type = null )
    {
        // asset( <attribute id>, 'exp_file' ): the URL of a stored file.
        // 'ibexa_file', the reference's name for it, is still understood.
        if ( is_numeric( $value ) && ( $type === 'exp_file' || $type === 'ibexa_file' || $type === null ) )
        {
            $attr = $this->attributeByID( (int)$value );
            if ( $attr )
            {
                return $this->binaryFileUrl( $attr );
            }
            return '';
        }

        if ( !is_string( $value ) )
            return '';

        // The first design base that has the file: the first base on its own is the
        // first extension with a design folder for this design (an override-only
        // settings extension, say), and gave a 404 for every asset it does not carry.
        $bases = eZTemplateDesignResource::allDesignBases();
        $bases = is_array( $bases ) ? array_values( $bases ) : array();
        $rel = ltrim( $value, '/' );
        foreach ( $bases as $base )
        {
            if ( is_file( rtrim( $base, '/' ) . '/' . $rel ) )
                return rtrim( $base, '/' ) . '/' . $rel;
        }
        $base = !empty( $bases ) ? $bases[0] : '';
        return rtrim( $base, '/' ) . '/' . $rel;
    }

    protected function attributeByID( $id )
    {
        $db = eZDB::instance();
        $row = $db->arrayQuery( "SELECT * FROM ezcontentobject_attribute WHERE id = " . (int)$id . " ORDER BY version DESC", array( 'limit' => 1 ) );
        if ( !is_array( $row ) || !isset( $row[0] ) )
            return null;
        return new eZContentObjectAttribute( $row[0] );
    }

    protected function getImageUrl( $value, $aliasName = null )
    {
        $value = $this->resolveValue( $value );
        $aliasName = $aliasName ?: 'original';

        $attr = null;
        if ( $value instanceof eZContentObjectAttribute && $value->attribute( 'data_type_string' ) == 'ezimage' )
        {
            $attr = $value;
        }
        elseif ( $value instanceof eZImageAlias )
        {
            return $value->urlFull();
        }
        elseif ( $value instanceof eZImageAliasHandler )
        {
            return $this->imageAliasUrl( $value, $aliasName );
        }

        if ( is_string( $value ) )
        {
            return $this->designUrl( $value );
        }

        if ( !$attr )
        {
            return '';
        }

        $handler = $attr->content();
        if ( $handler instanceof eZImageAliasHandler )
        {
            return $this->imageAliasUrl( $handler, $aliasName );
        }

        return '';
    }

    /**
     * The focal point an editor set on an image, for CSS object-position.
     *
     * Returns false when there is none: no image, an image without a focal
     * point, or a kernel without focal points (before Exponential 6.0.15), so
     * a template prints nothing and the image is centered as before. Otherwise
     * array( 'x' => int, 'y' => int ), whole percent from 0 to 100.
     *
     * The kernel stores the point as fractions of the original. Every alias
     * but 'original' is made from the crop rectangle when there is one, so for
     * those the point is moved into the rectangle's coordinates: that is the
     * picture the browser gets. The theme's aliases only scale, so a scaled
     * alias shows the same fractions as the part of the original it is made
     * from.
     *
     * Whole percent is precise enough (object-position moves the image by a
     * percentage of the part that is cut off, so 1% is at most a pixel or two)
     * and it keeps exp-focal-point.css to 101 values per axis.
     *
     * @param eZContentObjectAttribute|eZImageAliasHandler|mixed $value
     * @param string|null $aliasName the alias the <img> shows (null: 'original')
     * @return array|false
     */
    public static function focalPoint( $value, $aliasName = null )
    {
        $handler = null;
        if ( $value instanceof eZContentObjectAttribute )
        {
            if ( $value->attribute( 'data_type_string' ) !== 'ezimage' || !$value->attribute( 'has_content' ) )
                return false;
            $handler = $value->content();
        }
        elseif ( $value instanceof eZImageAliasHandler )
        {
            $handler = $value;
        }
        if ( !$handler instanceof eZImageAliasHandler || !method_exists( $handler, 'focalPoint' ) )
            return false;

        $focal = $handler->focalPoint();
        if ( !is_array( $focal ) || !isset( $focal['x'], $focal['y'] ) )
            return false;
        $x = (float)$focal['x'];
        $y = (float)$focal['y'];

        if ( ( $aliasName ?: 'original' ) !== 'original' && method_exists( $handler, 'cropRectangle' ) )
        {
            $crop = $handler->cropRectangle();
            if ( is_array( $crop ) && isset( $crop['x'], $crop['y'], $crop['width'], $crop['height'] )
                 && $crop['width'] > 0 && $crop['height'] > 0 )
            {
                $x = ( $x - (float)$crop['x'] ) / (float)$crop['width'];
                $y = ( $y - (float)$crop['y'] ) / (float)$crop['height'];
            }
        }

        return array( 'x' => (int)round( max( 0.0, min( 1.0, $x ) ) * 100 ),
                      'y' => (int)round( max( 0.0, min( 1.0, $y ) ) * 100 ) );
    }

    protected function imageAliasUrl( $handler, $aliasName )
    {
        // Image aliases made on demand (image.ini [AliasSettings] AliasGeneration=on-demand, Exponential 6.0.15):
        // the kernel computes the alias URL without converting or asking the storage for every file, and a missing
        // alias is made when the browser asks for it
        if ( class_exists( 'expImageAliasSettings' ) && expImageAliasSettings::isOnDemand() )
        {
            $alias = $handler->imageAlias( $aliasName );
            $url = is_array( $alias ) ? (string)( $alias['url'] ?? '' ) : '';
            if ( $url !== '' && strpos( $url, '/' ) !== 0 && strpos( $url, 'http' ) !== 0 )
                $url = '/' . $url;
            return $url;
        }

        $aliasList = $handler->aliasList();
        $clusterFileHandler = eZClusterFileHandler::instance();

        $url = '';
        if ( isset( $aliasList[$aliasName] ) && $clusterFileHandler->fileExists( $aliasList[$aliasName]['url'] ) )
            $url = $aliasList[$aliasName]['url'];

        if ( $url === '' )
        {
            if ( !isset( $aliasList['original'] ) )
                return '';

            $original = $aliasList['original'];
            if ( !$clusterFileHandler->fileExists( $original['url'] ) )
                return '';

            if ( $aliasName === 'original' )
                $url = $original['url'];
        }

        if ( $url === '' )
        {
            $alias = $handler->imageAlias( $aliasName );
            if ( $alias && $clusterFileHandler->fileExists( $alias['url'] ) )
                $url = $alias['url'];
        }

        if ( $url === '' && isset( $aliasList['original'] ) )
            $url = $aliasList['original']['url'];

        if ( $url !== '' && strpos( $url, '/' ) !== 0 && strpos( $url, 'http' ) !== 0 )
            $url = '/' . $url;

        return $url;
    }

    protected function getText( $value, $content, $type, $fields = null )
    {
        if ( $content instanceof expSiteAPIContent )
        {
            $content = $content->getObject();
        }
        if ( $content instanceof eZContentObject )
        {
            if ( $type === 'title' )
            {
                return (string)$content->attribute( 'name' );
            }
            // The reference intro macro reads ONLY teaser_intro/full_intro; it
            // never falls back to description (a video with an empty teaser
            // renders no short even though its description has paragraphs).
            // Templates that intro from another field (banner uses
            // description) pass an explicit candidate list as 3rd argument.
            $candidates = array( 'teaser_intro', 'full_intro' );
            if ( is_string( $fields ) && $fields !== '' )
            {
                $candidates = array( $fields );
            }
            elseif ( is_array( $fields ) && count( $fields ) )
            {
                $candidates = $fields;
            }
            $dataMap = $content->dataMap();
            foreach ( $candidates as $candidate )
            {
                if ( isset( $dataMap[$candidate] ) && $dataMap[$candidate]->hasContent() )
                {
                    // Render through the datatype handler (docbook -> HTML for
                    // ezxmltext); raw toString() would leak the stored XML.
                    $html = trim( $this->renderAttribute( $dataMap[$candidate], array() ) );
                    // empty docbook sections render only debug comments -
                    // strip them before judging emptiness
                    $plain = trim( preg_replace( '/<!--.*?-->/s', '', $html ) );
                    if ( $plain !== '' )
                        return '<div class="short"><div class="exp_richtext-field">' . $html . '</div></div>';
                }
            }
        }
        return '';
    }

    protected function renderField( $value, $params )
    {
        $value = $this->resolveValue( $value );

        if ( is_array( $params ) && isset( $params['parameters'] ) )
        {
            $params = $params['parameters'];
        }
        if ( !is_array( $params ) )
        {
            $params = array();
        }

        if ( $value instanceof sevenxThemesMediaField )
        {
            if ( $value->attribute( 'empty' ) )
                return '';
            $fieldValue = $value->attribute( 'value' );
            if ( is_array( $fieldValue ) && isset( $fieldValue['attribute'] ) && $fieldValue['attribute'] instanceof eZContentObjectAttribute )
                return $this->renderAttribute( $fieldValue['attribute'], $params );
            return is_array( $fieldValue ) && isset( $fieldValue['text'] ) ? (string)$fieldValue['text'] : '';
        }
        if ( $value instanceof eZContentObjectAttribute )
        {
            return $this->renderAttribute( $value, $params );
        }
        if ( $value instanceof expSiteAPIContent )
        {
            return (string)$value->name();
        }
        if ( $value instanceof eZContentObjectTreeNode || $value instanceof eZContentObject )
        {
            return $this->getUrl( $value );
        }
        if ( is_string( $value ) || is_numeric( $value ) )
        {
            return (string)$value;
        }
        return '';
    }

    protected function prepareEzXmlData( $xml )
    {
        if ( !is_string( $xml ) || trim( $xml ) === '' )
            return $xml;

        // Imported Ibexa/nexus rich text uses href="ezurl://<id>", href="eznode://<id>"
        // and href="ezobject://<id>" references, plus xlink:show for link targets.
        // eZ's output handler needs url_id/node_id/object_id and a target attribute.
        $xml = preg_replace( '/\s+xlink:show="none"/', '', $xml );
        $xml = preg_replace( '/\s+xlink:show="new"/', ' target="_blank"', $xml );
        $xml = preg_replace( '/\s+xlink:show="[^"]*"/', '', $xml );
        $xml = preg_replace( '/\s+xlink:show=\'[^\']*\'/', '', $xml );

        // A fragment (ezurl://179#section) becomes the link's anchor_name: left in the href it
        // was not matched and the page linked to the literal "ezurl://179#section".
        $xml = preg_replace_callback(
            '/href="ez(url|node|object):\/\/(\d+)(?:#([^"]*))?"/',
            function( $m )
            {
                $attr = $m[1] === 'url' ? 'url_id' : $m[1] . '_id';
                $out = $attr . '="' . $m[2] . '"';
                if ( isset( $m[3] ) && $m[3] !== '' )
                    $out .= ' anchor_name="' . $m[3] . '"';
                return $out;
            },
            $xml
        );

        return $xml;
    }

    protected function convertDocBookToEzXml( $xml )
    {
        if ( !is_string( $xml ) || trim( $xml ) === '' )
            return '';

        // Strip the imported docbook "default" namespace prefix so the output
        // handler recognises tags such as <para>, <section>, <link> etc.
        $xml = preg_replace( '/\s+xmlns:default="[^"]*"/', '', $xml );
        $xml = preg_replace( '/<(\/?)default:([\w-]+)/', '<$1$2', $xml );

        // Strip the default namespace declaration and any other docbook
        // namespace attributes the imported XML may carry.
        $xml = preg_replace( '/\s+xmlns="http:\/\/docbook\.org\/ns\/docbook"/', '', $xml );
        $xml = preg_replace( '/\s+xmlns:xlink="[^"]*"/', '', $xml );
        $xml = preg_replace( '/\s+xmlns:ezxhtml="[^"]*"/', '', $xml );
        $xml = preg_replace( '/\s+xmlns:ezcustom="[^"]*"/', '', $xml );
        $xml = preg_replace( '/\s+version="[^"]*"/', '', $xml );

        // Map imported docbook tag names to the eZ XML ones the output
        // handler understands.
        $tagMap = array(
            'para' => 'paragraph',
            'emphasis' => 'emphasize',
            'orderedlist' => 'ol',
            'itemizedlist' => 'ul',
            'listitem' => 'li',
            'subscript' => 'sub',
            'superscript' => 'sup',
            'literallayout' => 'literal',
        );
        foreach ( $tagMap as $from => $to )
        {
            $xml = preg_replace( '/<(\/?)' . $from . '(?![\w-])/i', '<$1' . $to, $xml );
        }

        // DocBook external links use xlink:href; the eZ output handler uses href.
        $xml = str_replace( 'xlink:href=', 'href=', $xml );

        // Ensure the root <section> carries the canonical eZ XML namespaces.
        $ezNs = ' xmlns:image="http://ez.no/namespaces/ezpublish3/image/"' .
                ' xmlns:xhtml="http://ez.no/namespaces/ezpublish3/xhtml/"' .
                ' xmlns:custom="http://ez.no/namespaces/ezpublish3/custom/"';
        $xml = preg_replace_callback(
            '/<section(\s[^>]*)?(\/?)>/',
            function( $m ) use ( $ezNs )
            {
                $attrs = isset( $m[1] ) ? $m[1] : '';
                $self = isset( $m[2] ) ? $m[2] : '';
                if ( strpos( $attrs, 'xmlns:image=' ) !== false )
                    return $m[0];
                return '<section' . $attrs . $ezNs . $self . '>';
            },
            $xml,
            1
        );

        return $this->prepareEzXmlData( $xml );
    }

    protected function renderAttribute( $attribute, $params )
    {
        $dataType = $attribute->attribute( 'data_type_string' );
        $alias = isset( $params['alias'] ) ? $params['alias'] : null;

        switch ( $dataType )
        {
            case 'ezimage':
                $url = $this->getImageUrl( $attribute, $alias );
                $alt = isset( $params['alt_text'] ) ? $params['alt_text'] : '';
                $link = isset( $params['link_href'] ) ? $params['link_href'] : null;
                $img = '<img src="' . $url . '" loading="lazy" alt="' . htmlspecialchars( $alt, ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML401 ) . '" class="exp_image-field" />';
                if ( $link )
                    return '<a href="' . $link . '">' . $img . '</a>';
                return $img;

            case 'ezxmltext':
                $xml = $attribute->content();
                if ( $xml instanceof eZXMLText )
                {
                    $xmlData = $xml->attribute( 'xml_data' );
                    $prepared = $this->prepareEzXmlData( $xmlData );
                    $preparedXml = new eZXMLText( $prepared, null );
                    $html = $preparedXml->attribute( 'output' )->outputText();
                    if ( $html === '' )
                    {
                        if ( strpos( $prepared, 'default:' ) !== false || strpos( $prepared, 'xmlns:default' ) !== false )
                        {
                            $converted = $this->convertDocBookToEzXml( $prepared );
                            if ( $converted !== '' )
                            {
                                $convertedXml = new eZXMLText( $converted, null );
                                $html = $convertedXml->attribute( 'output' )->outputText();
                            }
                        }
                    }
                    return $html;
                }
                return $attribute->toString();

            case 'ezurl':
                return $attribute->content();

            case 'ezkeyword':
                $keywords = $attribute->content();
                if ( is_array( $keywords ) )
                    return implode( ', ', $keywords );
                return (string)$keywords;

            case 'ezselection':
            case 'ezstring':
            case 'eztext':
            case 'ezemail':
            default:
                $content = $attribute->hasContent() ? $attribute->toString() : '';
                return $content;
        }
    }

    /**
     * A local copy of a Vimeo or Dailymotion video's thumbnail, as a site URL.
     *
     *   {video_thumbnail('vimeo', $id)}  ->  /var/site/storage/images/_video-thumbnails/vimeo-783454352.jpg
     *
     * Those services have no thumbnail URL that can be built from the id, and
     * the reference fetched one in the browser from vimeo.com / dailymotion.com.
     * A private Firefox window blocks those as tracking content, as do content
     * blockers, and the preview box stayed empty. So the server asks once,
     * keeps the image in storage and the page links to it like any other.
     *
     * A failed lookup is remembered for an hour so a page render does not
     * wait on it again. Returns '' when there is no thumbnail.
     *
     * YouTube goes through sevenxThemesMediaYouTube instead: its image URL is
     * known from the id, but loading it from img.youtube.com sends every
     * visitor's address to Google before they chose to play anything. It is
     * copied once into the same folder, and when YouTube has no image the
     * theme's neutral placeholder is returned rather than ''.
     *
     *   {video_thumbnail('youtube', $id, 'hqdefault')}
     *
     * @param string $service vimeo, dailymotion or youtube
     * @param string $id
     * @param string|null $size YouTube only: mqdefault (default), hqdefault ...
     * @return string
     */
    protected function videoThumbnail( $service, $id, $size = null )
    {
        $service = strtolower( (string)$service );
        if ( $service === 'youtube' )
        {
            self::loadYouTube();
            return sevenxThemesMediaYouTube::thumbnailUrl( $id, $size ? (string)$size : 'mqdefault' );
        }
        $id = (string)$id;
        if ( !in_array( $service, array( 'vimeo', 'dailymotion' ), true ) || !preg_match( '/^[A-Za-z0-9_-]{1,64}$/', $id ) )
            return '';

        // Below storage/images: the one storage folder the web servers hand out as files (Apache's
        // rewrite rules and Velocity's allowlist both pass var/*/storage/images/ and nothing else of
        // storage). A copy kept anywhere else is on disk but answers 404, and the preview stays
        // empty. The underscore keeps it apart from the content-named image folders.
        $dir = eZSys::storageDirectory() . '/images/_video-thumbnails';
        $base = $dir . '/' . $service . '-' . $id;
        // The demo content's videos ship their thumbnails with the theme, so a new installation shows
        // them at once, offline too, without waiting on the services on its first search
        $shipped = eZExtension::baseDirectory() . '/sevenx_themes_media/design/media/images/video-thumbnails/' . $service . '-' . $id;
        foreach ( array( 'jpg', 'png', 'webp' ) as $ext )
            if ( is_file( $shipped . '.' . $ext ) )
                return '/' . $shipped . '.' . $ext;
        // The node's own copy, or on a cluster the copy another node stored (served by the gateway)
        self::loadYouTube();
        foreach ( array( 'jpg', 'png', 'webp' ) as $ext )
            if ( sevenxThemesMediaYouTube::storedThumbnailExists( $base . '.' . $ext ) )
                return '/' . $base . '.' . $ext;
        if ( is_file( $base . '.fail' ) && filemtime( $base . '.fail' ) > time() - 3600 )
            return '';

        $context = stream_context_create( array(
            'http' => array( 'timeout' => 4, 'ignore_errors' => false,
                             'header' => "User-Agent: Exponential video thumbnail\r\n" ),
        ) );
        $image = false;
        if ( $service === 'vimeo' )
            $api = 'https://vimeo.com/api/oembed.json?width=640&url=' . rawurlencode( 'https://vimeo.com/' . $id );
        else
            $api = 'https://api.dailymotion.com/video/' . rawurlencode( $id ) . '?fields=thumbnail_360_url';

        $json = @file_get_contents( $api, false, $context );
        $data = $json !== false ? json_decode( $json, true ) : null;
        $url = is_array( $data ) ? ( $data['thumbnail_url'] ?? $data['thumbnail_360_url'] ?? '' ) : '';
        if ( is_string( $url ) && preg_match( '#^https://[^/]*(vimeocdn\.com|dmcdn\.net|dailymotion\.com)/#', $url ) )
            $image = @file_get_contents( $url, false, $context );

        $info = ( is_string( $image ) && $image !== '' ) ? @getimagesizefromstring( $image ) : false;
        $types = array( IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp' );
        if ( !is_dir( $dir ) )
        {
            eZDir::mkdir( $dir, false, true );
            self::giveToStorageOwner( $dir );
        }
        if ( !$info || !isset( $types[$info[2]] ) )
        {
            @touch( $base . '.fail' );
            self::giveToStorageOwner( $base . '.fail' );
            eZDebug::writeWarning( "No $service thumbnail for video $id", __METHOD__ );
            return '';
        }

        $file = $base . '.' . $types[$info[2]];
        // Stored through the cluster file handler: written whole, then renamed into place, so a
        // concurrent request never serves half an image; on a cluster also in the shared store, so
        // every node serves the same image instead of fetching its own (or answering 404).
        if ( !sevenxThemesMediaYouTube::storeThumbnail( $file, $image, image_type_to_mime_type( $info[2] ) ) )
            return '';
        @unlink( $base . '.fail' );
        return '/' . $file;
    }

    /**
     * Hands a folder or file the thumbnail lookup created to the owner of the storage folder, when
     * this runs as root (Velocity, a root command line). The site's PHP-FPM runs as that owner: a
     * root-owned folder would leave it unable to store a thumbnail or its failure marker, and it
     * would then ask the video service again on every page.
     */
    /**
     * Makes sevenxThemesMediaYouTube available even to a worker that started
     * before the class was in the autoload array (Velocity and FrankenPHP keep
     * the array their warm-up loaded).
     */
    protected static function loadYouTube()
    {
        if ( !class_exists( 'sevenxThemesMediaYouTube', true ) )
            require_once __DIR__ . '/../classes/sevenxthemesmediayoutube.php';
    }

    protected static function giveToStorageOwner( $path )
    {
        if ( !function_exists( 'posix_geteuid' ) || posix_geteuid() !== 0 || !file_exists( $path ) )
            return;
        $storage = eZSys::storageDirectory();
        @chown( $path, fileowner( $storage ) );
        @chgrp( $path, filegroup( $storage ) );
        if ( is_dir( $path ) )
            @chmod( $path, self::dirMode( 02775 ) );
    }

    /**
     * The mode $mode of a folder within the limit for new directories the kernel sets (EZP_DIR_MODE_MAX), see
     * sevenxThemesMediaYouTube::dirMode().
     *
     * @param int $mode
     * @return int
     */
    protected static function dirMode( $mode )
    {
        self::loadYouTube();
        return sevenxThemesMediaYouTube::dirMode( $mode );
    }

    protected function viewContent( $value, $viewType, $params = null )
    {
        $node = $this->toNode( $value );
        if ( !$node )
            return '';

        $object = $node->attribute( 'object' );
        if ( !$object )
            return '';

        $content = new expSiteApiContent( $object );
        $location = new expSiteApiLocation( $node );

        $tpl = eZTemplate::factory();
        $variables = array( 'content' => $content, 'location' => $location, 'node' => $node,
                            'object' => $object, 'view_type' => $viewType );
        if ( is_array( $params ) )
        {
            foreach ( $params as $key => $val )
            {
                $variables[$key] = $val;
            }
            if ( isset( $params['params'] ) && is_array( $params['params'] ) )
            {
                foreach ( $params['params'] as $key => $val )
                {
                    $variables[$key] = $val;
                }
            }
        }
        // The item is rendered on the page's own template object: what is set
        // here would otherwise still be defined when the pagelayout runs
        // ("Variable 'content' is already defined" on the search page).
        $saved = $this->setTemplateVariables( $tpl, $variables );

        $classIdentifier = (string)$object->attribute( 'class_identifier' );
        $templateUri = 'design:content/views/' . $viewType . '.tpl';
        foreach ( eZTemplateDesignResource::allDesignBases() as $base )
        {
            if ( file_exists( $base . '/templates/content/views/' . $viewType . '/' . $classIdentifier . '.tpl' ) )
            {
                $templateUri = 'design:content/views/' . $viewType . '/' . $classIdentifier . '.tpl';
                break;
            }
        }

        $result = $tpl->fetch( $templateUri );
        $this->restoreTemplateVariables( $tpl, $saved );
        return $result;
    }

    /**
     * Sets template variables and returns what they were before, for restoreTemplateVariables().
     */
    protected function setTemplateVariables( eZTemplate $tpl, array $variables )
    {
        $saved = array();
        foreach ( $variables as $key => $val )
        {
            $saved[$key] = $tpl->hasVariable( $key ) ? array( true, $tpl->variable( $key ) ) : array( false, null );
            $tpl->setVariable( $key, $val );
        }
        return $saved;
    }

    /**
     * Puts back the variables setTemplateVariables() replaced, and unsets those it added.
     */
    protected function restoreTemplateVariables( eZTemplate $tpl, array $saved )
    {
        foreach ( $saved as $key => $was )
        {
            if ( $was[0] )
                $tpl->setVariable( $key, $was[1] );
            else if ( $tpl->hasVariable( $key ) )
                $tpl->unsetVariable( $key );
        }
    }

    protected function toNode( $value )
    {
        $value = $this->resolveValue( $value );
        if ( $value instanceof eZContentObjectTreeNode )
            return $value;
        if ( $value instanceof eZContentObject )
            return eZContentObjectTreeNode::fetch( $value->attribute( 'main_node_id' ) );
        if ( is_array( $value ) && isset( $value['main_node_id'] ) )
            return eZContentObjectTreeNode::fetch( $value['main_node_id'] );
        if ( is_numeric( $value ) )
            return eZContentObjectTreeNode::fetch( (int)$value );
        return null;
    }

    protected function toObject( $value )
    {
        $value = $this->resolveValue( $value );
        if ( $value instanceof eZContentObject )
            return $value;
        if ( $value instanceof eZContentObjectTreeNode )
            return $value->attribute( 'object' );
        if ( is_numeric( $value ) )
            return eZContentObject::fetch( (int)$value );
        return null;
    }

    protected function getParam( $value, $key )
    {
        if ( is_array( $value ) )
            return isset( $value[$key] ) ? $value[$key] : null;
        if ( is_object( $value ) && method_exists( $value, 'attribute' ) )
            return $value->attribute( $key );
        return null;
    }

    protected function hasParam( $value, $key )
    {
        return is_array( $value ) ? isset( $value[$key] ) : ( is_object( $value ) && method_exists( $value, 'hasAttribute' ) ? $value->hasAttribute( $key ) : false );
    }

    protected function hasField( $value, $field )
    {
        $object = $this->toObject( $value );
        if ( !$object )
            return false;
        $dataMap = $object->dataMap();
        return isset( $dataMap[$field] ) && $dataMap[$field]->hasContent();
    }

    protected function firstNonEmptyField( $value, $fields )
    {
        $object = $this->toObject( $value );
        if ( !$object )
            return new sevenxThemesMediaField( array(), true );

        $dataMap = $object->dataMap();
        foreach ( $fields as $field )
        {
            if ( $field === 'name' )
                continue;
            if ( isset( $dataMap[$field] ) && $dataMap[$field]->hasContent() )
            {
                return $this->wrapAttribute( $dataMap[$field] );
            }
        }

        if ( in_array( 'name', $fields ) )
        {
            return new sevenxThemesMediaField( array( 'text' => $object->attribute( 'name' ) ), false );
        }

        return new sevenxThemesMediaField( array(), true );
    }

    /**
     * The tpl_block blocks imported from the Nexus reference lost their template parameter;
     * this is the block-id -> design template mapping (verified against the
     * reference rendering). Unmapped tpl blocks render nothing at all, like
     * the reference does for its context-empty tpl blocks.
     */
    /**
     * Resolves the {{ topic_tag }} placeholder in imported layout titles
     * with the current page's content name (like the reference twig does).
     */
    protected function layoutTitle( $title )
    {
        // The section headings and button labels are block parameters, which
        // have no translations of their own, so the ones the site ships are
        // translated like interface text (context design/media/block). A
        // heading nobody has translated comes back as it is.
        $title = (string)$title;
        if ( $title !== '' )
            $title = ezpI18n::tr( 'design/media/block', $title );
        if ( strpos( $title, 'topic_tag' ) === false )
            return $title;
        $name = '';
        if ( class_exists( 'expLayoutsResolver' ) )
        {
            $node = expLayoutsResolver::nodeFromPath( eZSys::requestURI() );
            if ( $node )
                $name = $node->attribute( 'name' );
        }
        return preg_replace( '/\{\{\s*topic_tag\s*\}\}/', $name, $title );
    }

    /**
     * Resolves a component block's (exp_component_<type>) 'content' parameter (a NEXUS
     * content id, +776 offset) to the component's content object.
     */
    protected function componentContent( $value )
    {
        $id = (int)$value;
        if ( $id <= 0 )
            return false;

        // The 'content' parameter is a Nexus content id.  The demo package
        // stores imported objects with remote_id 'media-o-<nexus_id+776>',
        // so try that first, then a direct 'media-o-<nexus_id>' mapping,
        // and finally the legacy numeric +776 / raw eZ object id fallbacks
        // for older layouts that may already store an eZ id.
        $object = eZContentObject::fetchByRemoteID( 'media-o-' . ( $id + 776 ) );
        if ( !$object )
            $object = eZContentObject::fetchByRemoteID( 'media-o-' . $id );
        if ( !$object )
            $object = eZContentObject::fetch( $id + 776 );
        if ( !$object )
            $object = eZContentObject::fetch( $id );
        return $object ? $object : false;
    }


    /**
     * A finished address for a node, from wherever it is being linked.
     *
     * For a node of this site that is the ordinary alias with whatever prefix
     * the current siteaccess needs; for a node of another site it is the
     * address that selects the site owning it. Templates print the result as
     * it is - running it through ezurl afterwards would undo the second case.
     *
     * @param eZContentObjectTreeNode $node
     * @return string
     */
    /**
     * Whether the current user may log in to a siteaccess: user/login with its SiteAccess limitation, the check the
     * login itself makes (eZUser::canLoginToSiteAccess()). The header's user menu (pagelayout/header/user_menu.tpl)
     * shows its administration link only then. False for the anonymous user, an empty name or a siteaccess that is
     * not in AvailableSiteAccessList.
     *
     * @param mixed $siteaccess
     * @return bool
     */
    protected function canLoginToSiteAccess( $siteaccess )
    {
        if ( !is_string( $siteaccess ) || $siteaccess === '' )
            return false;
        $available = (array)eZINI::instance( 'site.ini' )->variable( 'SiteAccessSettings', 'AvailableSiteAccessList' );
        if ( !in_array( $siteaccess, $available, true ) )
            return false;
        $user = eZUser::currentUser();
        if ( !$user instanceof eZUser || !$user->isRegistered() )
            return false;
        return (bool)$user->canLoginToSiteAccess( array( 'name' => $siteaccess ) );
    }

    /**
     * The address of a link that names another siteaccess ("/admin/content/dashboard" written in a page of the
     * site), or '' when $href is not such a link (then the template uses ezurl as usual).
     *
     * ezurl puts the current siteaccess's own access path in front of every relative link. Under URI matching
     * (/site/...) that turns /admin/... into /site/admin/..., a page of the site that does not exist. A link to
     * another siteaccess is built without it instead:
     * - MatchOrder has uri: the index dir without the access path (eZSys::indexDir( false )) and the link as it
     *   is, so the first element selects the siteaccess again; relative, so a cached page is right on every
     *   host and port the installation answers on (host-matched alpha: unchanged, /admin/...).
     * - no uri matching: the siteaccess's own address (ezpSiteAccessURL::root(), kernel) and the rest of the path.
     * The first element names a siteaccess when it is in AvailableSiteAccessList or a URIMatchMapItems key, and
     * is not the current siteaccess. The result is not escaped: the template washes it.
     *
     * @param mixed $href
     * @return string
     */
    protected function siteaccessHref( $href )
    {
        if ( !is_string( $href ) || $href === '' || $href[0] !== '/' || substr( $href, 0, 2 ) === '//' )
            return '';
        $first = strtok( substr( $href, 1 ), '/?#' );
        if ( $first === false || $first === '' )
            return '';

        $ini = eZINI::instance( 'site.ini' );
        $available = (array)$ini->variable( 'SiteAccessSettings', 'AvailableSiteAccessList' );
        $siteaccess = in_array( $first, $available, true ) ? $first : '';
        if ( $siteaccess === '' && $ini->hasVariable( 'SiteAccessSettings', 'URIMatchMapItems' ) )
        {
            foreach ( (array)$ini->variable( 'SiteAccessSettings', 'URIMatchMapItems' ) as $item )
            {
                $parts = explode( ';', (string)$item );
                if ( count( $parts ) >= 2 && $parts[0] === $first && in_array( $parts[1], $available, true ) )
                    $siteaccess = $parts[1];
            }
        }
        $current = isset( $GLOBALS['eZCurrentAccess']['name'] ) ? (string)$GLOBALS['eZCurrentAccess']['name'] : '';
        if ( $siteaccess === '' || $siteaccess === $current )
            return '';

        $order = $ini->variable( 'SiteAccessSettings', 'MatchOrder' );
        $order = is_array( $order ) ? $order : explode( ';', (string)$order );
        if ( in_array( 'uri', $order, true ) )
            return rtrim( eZSys::indexDir( false ), '/' ) . $href;

        if ( !class_exists( 'ezpSiteAccessURL' ) )
            return '';
        $root = ezpSiteAccessURL::root( $siteaccess );
        if ( !$root )
            return '';
        $rest = (string)substr( $href, strlen( $first ) + 1 );
        return rtrim( $root, '/' ) . ( $rest === '' ? '/' : $rest );
    }

    protected function siteUrl( $node )
    {
        if ( !$node instanceof eZContentObjectTreeNode )
            return '';

        $other = $this->otherSiteHref( $node );
        if ( $other !== false )
            return $other;

        $uri = '/' . $node->attribute( 'url_alias' );
        eZURI::transformURI( $uri, false, 'relative' );

        return $uri;
    }

    /** siteaccess name => array( home_node_id, uri_prefix, locale ), built once. */
    protected $siteMap = null;

    /**
     * The sites this installation serves, by siteaccess.
     *
     * Each site is a home node below the content root that its siteaccess hides
     * with PathPrefix, and each is reached through a url prefix of its own -
     * nothing for one matched by host, /<name> for one matched on the first url
     * segment. Both halves are needed to address a page of one site from
     * another, so both are read here.
     *
     * @return array
     */
    protected function siteMap()
    {
        if ( $this->siteMap !== null )
            return $this->siteMap;

        $ini = eZINI::instance( 'site.ini' );
        $this->siteMap = array();

        $related = $ini->hasVariable( 'SiteAccessSettings', 'RelatedSiteAccessList' )
                 ? (array)$ini->variable( 'SiteAccessSettings', 'RelatedSiteAccessList' ) : array();

        foreach ( $related as $name )
        {
            $name = trim( (string)$name );
            $dir  = 'settings/siteaccess/' . $name;
            if ( $name === '' || !file_exists( $dir . '/site.ini.append.php' ) )
                continue;

            $saIni = eZINI::instance( 'site.ini.append.php', $dir, null, false, null, true );
            if ( !$saIni->hasVariable( 'SiteSettings', 'IndexPage' ) )
                continue;

            // IndexPage is the only place the home node is named by id.
            if ( !preg_match( '#/content/view/full/(\d+)#',
                              (string)$saIni->variable( 'SiteSettings', 'IndexPage' ), $m ) )
                continue;

            $this->siteMap[$name] = array(
                'home'   => (int)$m[1],
                'prefix' => $this->siteAccessPrefix( $ini, $name ),
                'locale' => $saIni->hasVariable( 'SiteSettings', 'ContentObjectLocale' )
                          ? (string)$saIni->variable( 'SiteSettings', 'ContentObjectLocale' ) : '',
            );
        }

        return $this->siteMap;
    }

    /**
     * The url prefix that selects a siteaccess, '' when it is matched by host.
     */
    protected function siteAccessPrefix( eZINI $ini, $name )
    {
        foreach ( (array)$ini->variableArray( 'SiteAccessSettings', 'MatchOrder' ) as $matchOrder )
        {
            if ( $matchOrder === 'host' && $ini->hasVariable( 'SiteAccessSettings', 'HostMatchMapItems' ) )
            {
                foreach ( (array)$ini->variable( 'SiteAccessSettings', 'HostMatchMapItems' ) as $item )
                {
                    $parts = explode( ';', $item );
                    if ( isset( $parts[1] ) && $parts[1] === $name )
                        return '';
                }
            }
            else if ( $matchOrder === 'host_uri' && $ini->hasVariable( 'SiteAccessSettings', 'HostUriMatchMapItems' ) )
            {
                foreach ( (array)$ini->variable( 'SiteAccessSettings', 'HostUriMatchMapItems' ) as $item )
                {
                    $parts = explode( ';', $item );
                    if ( isset( $parts[2] ) && $parts[2] === $name )
                        return $parts[1] !== '' ? '/' . trim( $parts[1], '/' ) : '';
                }
            }
        }

        // Matched on the first url segment, which is the siteaccess name.
        return '/' . $name;
    }

    /**
     * A finished address for a node that belongs to another site, or false when
     * it belongs to this one and the ordinary alias will do.
     *
     * A node's url_alias is relative to the PathPrefix of whichever siteaccess
     * is rendering. For a node of another site that produces a path no
     * siteaccess can serve: from Fit & Healthy, Bold's careers page came out as
     * /bold-agency/careers, which this siteaccess looks up as
     * fit-healthy/bold-agency/careers and Bold's own siteaccess does not
     * recognise either, because PathPrefix is exactly the part it removes. The
     * only address that reaches the page is the one that selects the site that
     * owns it, so that is what is returned here - already complete, because
     * running it through ezurl would add this siteaccess's prefix back.
     *
     * @param eZContentObjectTreeNode $node
     * @return string|false
     */
    protected function otherSiteHref( $node )
    {
        if ( !$node instanceof eZContentObjectTreeNode )
            return false;

        $sites = $this->siteMap();
        if ( !$sites )
            return false;

        $current = isset( $GLOBALS['eZCurrentAccess']['name'] ) ? $GLOBALS['eZCurrentAccess']['name'] : '';
        $path    = '/' . trim( (string)$node->attribute( 'path_string' ), '/' ) . '/';

        // Every site whose home node the target sits under. The deepest wins,
        // so a site nested inside another is not mistaken for its parent.
        $owners = array();
        $depth  = -1;
        foreach ( $sites as $name => $site )
        {
            $home = eZContentObjectTreeNode::fetch( $site['home'] );
            if ( !$home )
                continue;

            $homePath = '/' . trim( (string)$home->attribute( 'path_string' ), '/' ) . '/';
            if ( strpos( $path, $homePath ) !== 0 )
                continue;

            $homeDepth = substr_count( $homePath, '/' );
            if ( $homeDepth > $depth )
            {
                $depth  = $homeDepth;
                $owners = array();
            }
            if ( $homeDepth === $depth )
                $owners[$name] = $site;
        }

        // Not part of any site, or part of this one: nothing to do.
        if ( !$owners || isset( $owners[$current] ) )
            return false;

        // Several siteaccesses can serve one site in different languages -
        // Bold is /bold and /bold_ger over the same home node. Prefer the one
        // whose language the target is actually translated into, so a German
        // only page is not linked through the English site.
        $object    = $node->object();
        $languages = $object ? (array)$object->attribute( 'available_languages' ) : array();
        $chosen    = null;

        foreach ( $owners as $name => $site )
        {
            if ( $site['locale'] !== '' && in_array( $site['locale'], $languages, true ) )
            {
                $chosen = $site;
                break;
            }
        }

        if ( $chosen === null )
            $chosen = reset( $owners );

        // The alias of the target and of its site's home node are both read in
        // the current context, so the difference between them is the path
        // within that site whatever prefix this siteaccess is removing.
        $home      = eZContentObjectTreeNode::fetch( $chosen['home'] );
        $nodeAlias = trim( (string)$node->attribute( 'url_alias' ), '/' );
        $homeAlias = trim( (string)$home->attribute( 'url_alias' ), '/' );

        $inSite = $nodeAlias;
        if ( $homeAlias !== '' && strpos( $nodeAlias . '/', $homeAlias . '/' ) === 0 )
            $inSite = trim( substr( $nodeAlias, strlen( $homeAlias ) ), '/' );

        $href = $chosen['prefix'] . ( $inSite === '' ? '/' : '/' . $inSite );

        return $href === '' ? '/' : $href;
    }

    /**
     * Resolves an ngenhancedlink attribute (JSON in data_text with nexus ids)
     * to hash('href','text','target'). Returns false when empty.
     */
    protected function enhancedLink( $value )
    {
        $json = '';
        if ( $value instanceof eZContentObjectAttribute )
            $json = (string)$value->attribute( 'data_text' );
        elseif ( is_string( $value ) )
            $json = $value;
        $json = str_replace( array( '\\n', "\n" ), '', $json );
        $data = json_decode( $json, true );
        if ( !is_array( $data ) || !isset( $data['type'] ) )
            return false;

        $href = '';
        // Set when $href is finished and must not be run through ezurl again.
        $absolute = false;
        $text = isset( $data['label'] ) && $data['label'] !== null && $data['label'] !== '' ? $data['label'] : '';
        if ( $data['type'] === 'external' )
        {
            $urlId = isset( $data['id'] ) ? (int)$data['id'] : 0;
            if ( $urlId > 0 )
            {
                $url = eZURL::fetch( $urlId );
                if ( $url )
                    $href = $url->attribute( 'url' );
            }
            if ( $href === '' && isset( $data['url'] ) )
                $href = (string)$data['url'];
            // An external link that starts with one "/" is relative to the host,
            // not to this siteaccess: "/bold/careers" on the Fit & Healthy site is
            // Bold's page. Run through ezurl it got this site's prefix in front
            // ("/site/bold/careers", a 404).
            if ( strlen( $href ) > 1 && $href[0] === '/' && $href[1] !== '/' )
                $absolute = true;
            if ( !isset( $data['target'] ) || !in_array( $data['target'], array( 'modal', 'embed' ) ) )
                $text = $href;
            elseif ( $text === '' )
                $text = $href;
        }
        else
        {
            // internal enhancedlink ids are nexus CONTENT ids; resolve them
            // using the same media-o-<nexus_id+776> / media-o-<nexus_id> / +776
            // / raw fallbacks that componentContent() uses.
            $refId = isset( $data['id'] ) ? (int)$data['id'] : 0;
            $object = false;
            // A value that names its target by remote id (content imported from another site keeps it next to
            // the id) is resolved by that: the id is this site's own then, and the nexus offset below would
            // try, and one day find, a different object.
            if ( !empty( $data['remote_id'] ) )
                $object = eZContentObject::fetchByRemoteID( (string)$data['remote_id'] );
            if ( !$object && $refId > 0 )
            {
                $object = eZContentObject::fetchByRemoteID( 'media-o-' . ( $refId + 776 ) );
                if ( !$object )
                    $object = eZContentObject::fetchByRemoteID( 'media-o-' . $refId );
                if ( !$object )
                    $object = eZContentObject::fetch( $refId + 776 );
                if ( !$object )
                    $object = eZContentObject::fetch( $refId );
            }
            $node = false;
            if ( $object )
                $node = eZContentObjectTreeNode::fetch( (int)$object->attribute( 'main_node_id' ) );

            // form targets: embedded information-collection form or modal trigger
            if ( isset( $data['target'] ) && in_array( $data['target'], array( 'embed', 'modal' ) )
                 && $node && $node->attribute( 'class_identifier' ) !== 'ng_video' )
            {
                return array(
                    'href' => '#',
                    'absolute' => false,
                    'text' => $node->attribute( 'name' ),
                    'target' => '',
                    'video' => false,
                    'video_title' => '',
                    'video_options' => '',
                    'form_embed' => $data['target'] === 'embed',
                    'form_modal' => $data['target'] === 'modal',
                    'form_object_id' => (int)$node->attribute( 'contentobject_id' ),
                    'form_node_id' => (int)$node->attribute( 'node_id' ),
                );
            }

            $isModal = isset( $data['target'] ) && $data['target'] === 'modal';
            if ( $isModal || ( $node && $node->attribute( 'class_identifier' ) === 'ng_video' ) )
            {
                // reference renders video links as modal triggers
                $title = $node ? $node->attribute( 'name' ) : $text;
                $videoOptions = $this->videoOptions( $object, $title );
                return array(
                    'href' => '#',
                    'absolute' => false,
                    'text' => $text !== '' ? $text : $title,
                    'target' => '',
                    'video' => true,
                    'video_title' => $title,
                    'video_options' => $videoOptions,
                    'form_embed' => false,
                    'form_modal' => false,
                    'form_object_id' => 0,
                    'form_node_id' => 0,
                );
            }
            if ( $node )
            {
                // A node of another site needs the address of that site, not a
                // path built from this siteaccess's alias, which cannot be
                // served from either.
                $otherSite = $this->otherSiteHref( $node );
                if ( $otherSite !== false )
                {
                    $href     = $otherSite;
                    $absolute = true;
                }
                else
                    $href = '/' . $node->attribute( 'url_alias' );

                $text = $node->attribute( 'name' );
            }
            else
            {
                // unresolvable internal target: reference renders href="#"
                $href = '#';
                if ( $text === '' )
                    $text = '#';
            }
        }
        if ( $href === '' )
            return false;
        if ( isset( $data['suffix'] ) && $data['suffix'] !== null && $data['suffix'] !== '' )
            $href .= $data['suffix'];

        $target = '';
        if ( isset( $data['target'] ) && ( $data['target'] === 'link_new_tab' || $data['target'] === '_blank' ) )
            $target = '_blank';

        return array(
            'href' => $href,
            'absolute' => $absolute,
            'text' => $text,
            'target' => $target,
            'rel_attribute' => isset( $data['rel_attribute'] ) ? (string) $data['rel_attribute'] : '',
            'video' => false,
            'video_title' => '',
            'video_options' => '',
            'form_embed' => false,
            'form_modal' => false,
            'form_object_id' => 0,
            'form_node_id' => 0,
        );
    }

    /**
     * Builds the data-video-options JSON string for an ng_video content object.
     * Matches the JSON shape used by Nexus modal video triggers.
     */
    protected function videoOptions( $object, $videoTitle )
    {
        $options = array(
            'videoTitle' => $videoTitle,
            'type'       => '',
            'fileLink'   => null,
            'mimeType'   => null,
            'identifier' => '',
            'poster'     => null,
            'autoplay'   => false,
        );

        if ( !$object )
            return json_encode( $options );

        $dataMap = $object->attribute( 'data_map' );

        $typeAttr = isset( $dataMap['video_type'] ) ? $dataMap['video_type'] : false;
        if ( $typeAttr )
        {
            $typeString = (string)$typeAttr->toString();
            if ( $typeString !== '' && $typeString !== 'a:0:{}' )
                $options['type'] = $typeString;
            else
            {
                // sckenhancedselection currently has empty options in the demo
                // package, so map the stored data_int index to the video type.
                $typeIndex = (int)$typeAttr->attribute( 'data_int' );
                $typeMap = array( 0 => 'upload', 1 => 'youtube', 2 => 'vimeo', 3 => 'dailymotion' );
                if ( isset( $typeMap[$typeIndex] ) )
                    $options['type'] = $typeMap[$typeIndex];
            }
        }

        if ( in_array( $options['type'], array( 'upload' ) ) )
        {
            $fileAttr = isset( $dataMap['video_file'] ) ? $dataMap['video_file'] : false;
            if ( $fileAttr && $fileAttr->attribute( 'has_content' ) )
            {
                $file = $fileAttr->content();
                if ( is_object( $file ) && $file instanceof eZBinaryFile )
                {
                    $options['fileLink'] = '/content/download/' . (int)$fileAttr->attribute( 'contentobject_id' ) . '/' . (int)$file->attribute( 'contentobject_attribute_id' );
                    $options['mimeType'] = (string)$file->attribute( 'mime_type' );
                }
                elseif ( is_array( $file ) )
                {
                    $options['fileLink'] = isset( $file['fileurl'] ) ? (string)$file['fileurl'] : ( isset( $file['url'] ) ? (string)$file['url'] : null );
                    $options['mimeType'] = isset( $file['mime_type'] ) ? (string)$file['mime_type'] : ( isset( $file['mimeType'] ) ? (string)$file['mimeType'] : null );
                }
            }
        }
        elseif ( in_array( $options['type'], array( 'youtube', 'vimeo', 'dailymotion' ) ) )
        {
            $idAttr = isset( $dataMap['video_identifier'] ) ? $dataMap['video_identifier'] : false;
            if ( $idAttr )
                $options['identifier'] = (string)$idAttr->toString();
            if ( $options['type'] === 'youtube' )
            {
                // The modal shows the click-to-load placeholder too, with the
                // local copy of the image rather than one from YouTube
                self::loadYouTube();
                $options['identifier'] = sevenxThemesMediaYouTube::id( $options['identifier'] );
                $options['thumbnail'] = sevenxThemesMediaYouTube::thumbnailUrl( $options['identifier'], 'hqdefault' );
            }
        }

        $posterAttr = isset( $dataMap['poster'] ) ? $dataMap['poster'] : false;
        if ( $posterAttr && $posterAttr->attribute( 'has_content' ) )
        {
            $poster = $posterAttr->content();
            if ( is_array( $poster ) && isset( $poster['original'] ) && is_array( $poster['original'] ) && isset( $poster['original']['url'] ) )
                $options['poster'] = (string)$poster['original']['url'];
        }

        $autoplayAttr = isset( $dataMap['autoplay'] ) ? $dataMap['autoplay'] : false;
        if ( $autoplayAttr )
            $options['autoplay'] = (bool)$autoplayAttr->content();

        return json_encode( $options );
    }

    /**
     * Resolves a docbook embed href (ezcontent://N / ezlocation://N with
     * NEXUS ids, +776/+554 offsets) to the embedded image.
     * Returns hash('url','alt') or false.
     */
    protected function embedImage( $href, $alias = 'i1320' )
    {
        if ( !preg_match( '#^ez(content|location)://(\d+)$#', (string)$href, $m ) )
            return false;
        $id = (int)$m[2];
        $object = false;
        if ( $m[1] === 'content' )
        {
            $object = eZContentObject::fetch( $id + 776 );
            if ( !$object )
                $object = eZContentObject::fetch( $id );
        }
        else
        {
            $node = eZContentObjectTreeNode::fetch( $id + 554 );
            if ( !$node )
                $node = eZContentObjectTreeNode::fetch( $id );
            if ( $node )
                $object = $node->attribute( 'object' );
        }
        if ( !$object )
            return false;
        $dataMap = $object->dataMap();
        if ( !isset( $dataMap['image'] ) || !$dataMap['image']->hasContent() )
            return false;
        $handler = $dataMap['image']->content();
        if ( !$handler )
            return false;
        $url = $this->imageAliasUrl( $handler, $alias ? $alias : 'i1320' );
        if ( $url === '' )
            return false;
        $altAlias = $handler->imageAlias( 'original' );
        $alt = is_array( $altAlias ) && isset( $altAlias['alternative_text'] ) ? $altAlias['alternative_text'] : '';
        return array( 'url' => $url, 'alt' => $alt );
    }

    protected function tplBlockTemplate( $blockId )
    {
        $map = array(
            13  => 'pagelayout/header.tpl',
            477 => 'pagelayout/breadcrumbs.tpl',
            14  => 'pagelayout/footer.tpl',
            318 => 'content/parts/full_header.tpl',
            316 => 'content/parts/full_image.tpl',
            317 => 'content/parts/full_body.tpl',
            321 => 'content/parts/full_recipe_info.tpl',
            327 => 'content/parts/topic_header.tpl',
            348 => 'content/parts/topic_header.tpl',
        );
        $blockId = (int)$blockId;
        if ( isset( $map[$blockId] ) )
            return $map[$blockId];

        // Imported layout blocks may get new IDs while sitting in the same
        // header/footer zones; resolve the template by zone/placeholder so
        // site header/footer still render even when block IDs are remapped.
        $db = eZDB::instance();
        $sql = 'SELECT b.placeholder, b.parent_id, z.identifier AS zone ' .
               'FROM explayouts_block b ' .
               'JOIN explayouts_zone z ON z.id = b.zone_id ' .
               'WHERE b.id = ' . $blockId;
        $rows = $db->arrayQuery( $sql );
        if ( !empty( $rows ) )
        {
            $row = $rows[0];
            if ( $row['zone'] === 'header' )
            {
                if ( $row['placeholder'] === 'root' )
                    return 'pagelayout/header.tpl';
                if ( $row['placeholder'] === 'main' && (int)$row['parent_id'] !== 0 )
                    return 'pagelayout/breadcrumbs.tpl';
            }
            elseif ( $row['zone'] === 'footer' && $row['placeholder'] === 'root' )
            {
                return 'pagelayout/footer.tpl';
            }
        }

        // Blocks added in the layout editor are not in the imported ID map.
        // They carry their own block_name parameter, which names a region
        // template under design:explayouts/tpl_block/. Only resolve names that
        // actually have a template, so an unmapped legacy block_name (for
        // example the imported "body" on block 349) keeps rendering nothing
        // rather than pointing at a missing include.
        return $this->tplBlockTemplateByName( $blockId );
    }

    /**
     * Resolve the template for one item of a list/grid/gallery block.
     *
     * Mirrors the Twig view resolution in the Nexus reference: prefer
     * content/views/<view>/<class>.tpl, otherwise fall back to the generic
     * content/views/<view>.tpl. The reference relies on that fallback — its
     * card/ directory holds only ng_job_position, and every other class is
     * rendered by the generic card template.
     *
     * An item view "<view>_with_intro" (standard_with_intro, card_with_intro,
     * listitem_with_intro ...) is the view <view> with its intro shown: when no
     * template is named after it, the templates of <view> draw it, so every
     * item view the block editor offers works in every block without a
     * template of its own. The caller passes with_intro to show the intro.
     *
     * Returns a design-relative path, or '' when neither template exists, so
     * the caller can skip the include instead of pointing at a missing file.
     */
    protected function itemViewTemplate( $viewType, $classIdentifier )
    {
        $viewType = trim( (string)$viewType );
        $classIdentifier = trim( (string)$classIdentifier );

        if ( $viewType === '' || !preg_match( '/^[a-z0-9_]+$/', $viewType ) )
            return '';

        $viewTypes = array( $viewType );
        if ( substr( $viewType, -11 ) === '_with_intro' && strlen( $viewType ) > 11 )
            $viewTypes[] = substr( $viewType, 0, -11 );

        $candidates = array();
        foreach ( $viewTypes as $view )
        {
            if ( $classIdentifier !== '' && preg_match( '/^[a-z0-9_]+$/', $classIdentifier ) )
                $candidates[] = 'content/views/' . $view . '/' . $classIdentifier . '.tpl';
            $candidates[] = 'content/views/' . $view . '.tpl';
        }

        $bases = eZTemplateDesignResource::allDesignBases();
        foreach ( $candidates as $candidate )
        {
            foreach ( $bases as $base )
            {
                if ( file_exists( $base . '/templates/' . $candidate ) )
                    return $candidate;
            }
        }

        return '';
    }

    /**
     * URL for the topic named by a tag, mirroring ngsite_topic_path() in the
     * Nexus site-bundle (Netgen\Bundle\SiteBundle\Topic\UrlGenerator).
     *
     * The reference looks for a visible, main-location ng_topic inside the site
     * subtree that carries the tag, and returns that location's URL; when no
     * such topic exists it returns the tag's own URL. This does the same over
     * the eztags link table, and returns '' when there is nothing to link to so
     * the caller can render the keyword as plain text rather than a dead link.
     *
     * Returns an internal path (like url_alias); pass it through ezurl.
     *
     * Accepts a tag id, or a content_tags() row (hash with an 'id' key).
     */
    protected function topicPath( $tag )
    {
        $tagId = 0;
        if ( is_array( $tag ) && isset( $tag['id'] ) )
            $tagId = (int)$tag['id'];
        elseif ( is_numeric( $tag ) )
            $tagId = (int)$tag;

        if ( $tagId <= 0 )
            return '';

        $db = eZDB::instance();

        // Restrict to the active site subtree so a tag shared across sites
        // resolves to this site's topic.
        $rootNodeId = (int)eZINI::instance( 'content.ini' )->variable( 'NodeSettings', 'RootNode' );
        $subtreeFilter = '';
        if ( $rootNodeId > 0 )
        {
            $rootNode = eZContentObjectTreeNode::fetch( $rootNodeId );
            if ( $rootNode )
            {
                $pathString = $db->escapeString( (string)$rootNode->attribute( 'path_string' ) );
                $subtreeFilter = " AND t.path_string LIKE '" . $pathString . "%' AND t.node_id <> " . $rootNodeId;
            }
        }

        // The tag import left two parallel trees: the canonical one under the
        // "Topics" parent (nexus-* remote ids), which the ng_topic nodes are
        // tagged with, and a flat duplicate at the root, which the articles'
        // main_topic and tags fields point at. Match the exact tag id first,
        // then fall back to any tag carrying the same keyword, so a topic
        // still resolves while the duplicate ids remain in the data.
        $tagFilters = array( 'l.keyword_id = ' . $tagId );

        $keywordRows = $db->arrayQuery(
            'SELECT keyword FROM eztags WHERE id = ' . $tagId
        );
        if ( !empty( $keywordRows ) )
        {
            $keyword = trim( (string)$keywordRows[0]['keyword'] );
            if ( $keyword !== '' )
            {
                $escaped = $db->escapeString( $keyword );
                $tagFilters[] = "l.keyword_id IN ( SELECT id FROM eztags WHERE keyword = '" . $escaped . "' )";
            }
        }

        foreach ( $tagFilters as $tagFilter )
        {
            $rows = $db->arrayQuery(
                'SELECT t.node_id FROM eztags_attribute_link l ' .
                'JOIN ezcontentobject o ON o.id = l.object_id ' .
                'JOIN ezcontentclass c ON c.id = o.contentclass_id AND c.version = 0 ' .
                'JOIN ezcontentobject_tree t ON t.contentobject_id = o.id AND t.node_id = t.main_node_id ' .
                'WHERE ' . $tagFilter .
                " AND c.identifier = 'ng_topic'" .
                ' AND o.status = ' . eZContentObject::STATUS_PUBLISHED .
                ' AND t.is_invisible = 0' .
                $subtreeFilter .
                ' ORDER BY t.node_id',
                // One row, through the driver: LIMIT is not SQL every database accepts (Oracle refuses it)
                array( 'limit' => 1 )
            );

            if ( empty( $rows ) )
                continue;

            $node = eZContentObjectTreeNode::fetch( (int)$rows[0]['node_id'] );
            if ( !$node )
                continue;

            $url = '/' . ltrim( (string)$node->attribute( 'url_alias' ), '/' );
            // An internal path, as url_alias and tag_url() give: the template
            // applies ezurl, and ezurl is what adds the index and the siteaccess.
            // transformURI() here added the siteaccess as well, so a template
            // using ezurl -- the article header's main topic -- linked to
            // /site/site/running; and the fallback below (tag_url) was never
            // transformed, so the templates that used this raw lost the prefix
            // whenever no topic carried the tag.
            return $url;
        }

        // No ng_topic carries this tag, so fall back to the tag's own page,
        // exactly as the reference UrlGenerator does.
        return $this->tagUrl( $tagId );
    }

    /**
     * URL of a tag's own page, the eZ4 equivalent of ibexa_path(tag) in the
     * reference templates.
     *
     * eZTagsObject::getUrl() builds "<URLPrefix>/<ancestor keywords>/<keyword>"
     * from eztags.ini (URLPrefix=tags/view), which produces the same form the
     * reference does, e.g. /tags/view/Topics/Organic+food. Tags whose path is
     * not fully resolvable fall back to tags/id/<id>, which getUrl() handles.
     *
     * Accepts a tag id or a content_tags() row.
     */
    protected function tagUrl( $tag )
    {
        $tagId = 0;
        if ( is_array( $tag ) && isset( $tag['id'] ) )
            $tagId = (int)$tag['id'];
        elseif ( is_numeric( $tag ) )
            $tagId = (int)$tag;

        if ( $tagId <= 0 )
            return '';

        $tagObject = eZTagsObject::fetch( $tagId );
        if ( !$tagObject instanceof eZTagsObject )
            return '';

        $url = (string)$tagObject->getUrl();
        if ( $url === '' )
            return '';

        // Siteaccess-relative, because every caller passes the result through
        // ezurl and ezurl is what adds the siteaccess.
        //
        // transformURI() here added it too, so a tag link came out as
        // /site/site/tags/view/Topics/Vegan -- which is not merely untidy, it
        // is a 404. Both callers do it: content/parts/tags.tpl renders the link
        // directly, and tags/view.tpl hands this to navigator/google.tpl, which
        // applies ezurl to the page_uri it is given.
        return '/' . ltrim( $url, '/' );
    }

    /**
     * Resolve a tpl_block through its own block_name parameter.
     */
    protected function tplBlockTemplateByName( $blockId )
    {
        $db = eZDB::instance();
        $rows = $db->arrayQuery(
            'SELECT value FROM explayouts_block_parameter ' .
            "WHERE name = 'block_name' AND block_id = " . (int)$blockId
        );
        if ( empty( $rows ) )
            return '';

        $name = trim( (string)$rows[0]['value'] );
        if ( $name === '' || !preg_match( '/^[a-z0-9_]+$/', $name ) )
            return '';

        $relative = 'explayouts/tpl_block/' . $name . '.tpl';
        foreach ( eZTemplateDesignResource::allDesignBases() as $base )
        {
            if ( file_exists( $base . '/templates/' . $relative ) )
                return $relative;
        }
        return '';
    }

    /**
     * Recipe JSON-LD schema for ng_recipe full views.
     */
    protected function recipeSchema( $node )
    {
        if ( !$node instanceof eZContentObjectTreeNode )
        {
            $object = $this->toObject( $node );
            if ( $object instanceof eZContentObject )
                $node = $object->attribute( 'main_node' );
        }
        if ( !$node instanceof eZContentObjectTreeNode )
            return '';

        $object = $node->attribute( 'object' );
        if ( !$object || $object->attribute( 'class_identifier' ) !== 'ng_recipe' )
            return '';

        $dataMap = $node->dataMap();
        $siteUrl = 'https://' . eZINI::instance( 'site.ini' )->variable( 'SiteSettings', 'SiteURL' );

        $recipe = array(
            '@context' => 'http://schema.org',
            '@type' => 'Recipe',
            'name' => $object->attribute( 'name' ),
        );

        $published = $object->attribute( 'published' );
        if ( $published )
            $recipe['datePublished'] = date( 'Y-m-d', (int)$published );

        if ( isset( $dataMap['preparation_time'] ) && $dataMap['preparation_time']->hasContent() )
        {
            $minutes = (int)$dataMap['preparation_time']->content();
            if ( $minutes > 0 )
                $recipe['totalTime'] = 'PT' . $minutes . 'M';
        }

        $nutrition = array( '@type' => 'NutritionInformation' );
        if ( isset( $dataMap['serving_calories'] ) && $dataMap['serving_calories']->hasContent() )
            $nutrition['calories'] = (string)(int)$dataMap['serving_calories']->content();
        if ( isset( $dataMap['serving_fat'] ) && $dataMap['serving_fat']->hasContent() )
            $nutrition['fatContent'] = (string)(int)$dataMap['serving_fat']->content();
        if ( isset( $dataMap['serving_carbohydrates'] ) && $dataMap['serving_carbohydrates']->hasContent() )
            $nutrition['carbohydrateContent'] = (string)(int)$dataMap['serving_carbohydrates']->content();
        if ( isset( $dataMap['serving_protein'] ) && $dataMap['serving_protein']->hasContent() )
            $nutrition['proteinContent'] = (string)(int)$dataMap['serving_protein']->content();

        if ( count( $nutrition ) > 1 )
            $recipe['nutrition'] = $nutrition;

        if ( isset( $dataMap['full_intro'] ) && $dataMap['full_intro']->hasContent() )
        {
            $output = $dataMap['full_intro']->content()->attribute( 'output' )->attribute( 'output_text' );
            $description = html_entity_decode( strip_tags( $output ), ENT_QUOTES, 'UTF-8' );
            $description = trim( $description );
            if ( $description !== '' )
                $recipe['description'] = $description;
        }

        if ( isset( $dataMap['authors'] ) && $dataMap['authors']->hasContent() )
        {
            $authorsData = $dataMap['authors']->content();
            if ( isset( $authorsData['relation_list'] ) && is_array( $authorsData['relation_list'] ) )
            {
                $authorIds = array();
                foreach ( $authorsData['relation_list'] as $rel )
                {
                    $authorId = isset( $rel['contentobject_id'] ) ? (int)$rel['contentobject_id'] : 0;
                    if ( $authorId > 0 && !in_array( $authorId, $authorIds ) )
                        $authorIds[] = $authorId;
                }

                if ( !empty( $authorIds ) )
                {
                    $recipe['author'] = array();
                    foreach ( $authorIds as $authorId )
                    {
                        $author = eZContentObject::fetch( $authorId );
                        if ( $author )
                        {
                            $recipe['author'][] = array(
                                '@type' => 'Person',
                                'name' => $author->attribute( 'name' ),
                            );
                        }
                    }
                    if ( count( $recipe['author'] ) === 1 )
                        $recipe['author'] = $recipe['author'][0];
                }
            }
        }

        if ( isset( $dataMap['image'] ) && $dataMap['image']->hasContent() )
        {
            $imageUrl = $this->getImageUrl( $dataMap['image'], 'i1320' );
            if ( $imageUrl !== '' )
            {
                if ( strpos( $imageUrl, 'http' ) !== 0 )
                    $imageUrl = $siteUrl . '/' . ltrim( $imageUrl, '/' );
                $recipe['image'] = $imageUrl;
            }
        }

        // The content license (xrowmetadata 1.4.9 and later): schema.org "license" of the Recipe.
        if ( class_exists( 'xrowMetaDataLicenseOperator' ) && $node instanceof eZContentObjectTreeNode )
        {
            $license = xrowMetaDataLicenseOperator::forOutput( $node );
            if ( is_array( $license ) && $license['show']['json_ld'] )
                $recipe['license'] = json_decode( $license['json_ld_value'], true );
        }

        $recipe['publisher'] = array(
            '@type' => 'Organization',
            'name' => eZINI::instance( 'site.ini' )->variable( 'SiteSettings', 'SiteName' ),
        );

        // JSON_LD_FLAGS: a "</script>" in a title or description stays inside the block.
        $json = json_encode( $recipe, self::JSON_LD_FLAGS | JSON_PRETTY_PRINT );
        if ( $json === false )
            return '';
        return '<script type="application/ld+json">' . $json . '</script>';
    }

    /**
     * Tags linked to a content object via the imported eztags link table
     * (the eztags extension itself is not installed on this install).
     * Returns array of hash('id', 'keyword').
     *
     * Only the links of the object's own eztags fields in its current version
     * are read: $field names one of those fields, or with a leading "-" leaves
     * one out ('-main_topic': every tag field but the main topic). The tag
     * import left link rows behind that point at no field of the object (an
     * attribute id of 0, of another datatype or of an earlier version); read
     * with the rest, they put a keyword in front of the editor's order or
     * listed a tag on content whose tag field is empty.
     */
    protected function contentTags( $value, $field = null )
    {
        $object = $this->toObject( $value );
        if ( !$object )
            return array();

        $objectId = (int)$object->attribute( 'id' );
        $version = (int)$object->attribute( 'current_version' );
        $db = eZDB::instance();

        $exclude = false;
        $identifier = null;
        if ( $field !== null && $field !== '' )
        {
            $exclude = strpos( $field, '-' ) === 0;
            $identifier = $exclude ? substr( $field, 1 ) : $field;
        }

        $attrIds = array();
        foreach ( $object->dataMap() as $key => $attr )
        {
            if ( !$attr instanceof eZContentObjectAttribute || $attr->attribute( 'data_type_string' ) !== 'eztags' )
                continue;
            if ( $identifier !== null && ( $key === $identifier ) === $exclude )
                continue;
            $attrIds[] = (int)$attr->attribute( 'id' );
        }
        if ( !$attrIds )
            return array();

        try
        {
            if ( $db->databaseName() === 'mongo' )
            {
                // MongoDB has no JOIN and the driver returns an empty result
                // for SQL it will not translate, so this operator reported no
                // tags for every object and the tag list vanished from every
                // page that renders one. The two collections are read
                // separately and matched below.
                $rows = $this->contentTagRowsOnMongo( $objectId, $attrIds, $version );
            }
            else
            {
                // Order by the link priority: that is the editor's field order, and
                // it is what the reference renders. Sorting by keyword instead put
                // every multi-tag list in the wrong order.
                $rows = $db->arrayQuery(
                    'SELECT t.id, t.keyword, t.parent_id, l.priority FROM eztags t ' .
                    'JOIN eztags_attribute_link l ON l.keyword_id = t.id ' .
                    'WHERE l.object_id = ' . $objectId .
                    ' AND l.objectattribute_id IN (' . implode( ',', $attrIds ) . ')' .
                    ' AND l.objectattribute_version = ' . $version .
                    ' ORDER BY l.priority, l.id'
                );
            }
        }
        catch ( Exception $e )
        {
            error_log( 'content_tags query failed (object ' . $objectId . '): ' . $e->getMessage() );
            $rows = array();
        }

        // The tag import left every keyword duplicated across two trees, so the
        // same keyword can come back twice for one object. Collapse by keyword
        // to avoid rendering it twice.
        $out = array();
        $seen = array();
        foreach ( $rows as $row )
        {
            $keyword = (string)$row['keyword'];
            $key = mb_strtolower( trim( $keyword ) );
            if ( $key === '' || isset( $seen[$key] ) )
                continue;

            $seen[$key] = true;
            $out[] = array( 'id' => (int)$row['id'], 'keyword' => $keyword );
        }
        return $out;
    }

    /**
     * The rows contentTags() would have got from its JOIN, read from MongoDB.
     *
     * eztags_attribute_link is read for the object, narrowed to the same
     * attributes and version the SQL names, and the keywords are looked up in
     * eztags. The result keeps the shape and the ordering the caller expects
     * - link priority, then link id - so the de-duplication that follows is
     * unchanged.
     *
     * @param int $objectId
     * @param int[] $attrIds the eztags attribute ids whose links are read
     * @param int $version the object's current version
     * @return array rows of id, keyword, parent_id, priority
     */
    protected function contentTagRowsOnMongo( $objectId, array $attrIds, $version )
    {
        $db = eZDB::instance();

        $links = $db->arrayQuery( 'SELECT id, keyword_id, objectattribute_id, objectattribute_version, priority'
            . ' FROM eztags_attribute_link WHERE object_id = ' . (int)$objectId );

        $wanted = array();
        foreach ( (array)$links as $link )
        {
            if ( !in_array( (int)$link['objectattribute_id'], $attrIds, true ) )
                continue;
            // a document without the column is taken as the current version
            if ( isset( $link['objectattribute_version'] ) && (int)$link['objectattribute_version'] !== (int)$version )
                continue;

            $wanted[] = array(
                'keyword_id' => (int)$link['keyword_id'],
                // Neither column is guaranteed to be present on a document.
                'priority'   => isset( $link['priority'] ) ? (int)$link['priority'] : 0,
                'link_id'    => isset( $link['id'] ) ? (int)$link['id'] : 0,
            );
        }

        if ( !$wanted )
            return array();

        $keywordIds = array();
        foreach ( $wanted as $link )
            $keywordIds[$link['keyword_id']] = true;

        $tags = array();
        foreach ( (array)$db->arrayQuery( 'SELECT id, keyword, parent_id FROM eztags WHERE id IN ( '
            . implode( ', ', array_keys( $keywordIds ) ) . ' )' ) as $tag )
        {
            $tags[(int)$tag['id']] = $tag;
        }

        // ORDER BY l.priority, l.id
        usort( $wanted, function ( $first, $second )
        {
            if ( $first['priority'] !== $second['priority'] )
                return $first['priority'] - $second['priority'];
            return $first['link_id'] - $second['link_id'];
        } );

        $rows = array();
        foreach ( $wanted as $link )
        {
            // An inner join drops a link whose keyword is gone.
            if ( !isset( $tags[$link['keyword_id']] ) )
                continue;

            $tag = $tags[$link['keyword_id']];
            $rows[] = array(
                'id'        => $tag['id'],
                'keyword'   => $tag['keyword'],
                'parent_id' => $tag['parent_id'],
                'priority'  => $link['priority'],
            );
        }

        return $rows;
    }

    protected function getField( $value, $field )
    {
        $object = $this->toObject( $value );
        if ( !$object )
            return null;
        $dataMap = $object->dataMap();
        return isset( $dataMap[$field] ) ? $dataMap[$field] : null;
    }

    protected function getRelations( $value, $field )
    {
        $object = $this->toObject( $value );
        if ( !$object )
            return array();
        $dataMap = $object->dataMap();
        if ( !isset( $dataMap[$field] ) )
            return array();

        $attr = $dataMap[$field];
        if ( !$attr->hasContent() )
            return array();

        $out = array();
        if ( $attr->attribute( 'data_type_string' ) == 'ezobjectrelation' )
        {
            $id = (int)$attr->content();
            $rel = eZContentObject::fetch( $id );
            if ( $rel )
                $out[] = $rel;
        }
        elseif ( $attr->attribute( 'data_type_string' ) == 'ezobjectrelationlist' )
        {
            $list = $attr->content();
            if ( is_array( $list ) && isset( $list['relation_list'] ) )
                $list = $list['relation_list'];
            if ( is_array( $list ) )
            {
                foreach ( $list as $item )
                {
                    $id = isset( $item['contentobject_id'] ) ? (int)$item['contentobject_id'] : 0;
                    $rel = false;
                    if ( $id )
                    {
                        $rel = eZContentObject::fetch( $id );
                    }
                    elseif ( isset( $item['contentobject_remote_id'] ) && $item['contentobject_remote_id'] !== '' )
                    {
                        $rel = eZContentObject::fetchByRemoteID( $item['contentobject_remote_id'] );
                    }
                    if ( $rel )
                        $out[] = $rel;
                }
            }
        }
        return $out;
    }

    protected function filterChildren( $value, $classes, $limit )
    {
        $node = $this->toNode( $value );
        if ( !$node )
            return array();

        $params = array(
            'ClassFilterType' => 'include',
            'ClassFilterArray' => is_array( $classes ) ? $classes : array( $classes ),
            'Limit' => (int)$limit,
            'SortBy' => array( 'published', false )
        );
        $children = eZContentObjectTreeNode::subTreeByNodeID( $params, $node->attribute( 'node_id' ) );
        if ( !is_array( $children ) )
            return array();

        $out = array();
        foreach ( $children as $child )
        {
            $out[] = $child;
        }
        return $out;
    }

    protected function getParent( $value )
    {
        $node = $this->toNode( $value );
        if ( !$node )
            return null;
        $parent = $node->attribute( 'parent' );
        if ( $parent instanceof eZContentObjectTreeNode )
            return $parent;
        return null;
    }

    protected function openGraph( $value )
    {
        $object = $this->toObject( $value );
        if ( !$object )
            $object = $this->currentPageObject();
        if ( !$object )
            return array();

        $siteUrl = eZINI::instance( 'site.ini' )->variable( 'SiteSettings', 'SiteURL' );
        $mainNode = eZContentObjectTreeNode::fetch( $object->attribute( 'main_node_id' ) );
        $url = $mainNode ? 'https://' . $siteUrl . '/' . $mainNode->attribute( 'url_alias' ) : '';

        $type = 'website';
        $classIdentifier = $object->attribute( 'class_identifier' );
        if ( in_array( $classIdentifier, array( 'ng_article', 'ng_blog_post', 'ng_recipe', 'ng_news' ) ) )
            $type = 'article';

        $tags = array();
        $tags[] = array( 'tagName' => 'og:title', 'tagValue' => (string)$object->attribute( 'name' ) );
        $tags[] = array( 'tagName' => 'og:description', 'tagValue' => $this->openGraphDescription( $object ) );
        // The metadata attribute's own or class default image is printed by xrowmetadata's opengraph_image.tpl
        // (meta.tpl), with its alias, size and twitter:image; a second og:image here would contradict it.
        if ( !$this->metadataOpenGraphImageShown( $object ) )
            $tags[] = array( 'tagName' => 'og:image', 'tagValue' => $this->openGraphImage( $object ) );
        $tags[] = array( 'tagName' => 'og:type', 'tagValue' => $type );
        if ( $url !== '' )
            $tags[] = array( 'tagName' => 'og:url', 'tagValue' => $url );

        return $tags;
    }

    protected function openGraphDescription( $object )
    {
        $dataMap = $object->dataMap();

        if ( isset( $dataMap['metadata'] ) && $dataMap['metadata']->hasContent() )
        {
            $metadata = $dataMap['metadata']->content();
            if ( is_object( $metadata ) && isset( $metadata->description ) && trim( $metadata->description ) !== '' )
                return $this->plainText( $metadata->description, 160 );
        }

        $field = $this->firstNonEmptyField( $object, array( 'full_intro', 'teaser_intro', 'description', 'body' ) );
        if ( !$field->attribute( 'empty' ) )
        {
            $value = $field->attribute( 'value' );
            if ( isset( $value['text'] ) )
                return $this->plainText( $value['text'], 160 );
        }

        return (string)$object->attribute( 'name' );
    }

    /**
     * Whether the metadata attribute (xrowmetadata 1.4.7 and later) resolves an Open Graph image of its own or of
     * its class default, which meta.tpl then prints through design:xrowmetadata/opengraph_image.tpl.
     */
    protected function metadataOpenGraphImageShown( $object )
    {
        $dataMap = $object->dataMap();
        if ( !isset( $dataMap['metadata'] ) || !$dataMap['metadata']->hasContent() )
            return false;
        $metadata = $dataMap['metadata']->content();
        if ( !is_object( $metadata ) || !method_exists( $metadata, 'hasAttribute' ) || !$metadata->hasAttribute( 'og_image_info' ) )
            return false;
        $info = $metadata->attribute( 'og_image_info' );
        return is_array( $info ) && isset( $info['url'] ) && (string)$info['url'] !== '';
    }

    protected function openGraphImage( $object )
    {
        $siteUrl = eZINI::instance( 'site.ini' )->variable( 'SiteSettings', 'SiteURL' );
        $dataMap = $object->dataMap();

        // xrowmetadata og_image
        if ( isset( $dataMap['metadata'] ) && $dataMap['metadata']->hasContent() )
        {
            $metadata = $dataMap['metadata']->content();
            if ( is_object( $metadata ) && isset( $metadata->og_image ) && (int)$metadata->og_image > 0 )
            {
                $imageUrl = $this->imageObjectUrl( (int)$metadata->og_image );
                if ( $imageUrl !== '' )
                    return 'https://' . $siteUrl . $imageUrl;
            }
        }

        // object image / teaser_image
        foreach ( array( 'image', 'teaser_image' ) as $attrName )
        {
            if ( isset( $dataMap[$attrName] ) && $dataMap[$attrName]->hasContent() )
            {
                $imageUrl = $this->imageAttributeUrl( $dataMap[$attrName] );
                if ( $imageUrl !== '' )
                    return 'https://' . $siteUrl . $imageUrl;
            }
        }

        // site default open graph image
        $remoteID = eZINI::instance( 'menu.ini' )->variable( 'SiteInfo', 'RemoteID' );
        if ( $remoteID )
        {
            $siteInfo = eZContentObject::fetchByRemoteID( $remoteID );
            if ( $siteInfo instanceof eZContentObject )
            {
                $siteDataMap = $siteInfo->dataMap();
                if ( isset( $siteDataMap['site_opengraph_image'] ) && $siteDataMap['site_opengraph_image']->hasContent() )
                {
                    $imageUrl = $this->imageAttributeUrl( $siteDataMap['site_opengraph_image'] );
                    if ( $imageUrl !== '' )
                        return 'https://' . $siteUrl . $imageUrl;
                }
            }
        }

        // A design file, not a storage path. The previous fallback pointed at
        // an object id, version and language that only existed in one database.
        return 'https://' . $siteUrl . '/extension/sevenx_themes_media/design/media/images/favicon/favicon-banner.jpg';
    }

    protected function imageAttributeUrl( $attr )
    {
        if ( !$attr instanceof eZContentObjectAttribute )
            return '';
        $handler = $attr->content();
        if ( !$handler instanceof eZImageAliasHandler )
            return '';
        foreach ( array( 'i1320', 'large', 'original' ) as $alias )
        {
            $aliasData = $handler->imageAlias( $alias );
            if ( $aliasData && isset( $aliasData['url'] ) && $aliasData['url'] !== '' )
            {
                $url = (string)$aliasData['url'];
                if ( $url[0] !== '/' )
                    $url = '/' . $url;
                return $url;
            }
        }
        return '';
    }

    protected function imageObjectUrl( $objectId )
    {
        $object = eZContentObject::fetch( $objectId );
        if ( !$object )
            return '';
        $dataMap = $object->dataMap();
        foreach ( array( 'image', 'teaser_image', 'site_opengraph_image', 'site_logo', 'file' ) as $attrName )
        {
            if ( isset( $dataMap[$attrName] ) && $dataMap[$attrName]->hasContent() )
            {
                $dataType = $dataMap[$attrName]->attribute( 'data_type_string' );
                if ( $dataType == 'ezimage' )
                {
                    $url = $this->imageAttributeUrl( $dataMap[$attrName] );
                    if ( $url !== '' )
                        return $url;
                }
                elseif ( $dataType == 'ezbinaryfile' )
                {
                    $url = $this->binaryFileUrl( $dataMap[$attrName] );
                    if ( $url !== '' )
                        return $url;
                }
                elseif ( $dataType == 'ezstring' )
                {
                    $url = trim( $dataMap[$attrName]->toString() );
                    if ( $url !== '' )
                        return $url;
                }
            }
        }
        return '';
    }

    protected function plainText( $text, $length )
    {
        $text = html_entity_decode( (string)$text, ENT_QUOTES | ENT_HTML401, 'UTF-8' );
        $text = strip_tags( $text );
        $text = preg_replace( '/\s+/', ' ', $text );
        $text = trim( $text );
        if ( function_exists( 'mb_strlen' ) && function_exists( 'mb_substr' ) )
        {
            if ( mb_strlen( $text, 'utf-8' ) > $length )
                $text = mb_substr( $text, 0, $length, 'utf-8' ) . '...';
        }
        elseif ( strlen( $text ) > $length )
        {
            $text = substr( $text, 0, $length ) . '...';
        }
        return $text;
    }

    protected function currentPageObject()
    {
        $uri = eZURI::instance();
        $elements = $uri->elements( false );
        if ( is_array( $elements ) && count( $elements ) > 0 && $elements[0] === 'index.php' )
            array_shift( $elements );
        $pathString = is_array( $elements ) ? implode( '/', $elements ) : $uri->elements( true );
        $nodeID = eZURLAliasML::fetchNodeIDByPath( $pathString );
        if ( $nodeID )
        {
            $node = eZContentObjectTreeNode::fetch( $nodeID );
            if ( $node )
                return $node->attribute( 'object' );
        }
        $rootNodeID = (int)eZINI::instance( 'content.ini' )->variable( 'NodeSettings', 'RootNode' );
        $rootNode = eZContentObjectTreeNode::fetch( $rootNodeID );
        if ( $rootNode )
            return $rootNode->attribute( 'object' );
        return null;
    }

    protected function saveXML( $value )
    {
        if ( $value instanceof eZContentObjectAttribute && $value->attribute( 'data_type_string' ) == 'ezxmltext' )
        {
            $xml = $value->content();
            if ( $xml instanceof eZXMLText )
                return (string)$xml->attribute( 'xml_string' );
        }
        return (string)$value;
    }

    protected function renderLayout( $value, $params, $operatorName )
    {
        return '';
    }
}

?>