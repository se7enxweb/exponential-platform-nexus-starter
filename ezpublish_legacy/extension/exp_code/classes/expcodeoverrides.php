<?php
/**
 * File containing the expCodeOverrides class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The override chain both ways, for a siteaccess:
 * - from a file to its rules: which template it is (the base of a source like /node/view/full.tpl) and which
 *   override rules (override.ini blocks) point at it, with the rest of the chain of that source;
 * - from a node URL to the winning file: the node's keys matched against the rules of /node/view/<view>.tpl in
 *   order, the first rule whose every condition matches wins, else the base template.
 */
class expCodeOverrides
{
    /** @var array|null source => match info (eZTemplateDesignResource::overrideArray()) */
    protected $array;
    /** @var string */
    protected $siteAccess;

    /**
     * @param string|false $siteAccess false for the current one
     * @param array|null $overrideArray for tests
     */
    public function __construct( $siteAccess = false, array $overrideArray = null )
    {
        $this->siteAccess = $siteAccess;
        $this->array = $overrideArray;
    }

    /** @return array */
    protected function overrideArray()
    {
        if ( $this->array === null )
            $this->array = (array)eZTemplateDesignResource::overrideArray( $this->siteAccess ?: false );
        return $this->array;
    }

    /**
     * The siteaccesses one can choose: AvailableSiteAccessList.
     *
     * @return string[]
     */
    public static function siteAccesses()
    {
        return array_values( array_unique( (array)eZINI::instance()->variable( 'SiteAccessSettings', 'AvailableSiteAccessList' ) ) );
    }

    /**
     * The chain of one source template: its base file and its rules in the order they are tried.
     *
     * @param string $source e.g. /node/view/full.tpl
     * @return array|null source, base (file or false), rules[] (name, file, conditions, exists)
     */
    public function chain( $source )
    {
        $array = $this->overrideArray();
        if ( !isset( $array[$source] ) )
            return null;
        $info = $array[$source];
        $base = isset( $info['base_dir'], $info['template'] ) ? self::join( $info['base_dir'], $info['template'] ) : false;
        $rules = array();
        foreach ( isset( $info['custom_match'] ) ? (array)$info['custom_match'] : array() as $match )
        {
            $file = isset( $match['match_file'] ) && $match['match_file'] ? (string)$match['match_file'] : false;
            $rules[] = array( 'name' => isset( $match['override_name'] ) ? (string)$match['override_name'] : '',
                              'file' => $file,
                              'file_raw' => isset( $match['match_file_raw'] ) ? (string)$match['match_file_raw'] : '',
                              'conditions' => isset( $match['conditions'] ) && is_array( $match['conditions'] ) ? $match['conditions'] : array(),
                              'exists' => $file !== false && is_file( $file ) );
        }
        return array( 'source' => $source, 'base' => $base, 'base_exists' => $base !== false && is_file( $base ), 'rules' => $rules );
    }

    /**
     * Where a file stands in the chains: as the base of a source and as the file of rules.
     *
     * @param string $path relative to the installation
     * @return array[] source, role (base|override), rule (name or ""), chain
     */
    public function forFile( $path )
    {
        $found = array();
        foreach ( $this->overrideArray() as $source => $info )
        {
            $chain = null;
            if ( isset( $info['base_dir'], $info['template'] ) && self::same( self::join( $info['base_dir'], $info['template'] ), $path ) )
            {
                $chain = $this->chain( $source );
                $found[] = array( 'source' => $source, 'role' => 'base', 'rule' => '', 'chain' => $chain );
            }
            foreach ( isset( $info['custom_match'] ) ? (array)$info['custom_match'] : array() as $match )
            {
                if ( isset( $match['match_file'] ) && $match['match_file'] && self::same( $match['match_file'], $path ) )
                {
                    $chain = $chain ?: $this->chain( $source );
                    $found[] = array( 'source' => $source, 'role' => 'override',
                                      'rule' => isset( $match['override_name'] ) ? (string)$match['override_name'] : '', 'chain' => $chain );
                }
            }
        }
        return $found;
    }

    /**
     * Every source template with its base file and the number of rules, optionally those containing $filter.
     *
     * @param string $filter
     * @return array[] source, base, rules (count)
     */
    public function sources( $filter = '' )
    {
        $list = array();
        foreach ( $this->overrideArray() as $source => $info )
        {
            if ( $filter !== '' && stripos( $source, $filter ) === false )
                continue;
            $list[] = array( 'source' => (string)$source,
                             'base' => isset( $info['base_dir'], $info['template'] ) ? self::join( $info['base_dir'], $info['template'] ) : false,
                             'rules' => isset( $info['custom_match'] ) ? count( (array)$info['custom_match'] ) : 0 );
        }
        usort( $list, function ( $a, $b ) { return strcmp( $a['source'], $b['source'] ); } );
        return $list;
    }

    /**
     * The file that renders a node in a view mode: the first rule of /node/view/<view>.tpl whose conditions all match
     * the node's keys, else the base template.
     *
     * @param array $keys the node's keys (keysOfNode())
     * @param string $viewMode
     * @return array source, file, rule (name or ""), conditions, keys
     */
    public function winning( array $keys, $viewMode = 'full' )
    {
        $source = '/node/view/' . preg_replace( '/[^a-z0-9_]/i', '', $viewMode ) . '.tpl';
        $chain = $this->chain( $source );
        if ( !$chain )
            return array( 'source' => $source, 'file' => false, 'rule' => '', 'conditions' => array(), 'keys' => $keys );
        foreach ( $chain['rules'] as $rule )
        {
            if ( self::matches( $rule['conditions'], $keys ) )
                return array( 'source' => $source, 'file' => $rule['file'], 'rule' => $rule['name'], 'conditions' => $rule['conditions'], 'keys' => $keys );
        }
        return array( 'source' => $source, 'file' => $chain['base'], 'rule' => '', 'conditions' => array(), 'keys' => $keys );
    }

    /**
     * Whether every condition of a rule matches the keys (a key the node does not have never matches).
     *
     * @param array $conditions key => value
     * @param array $keys
     * @return bool
     */
    public static function matches( array $conditions, array $keys )
    {
        foreach ( $conditions as $key => $value )
        {
            if ( !array_key_exists( $key, $keys ) )
                return false;
            $have = $keys[$key];
            if ( is_array( $have ) )
            {
                if ( !in_array( (string)$value, array_map( 'strval', $have ), true ) )
                    return false;
            }
            else if ( (string)$have !== (string)$value )
                return false;
        }
        return true;
    }

    /**
     * The override keys of a node, as content/view sets them.
     *
     * @param eZContentObjectTreeNode $node
     * @param string $viewMode
     * @return array
     */
    public static function keysOfNode( eZContentObjectTreeNode $node, $viewMode = 'full' )
    {
        $object = $node->object();
        $class = $object->contentClass();
        $parent = $node->fetchParent();
        $section = eZSection::fetch( $object->attribute( 'section_id' ) );
        $keys = array(
            'object' => (int)$object->attribute( 'id' ),
            'node' => (int)$node->attribute( 'node_id' ),
            'parent_node' => (int)$node->attribute( 'parent_node_id' ),
            'class' => (int)$object->attribute( 'contentclass_id' ),
            'class_identifier' => (string)$object->attribute( 'class_identifier' ),
            'class_group' => $class ? array_map( function ( $g ) { return (int)$g->attribute( 'group_id' ); }, (array)$class->fetchGroupList() ) : array(),
            'viewmode' => (string)$viewMode,
            'remote_id' => (string)$object->attribute( 'remote_id' ),
            'node_remote_id' => (string)$node->attribute( 'remote_id' ),
            'section' => (int)$object->attribute( 'section_id' ),
            'section_identifier' => $section ? (string)$section->attribute( 'identifier' ) : '',
            'navigation_part_identifier' => $section ? (string)$section->attribute( 'navigation_part_identifier' ) : '',
            'depth' => (int)$node->attribute( 'depth' ),
            'url_alias' => (string)$node->attribute( 'url_alias' ),
            'state' => method_exists( $object, 'stateIDArray' ) ? array_values( (array)$object->stateIDArray() ) : array(),
            'state_identifier' => method_exists( $object, 'stateIdentifierArray' ) ? array_values( (array)$object->stateIdentifierArray() ) : array(),
        );
        if ( $parent instanceof eZContentObjectTreeNode )
        {
            $parentObject = $parent->object();
            $keys['parent_class'] = (int)$parentObject->attribute( 'contentclass_id' );
            $keys['parent_class_identifier'] = (string)$parentObject->attribute( 'class_identifier' );
            $keys['parent_node_remote_id'] = (string)$parent->attribute( 'remote_id' );
            $keys['parent_object_remote_id'] = (string)$parentObject->attribute( 'remote_id' );
        }
        return $keys;
    }

    /**
     * The node a URL (or a node id, or content/view/full/<id>) shows.
     *
     * @param string $url a full URL, a path, a URL alias or a node id
     * @return eZContentObjectTreeNode|null
     */
    public static function nodeOfUrl( $url )
    {
        $url = trim( (string)$url );
        if ( $url === '' )
            return null;
        if ( ctype_digit( $url ) )
            return eZContentObjectTreeNode::fetch( (int)$url ) ?: null;
        $path = parse_url( $url, PHP_URL_PATH );
        $path = trim( rawurldecode( $path === null || $path === false ? $url : $path ), '/' );
        $candidates = array( $path );
        // a leading siteaccess or index.php
        $parts = explode( '/', $path );
        if ( count( $parts ) > 1 && ( $parts[0] === 'index.php' || in_array( $parts[0], self::siteAccesses(), true ) ) )
            $candidates[] = implode( '/', array_slice( $parts, 1 ) );
        foreach ( $candidates as $candidate )
        {
            if ( preg_match( '#^content/view/[a-z0-9_]+/(\d+)#i', $candidate, $m ) )
                return eZContentObjectTreeNode::fetch( (int)$m[1] ) ?: null;
            if ( $candidate === '' )
            {
                $root = (int)eZINI::instance( 'content.ini' )->variable( 'NodeSettings', 'RootNode' );
                return eZContentObjectTreeNode::fetch( $root ) ?: null;
            }
            $uri = $candidate;
            if ( eZURLAliasML::translate( $uri ) && preg_match( '#content/view/[a-z0-9_]+/(\d+)#i', (string)$uri, $m ) )
                return eZContentObjectTreeNode::fetch( (int)$m[1] ) ?: null;
        }
        return null;
    }

    protected static function join( $dir, $template )
    {
        return rtrim( (string)$dir, '/' ) . '/' . ltrim( (string)$template, '/' );
    }

    protected static function same( $a, $b )
    {
        $clean = function ( $p ) { return preg_replace( '#^(\./)+#', '', preg_replace( '#/+#', '/', (string)$p ) ); };
        return $clean( $a ) === $clean( $b );
    }
}
