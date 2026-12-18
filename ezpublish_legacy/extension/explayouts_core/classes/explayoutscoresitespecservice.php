<?php
/**
 * The site spec service: checks a site spec, shows what applying it would change (plan), applies it, and turns an
 * existing site or subtree back into a spec (export). The console (exp:layouts:spec), the installers and your own code
 * call it; none of them needs an AI provider. An assistant may write the spec file; everything after that is this
 * code, the same for a spec written by hand.
 *
 * It builds on the services of the suite and adds no write path of its own:
 *   content   expLayoutsCoreContentService: put() (create or update a draft, remote id as the key), publish(), read()
 *   layouts   expLayoutsCoreSpecService: putSpec() (the layout's draft), publish(), setRule(), listRules()
 * so every policy, check, history entry and audit event of those services applies here too.
 *
 * What it guarantees:
 *
 * - Draft first. Without the option publish, content is written as drafts, layouts as drafts, rules disabled, and
 *   site settings not at all. With publish, content and layouts are published, rules take the enabled the spec
 *   gives them (default true), settings are written. A step that needs something that is not published yet (a child
 *   of a new draft, a layout that names a new draft) waits for the run with publish and says so ("waits").
 * - Idempotent. Content is found by its remote id, layouts by their identifier, rules by their layout and targets;
 *   whatever already holds what the spec says is left alone. Applying a spec twice changes nothing the second time.
 * - Additive. Content, layouts and rules the spec does not name are never changed or removed.
 * - Checked first. The whole spec is validated (expLayoutsCoreSiteSpecValidator) before anything is written; a spec
 *   with an error changes nothing. A step that fails while writing stops the run; what was written stays (each step
 *   is complete on its own) and the next run continues where it stopped.
 * - Logged. Every change is written to var/log/site-spec.log and recorded as the audit event
 *   data.explayouts_core.site_spec.apply.
 *
 * Every method returns an array with 'ok'; a failure has 'error' (code, message) and, for a spec, 'errors'.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreSiteSpecService
{
    const AUDIT_APPLY = 'data.explayouts_core.site_spec.apply';
    const LOG_FILE = 'site-spec.log';

    protected $user;
    protected $channel;
    protected $trusted;
    protected $siteaccess;
    /** @var expLayoutsCoreContentService */
    protected $content;
    /** @var expLayoutsCoreSiteSpecLayoutService */
    protected $layouts;
    protected $log = array();

    /**
     * @param array $options user (eZUser, default the current user), channel (default cli), trusted (no policy check),
     *                       siteaccess (whose site.ini the settings go to), content and layouts (the services; for tests)
     */
    public function __construct( array $options = array() )
    {
        $this->user = isset( $options['user'] ) ? $options['user'] : null;
        $this->channel = isset( $options['channel'] ) ? (string)$options['channel'] : 'cli';
        $this->trusted = !empty( $options['trusted'] );
        $this->siteaccess = isset( $options['siteaccess'] ) && $options['siteaccess'] !== '' ? (string)$options['siteaccess'] : null;
        $serviceOptions = array( 'user' => $this->user, 'channel' => $this->channel, 'trusted' => $this->trusted );
        $this->layouts = isset( $options['layouts'] ) ? $options['layouts'] : new expLayoutsCoreSiteSpecLayoutService( $serviceOptions );
        if ( isset( $options['content'] ) )
            $this->content = $options['content'];
        elseif ( class_exists( 'expLayoutsCoreContentService' ) )
            $this->content = new expLayoutsCoreContentService( $serviceOptions );
    }

    /**
     * Runs $fn as the service's user: every check of the kernel that asks for the current user (canRead() of a node in
     * the layout checks, the policies of an operation) answers for that user, as the content service does. The
     * session is not touched, and the user before is back afterwards.
     */
    protected function asUser( $fn )
    {
        if ( !$this->user )
            return $fn();
        $had = array_key_exists( 'eZUserGlobalInstance_', $GLOBALS );
        $before = $had ? $GLOBALS['eZUserGlobalInstance_'] : null;
        $GLOBALS['eZUserGlobalInstance_'] = $this->user;
        try
        {
            return $fn();
        }
        finally
        {
            if ( $had )
                $GLOBALS['eZUserGlobalInstance_'] = $before;
            else
                unset( $GLOBALS['eZUserGlobalInstance_'] );
        }
    }

    protected static function fail( $code, $message, array $extra = array() )
    {
        return array( 'ok' => false, 'error' => array( 'code' => $code, 'message' => $message ) ) + $extra;
    }

    /**
     * A [SiteSpecSettings] value of explayouts.ini.
     */
    public static function setting( $name, $default )
    {
        if ( !class_exists( 'eZINI' ) )
            return $default;
        $ini = eZINI::instance( 'explayouts.ini' );
        if ( !$ini->hasVariable( 'SiteSpecSettings', $name ) )
            return $default;
        $value = $ini->variable( 'SiteSpecSettings', $name );
        if ( is_array( $default ) )
            return array_values( array_filter( array_map( 'trim', (array)$value ), 'strlen' ) );
        return is_int( $default ) ? max( 0, (int)$value ) : (string)$value;
    }

    public static function limits()
    {
        $limits = array();
        foreach ( array( 'max_spec_bytes' => 'MaxSpecBytes', 'max_items' => 'MaxItems', 'max_depth' => 'MaxDepth', 'max_field_bytes' => 'MaxFieldBytes',
                         'max_layouts' => 'MaxLayouts', 'max_rules' => 'MaxRules' ) as $key => $name )
            $limits[$key] = max( 1, self::setting( $name, expLayoutsCoreSiteSpecValidator::$defaultLimits[$key] ) );
        return $limits;
    }

    // ------------------------------------------------------------------ catalog, validation

    /**
     * The catalog the validator needs: the content classes the spec names (and only those), the layout catalog.
     */
    public function catalog( array $classIdentifiers )
    {
        $classes = array();
        if ( $this->content && $classIdentifiers )
        {
            $answer = $this->content->classCatalog( array_values( array_unique( $classIdentifiers ) ) );
            foreach ( !empty( $answer['ok'] ) && isset( $answer['classes'] ) ? $answer['classes'] : array() as $identifier => $class )
                $classes[$identifier] = self::catalogClass( $class );
        }
        return array(
            'classes' => $classes,
            'denied_classes' => self::setting( 'DeniedClasses', array( 'user', 'user_group' ) ),
            'layouts' => $this->layouts->catalog(),
            'limits' => self::limits(),
        );
    }

    /**
     * A class of the content service's catalog in the shape of the validator.
     */
    protected static function catalogClass( array $class )
    {
        $fields = array();
        foreach ( isset( $class['fields'] ) ? $class['fields'] : array() as $identifier => $field )
        {
            $options = array();
            foreach ( isset( $field['options'] ) ? (array)$field['options'] : array() as $key => $option )
                $options[] = is_array( $option ) ? (string)( isset( $option['name'] ) ? $option['name'] : '' ) : (string)$option;
            $fields[$identifier] = array(
                'datatype' => (string)$field['datatype'],
                'required' => !empty( $field['required'] ),
                'max_length' => isset( $field['max_length'] ) ? (int)$field['max_length'] : 0,
                'min' => isset( $field['min'] ) ? $field['min'] : null,
                'max' => isset( $field['max'] ) ? $field['max'] : null,
                'options' => $options,
                'multiple' => !empty( $field['multiple'] ),
            );
        }
        return array(
            'identifier' => (string)$class['identifier'],
            'name' => isset( $class['name'] ) ? (string)$class['name'] : (string)$class['identifier'],
            'is_container' => !empty( $class['container'] ) || !empty( $class['is_container'] ),
            'fields' => $fields,
        );
    }

    protected static function classIdentifiers( $spec )
    {
        $out = array();
        $walk = function ( $items ) use ( &$walk, &$out ) {
            if ( !is_array( $items ) )
                return;
            foreach ( $items as $item )
            {
                if ( !is_array( $item ) )
                    continue;
                if ( isset( $item['class'] ) && is_string( $item['class'] ) && preg_match( '/^[A-Za-z0-9_]{1,100}$/', $item['class'] ) )
                    $out[] = $item['class'];
                if ( isset( $item['children'] ) )
                    $walk( $item['children'] );
            }
        };
        if ( isset( $spec['content']['items'] ) )
            $walk( $spec['content']['items'] );
        return $out;
    }

    /**
     * Checks a site spec against this installation. Changes nothing.
     */
    public function validate( $spec )
    {
        return $this->asUser( function () use ( $spec ) { return $this->validateAsUser( $spec ); } );
    }

    protected function validateAsUser( $spec )
    {
        if ( !$this->content )
            return self::fail( 'not_installed', 'The content service of explayouts_core (expLayoutsCoreContentService) is missing; update explayouts_core.' );
        $limits = self::limits();
        $decoded = expLayoutsCoreSiteSpecFormat::decode( $spec, $error, $limits['max_spec_bytes'] );
        if ( $decoded === null )
            return self::fail( 'invalid_spec', $error, array( 'errors' => array( array( 'code' => 'invalid_json', 'path' => '', 'message' => $error ) ) ) );
        $catalog = $this->catalog( self::classIdentifiers( $decoded ) );
        $layouts = $this->layouts;
        $content = $this->content;
        $context = array(
            'existing_item' => function ( $remoteId ) use ( $content ) {
                $answer = $content->read( array( 'remote_id' => $remoteId ) );
                if ( empty( $answer['ok'] ) )
                    return null;
                return array( 'node_id' => !empty( $answer['node_id'] ) && !empty( $answer['published'] ) ? (int)$answer['node_id'] : null,
                              'object_id' => (int)$answer['object_id'] );
            },
            'node_exists' => function ( $id ) { return $this->nodeReadable( $id ); },
            'object_exists' => function ( $id ) { return $this->objectReadable( $id ); },
            'layout_exists' => function ( $identifier ) use ( $layouts ) { $answer = $layouts->getLayout( $identifier ); return !empty( $answer['ok'] ); },
            'layout_validate' => function ( $layoutSpec, $nodeExists, $objectExists, $shared ) use ( $layouts ) {
                $layouts->overlay( $nodeExists, $objectExists, $shared );
                $identifier = $layoutSpec['layout']['identifier'];
                $existing = $layouts->getLayout( $identifier );
                $result = $layouts->validate( $layoutSpec, !empty( $existing['ok'] ) ? $identifier : null );
                $layouts->overlay( null, null, array() );
                return $result;
            },
        );
        $result = expLayoutsCoreSiteSpecValidator::validate( $decoded, $catalog, $context );
        if ( !$result['ok'] )
            return self::fail( 'invalid_spec', 'The site spec has ' . count( $result['errors'] ) . ' error(s); nothing was changed.', $result );
        return $result;
    }

    protected function nodeReadable( $id )
    {
        $node = eZContentObjectTreeNode::fetch( (int)$id );
        return $node instanceof eZContentObjectTreeNode && ( $this->trusted || $node->canRead() );
    }

    protected function objectReadable( $id )
    {
        $object = eZContentObject::fetch( (int)$id );
        return $object instanceof eZContentObject && ( $this->trusted || $object->canRead() );
    }

    // ------------------------------------------------------------------ plan and apply

    /**
     * What applying the spec would do, step by step. Changes nothing.
     *
     * @param array $options publish (plan the run with publish)
     */
    public function plan( $spec, array $options = array() )
    {
        return $this->run( $spec, array( 'dry_run' => true ) + $options );
    }

    /**
     * Applies the spec: content, then layouts, then rules, then settings.
     *
     * @param array $options publish, dry_run (as plan())
     */
    public function apply( $spec, array $options = array() )
    {
        return $this->run( $spec, $options );
    }

    protected function run( $spec, array $options )
    {
        return $this->asUser( function () use ( $spec, $options ) { return $this->runAsUser( $spec, $options ); } );
    }

    protected function runAsUser( $spec, array $options )
    {
        $dryRun = !empty( $options['dry_run'] );
        $publish = !empty( $options['publish'] );
        $validation = $this->validate( $spec );
        if ( empty( $validation['ok'] ) )
            return $validation;
        $site = $validation['site'];
        $this->log = array();
        $state = (object)array(
            'dry_run' => $dryRun,
            'publish' => $publish,
            'items' => array(),
            'actions' => array(),
            'warnings' => $validation['warnings'],
            'stopped' => false,
            'failed' => false,
            'published_layouts' => array(),
        );

        $this->applyContent( $site, $state );
        if ( !$state->stopped )
            $this->applyLayouts( $site, $state );
        if ( !$state->stopped )
            $this->applyRules( $site, $state );
        if ( !$state->stopped )
            $this->applySettings( $site, $state );

        $counts = array();
        foreach ( $state->actions as $action )
            $counts[$action['action']] = isset( $counts[$action['action']] ) ? $counts[$action['action']] + 1 : 1;
        ksort( $counts );
        $result = array(
            'ok' => !$state->failed,
            'dry_run' => $dryRun,
            'publish' => $publish,
            'site' => $site['site'],
            'actions' => $state->actions,
            'counts' => $counts,
            'warnings' => $state->warnings,
        );
        if ( $state->failed )
            $result['error'] = array( 'code' => 'apply_failed', 'message' => $dryRun ? 'Some steps would fail; see the actions.'
                : 'A step failed; the steps before it were written, the ones after it were not. Fix the cause and apply the spec again: it continues where it stopped.' );
        if ( !$dryRun )
            $this->finish( $result );
        return $result;
    }

    protected function action( $state, $kind, $id, $action, array $extra = array() )
    {
        $entry = array( 'kind' => $kind, 'id' => (string)$id, 'action' => $action ) + $extra;
        $state->actions[] = $entry;
        if ( $action === 'failed' )
        {
            $state->failed = true;
            if ( !$state->dry_run )
                $state->stopped = true;
        }
        if ( !$state->dry_run && !in_array( $action, array( 'unchanged' ), true ) )
            $this->log[] = $kind . ' ' . $id . ': ' . $action . ( isset( $extra['detail'] ) ? ' (' . $extra['detail'] . ')' : '' );
        return $entry;
    }

    protected static function errorText( array $answer )
    {
        $text = isset( $answer['error']['message'] ) ? $answer['error']['message'] : 'failed';
        if ( !empty( $answer['errors'] ) )
        {
            $parts = array();
            foreach ( array_slice( $answer['errors'], 0, 5 ) as $error )
                $parts[] = $error['code'] . ( isset( $error['path'] ) && $error['path'] !== '' ? ' at ' . $error['path'] : '' ) . ': ' . $error['message'];
            $text .= ' ' . implode( '; ', $parts );
        }
        return $text;
    }

    /**
     * The node id of content.parent.
     */
    protected function rootNode( $parent )
    {
        if ( is_int( $parent ) )
            return $parent;
        $answer = $this->content->read( array( 'remote_id' => $parent['remote_id'] ) );
        if ( empty( $answer['ok'] ) || empty( $answer['node_id'] ) )
            return null;
        return (int)$answer['node_id'];
    }

    protected function applyContent( array $site, $state )
    {
        if ( !$site['items'] )
            return;
        $root = $this->rootNode( $site['parent'] );
        if ( $root === null )
        {
            $this->action( $state, 'content', 'parent', 'failed', array( 'detail' => 'The parent of the content (remote id ' . $site['parent']['remote_id'] . ') is not on this site or not published.' ) );
            return;
        }
        foreach ( $site['items'] as $item )
        {
            $id = $item['id'];
            $parent = $item['parent'] === null ? array( 'node_id' => $root, 'planned' => false )
                    : ( isset( $state->items[$item['parent']] ) ? $state->items[$item['parent']] : null );
            if ( !$parent || empty( $parent['node_id'] ) )
            {
                // the parent is new: in a plan it is made first; in a draft run it has no node until it is published
                if ( $state->dry_run && $parent && !empty( $parent['planned'] ) )
                {
                    $state->items[$id] = array( 'node_id' => null, 'object_id' => null, 'planned' => true );
                    $this->action( $state, 'content', $id, 'create', array( 'class' => $item['class'], 'remote_id' => $item['remote_id'], 'detail' => 'below the new item "' . $item['parent'] . '"' . ( $state->publish ? ', published' : ', as a draft' ) ) );
                }
                else
                {
                    $state->items[$id] = array( 'node_id' => null, 'object_id' => null, 'planned' => false );
                    $this->action( $state, 'content', $id, 'waits', array( 'class' => $item['class'], 'remote_id' => $item['remote_id'],
                        'detail' => 'its parent "' . $item['parent'] . '" is not published yet; apply with --publish' ) );
                }
                continue;
            }
            // a draft that this run publishes is a step of its own ("publish"), though no field changes
            $hadDraft = false;
            if ( $state->publish && !$state->dry_run )
            {
                $before = $this->content->read( array( 'remote_id' => $item['remote_id'] ), array( 'version' => 'draft' ) );
                $hadDraft = !empty( $before['ok'] );
            }
            $answer = $this->content->put( array(
                'parent_node_id' => (int)$parent['node_id'],
                'class' => $item['class'],
                'remote_id' => $item['remote_id'],
                'fields' => $item['fields'],
            ), array( 'dry_run' => $state->dry_run, 'publish' => $state->publish ) );
            if ( empty( $answer['ok'] ) )
            {
                $state->items[$id] = array( 'node_id' => null, 'object_id' => null, 'planned' => false );
                $this->action( $state, 'content', $id, 'failed', array( 'class' => $item['class'], 'remote_id' => $item['remote_id'], 'detail' => self::errorText( $answer ) ) );
                if ( $state->stopped )
                    return;
                continue;
            }
            $created = $answer['action'] === 'created';
            $state->items[$id] = array(
                'node_id' => isset( $answer['node_id'] ) && $answer['node_id'] ? (int)$answer['node_id'] : null,
                'object_id' => isset( $answer['object_id'] ) && $answer['object_id'] ? (int)$answer['object_id'] : null,
                'planned' => $state->dry_run && $created,
                'status' => isset( $answer['status'] ) ? $answer['status'] : null,
            );
            $action = $answer['action'] === 'created' ? 'create' : ( $answer['action'] === 'updated' ? 'update' : 'unchanged' );
            $extra = array( 'class' => $item['class'], 'remote_id' => $item['remote_id'] );
            if ( $state->items[$id]['node_id'] )
                $extra['node_id'] = $state->items[$id]['node_id'];
            if ( !empty( $answer['diff'] ) )
                $extra['diff'] = $answer['diff'];
            if ( isset( $answer['status'] ) )
                $extra['status'] = $answer['status'];
            if ( $action === 'unchanged' && $hadDraft && !empty( $answer['published'] ) )
                $action = 'publish';
            $this->action( $state, 'content', $id, $action, $extra );
            foreach ( isset( $answer['warnings'] ) ? (array)$answer['warnings'] : array() as $warning )
                $state->warnings[] = array( 'code' => $warning['code'], 'path' => $item['path'] . ( isset( $warning['path'] ) ? $warning['path'] : '' ), 'message' => $warning['message'] );
        }
    }

    /**
     * The id an item stands for in a layout or a rule: the real one, a placeholder for an item a plan creates, false
     * for an item that has no node or object yet, null for an item the spec does not hold.
     */
    protected function resolver( $state )
    {
        return function ( $kind, $item ) use ( $state ) {
            if ( !isset( $state->items[$item] ) )
                return null;
            $entry = $state->items[$item];
            $id = $kind === 'object' ? $entry['object_id'] : $entry['node_id'];
            if ( $id )
                return (int)$id;
            if ( $state->dry_run && !empty( $entry['planned'] ) )
                return ( $kind === 'object' ? expLayoutsCoreSiteSpecValidator::PLACEHOLDER_OBJECT : expLayoutsCoreSiteSpecValidator::PLACEHOLDER_NODE ) + crc32( $item ) % 100000000;
            return false;
        };
    }

    protected function applyLayouts( array $site, $state )
    {
        if ( !$site['layouts'] )
            return;
        // shared layouts first: the others may link their zones
        $layouts = $site['layouts'];
        usort( $layouts, function ( $a, $b ) { return (int)$b['shared'] - (int)$a['shared']; } );
        $catalog = $this->layouts->catalog();
        $inSpec = array();
        foreach ( $layouts as $layout )
            $inSpec[$layout['identifier']] = $layout;
        $planned = array();
        foreach ( $layouts as $layout )
        {
            $identifier = $layout['identifier'];
            $errors = array();
            $used = array();
            $resolved = expLayoutsCoreSiteSpecFormat::resolveLayout( $layout['spec'], $catalog, $this->resolver( $state ), '', $errors, $used );
            if ( $errors )
            {
                $this->action( $state, 'layout', $identifier, 'waits', array( 'detail' => 'it names content that is not published yet (' . implode( ', ', array_keys( $used ) ) . '); apply with --publish' ) );
                continue;
            }
            // a link to a shared layout of the spec that is not published (yet)
            $waits = array();
            foreach ( $layout['links'] as $link )
                if ( isset( $inSpec[$link] ) && !isset( $state->published_layouts[$link] ) && !$this->isPublished( $link ) && !( $state->dry_run && isset( $planned[$link] ) ) )
                    $waits[] = $link;
            if ( $waits )
            {
                $this->action( $state, 'layout', $identifier, 'waits', array( 'detail' => 'it links the shared layout(s) ' . implode( ', ', $waits ) . ', which are not published yet; apply with --publish' ) );
                continue;
            }

            $extraShared = array();
            foreach ( $planned as $plannedIdentifier => $plannedLayout )
                if ( !empty( $plannedLayout['shared'] ) )
                    $extraShared[$plannedIdentifier] = $plannedLayout['catalog'];
            $placeholders = function ( $id ) { return (int)$id >= expLayoutsCoreSiteSpecValidator::PLACEHOLDER_NODE && (int)$id < expLayoutsCoreSiteSpecValidator::PLACEHOLDER_OBJECT + 100000000 ? true : null; };
            $this->layouts->overlay( $state->dry_run ? $placeholders : null, $state->dry_run ? $placeholders : null, $state->dry_run ? $extraShared : array() );
            $answer = $this->layouts->putSpec( $resolved, array( 'dry_run' => true ) );
            $this->layouts->overlay( null, null, array() );
            // a layout that already says what the spec says (the diff has no change) is not written again: a layout
            // never written through the service is stored a little differently, and would be rewritten for nothing
            $same = !empty( $answer['ok'] ) && empty( $answer['create'] ) && isset( $answer['diff'] ) && !self::diffChanges( $answer['diff'] );
            $creates = !empty( $answer['ok'] ) && !empty( $answer['create'] );
            if ( !$state->dry_run && !empty( $answer['ok'] ) && !$same )
                $answer = $this->layouts->putSpec( $resolved, array() );
            elseif ( !$state->dry_run && $same )
                $answer = array( 'ok' => true, 'unchanged' => true, 'layout' => $identifier, 'fingerprint' => isset( $answer['fingerprint'] ) ? $answer['fingerprint'] : null );
            if ( empty( $answer['ok'] ) )
            {
                $this->action( $state, 'layout', $identifier, 'failed', array( 'detail' => self::errorText( $answer ) ) );
                if ( $state->stopped )
                    return;
                continue;
            }
            $extra = array();
            if ( !empty( $answer['diff'] ) )
                $extra['diff'] = $answer['diff'];
            if ( !empty( $answer['dry_run'] ) )
            {
                $changes = !empty( $answer['create'] ) || self::diffChanges( isset( $answer['diff'] ) ? $answer['diff'] : null );
                $action = !empty( $answer['create'] ) ? 'create' : ( $changes ? 'update' : 'unchanged' );
                $planned[$identifier] = array( 'shared' => $layout['shared'], 'catalog' => self::sharedCatalogEntry( $resolved, $catalog ) );
                if ( $state->publish && ( $changes || $this->hasDraft( $identifier ) ) )
                    $extra['detail'] = 'then published';
                $this->action( $state, 'layout', $identifier, $action, $extra );
                continue;
            }
            $action = !empty( $answer['unchanged'] ) ? 'unchanged' : ( $creates ? 'create' : 'update' );
            if ( isset( $answer['history_id'] ) )
                $extra['history_id'] = $answer['history_id'];
            if ( $state->publish && $this->hasDraft( $identifier ) )
            {
                $published = $this->layouts->publish( $identifier, isset( $answer['fingerprint'] ) ? array( 'base_fingerprint' => $answer['fingerprint'] ) : array() );
                if ( empty( $published['ok'] ) )
                {
                    $this->action( $state, 'layout', $identifier, 'failed', $extra + array( 'detail' => 'written as a draft, but not published: ' . self::errorText( $published ) ) );
                    if ( $state->stopped )
                        return;
                    continue;
                }
                $state->published_layouts[$identifier] = true;
                $extra['detail'] = 'published';
                if ( $action === 'unchanged' )
                    $action = 'publish';
            }
            else
                $extra['detail'] = $action === 'unchanged' ? null : 'draft; publish it in the layout editor or apply with --publish';
            $this->action( $state, 'layout', $identifier, $action, array_filter( $extra, function ( $v ) { return $v !== null; } ) );
        }
    }

    protected static function diffChanges( $diff )
    {
        if ( !is_array( $diff ) )
            return true;
        if ( isset( $diff['changed'] ) )
            return (bool)$diff['changed'];
        if ( isset( $diff['summary'] ) && is_array( $diff['summary'] ) )
        {
            foreach ( $diff['summary'] as $value )
                if ( ( is_int( $value ) && $value > 0 ) || ( is_array( $value ) && $value ) || $value === true )
                    return true;
            return false;
        }
        return true;
    }

    protected static function sharedCatalogEntry( array $spec, array $catalog )
    {
        $type = isset( $catalog['layout_types'][$spec['layout']['type']] ) ? $catalog['layout_types'][$spec['layout']['type']] : array( 'group' => 'site', 'zones' => array() );
        return array( 'id' => 0, 'identifier' => $spec['layout']['identifier'], 'name' => isset( $spec['layout']['name'] ) ? (string)$spec['layout']['name'] : $spec['layout']['identifier'],
                      'group' => $type['group'], 'zones' => $type['zones'] );
    }

    protected function isPublished( $identifier )
    {
        $answer = $this->layouts->getLayout( $identifier, 'published' );
        return !empty( $answer['ok'] );
    }

    protected function hasDraft( $identifier )
    {
        $answer = $this->layouts->getLayout( $identifier, 'draft' );
        return !empty( $answer['ok'] );
    }

    protected static function conditionKey( array $conditions )
    {
        $list = array();
        foreach ( $conditions as $condition )
            $list[] = $condition['type'] . '=' . $condition['value'];
        sort( $list );
        return implode( '|', $list );
    }

    protected function applyRules( array $site, $state )
    {
        $resolve = $this->resolver( $state );
        $existingByLayout = array();
        foreach ( $site['rules'] as $index => $rule )
        {
            $label = $rule['layout'] . '#' . $index;
            $targets = array();
            $waiting = array();
            foreach ( $rule['targets'] as $target )
            {
                $item = expLayoutsCoreSiteSpecFormat::reference( $target['value'] );
                if ( $item === null )
                {
                    $targets[] = $target;
                    continue;
                }
                $id = call_user_func( $resolve, 'node', $item );
                if ( !$id )
                    $waiting[] = $item;
                $targets[] = array( 'type' => $target['type'], 'value' => $id ? (string)$id : $target['value'] );
            }
            if ( $waiting && !( $state->dry_run && $this->allPlanned( $state, $waiting ) ) )
            {
                $this->action( $state, 'rule', $label, 'waits', array( 'detail' => 'it targets content that is not published yet (' . implode( ', ', $waiting ) . '); apply with --publish' ) );
                continue;
            }
            $desired = $rule;
            $desired['targets'] = $targets;
            $enabled = $rule['enabled'] && $state->publish;

            if ( !array_key_exists( $rule['layout'], $existingByLayout ) )
            {
                $answer = $this->layouts->listRules( $rule['layout'] );
                $existingByLayout[$rule['layout']] = !empty( $answer['ok'] ) ? $answer['rules'] : null;
            }
            $existing = null;
            foreach ( (array)$existingByLayout[$rule['layout']] as $candidate )
                if ( expLayoutsCoreSiteSpecValidator::ruleKey( array( 'layout' => $rule['layout'] ) + $candidate ) === expLayoutsCoreSiteSpecValidator::ruleKey( $desired ) )
                {
                    $existing = $candidate;
                    break;
                }

            if ( $existingByLayout[$rule['layout']] === null && !$state->dry_run )
            {
                // the layout itself waits (or failed): so does its rule
                $this->action( $state, 'rule', $label, 'waits', array( 'detail' => 'the layout "' . $rule['layout'] . '" is not on the site yet' ) );
                continue;
            }

            $payload = array( 'targets' => $targets, 'conditions' => $rule['conditions'], 'enabled' => $enabled );
            if ( $rule['priority'] !== null )
                $payload['priority'] = $rule['priority'];
            // a run without --publish never switches a rule that exists on or off: that is a change of the live site
            if ( $existing && !$state->publish )
                $enabled = (bool)$existing['enabled'];
            $payload['enabled'] = $enabled;
            if ( $existing )
            {
                $same = (bool)$existing['enabled'] === $enabled
                     && self::conditionKey( $existing['conditions'] ) === self::conditionKey( $rule['conditions'] )
                     && ( $rule['priority'] === null || (int)$existing['priority'] === (int)$rule['priority'] );
                if ( $same )
                {
                    $this->action( $state, 'rule', $label, 'unchanged', array( 'rule_id' => (int)$existing['id'] ) );
                    continue;
                }
                if ( $existing['enabled'] && !$state->publish )
                {
                    $this->action( $state, 'rule', $label, 'waits', array( 'rule_id' => (int)$existing['id'], 'detail' => 'the rule is enabled (live); it is changed only with --publish' ) );
                    continue;
                }
                $payload = array( 'id' => (int)$existing['id'] ) + $payload;
                unset( $payload['targets'] );
            }
            if ( $state->dry_run && $existingByLayout[$rule['layout']] === null )
            {
                $this->action( $state, 'rule', $label, 'create', array( 'detail' => ( $enabled ? 'enabled' : 'disabled' ) . ', with the new layout' ) );
                continue;
            }
            if ( $state->dry_run && $waiting )
            {
                $this->action( $state, 'rule', $label, $existing ? 'update' : 'create', array( 'detail' => ( $enabled ? 'enabled' : 'disabled' ) . ', for new content' ) );
                continue;
            }
            $answer = $this->layouts->setRule( $rule['layout'], $payload, array( 'dry_run' => $state->dry_run, 'allow_live' => $state->publish ) );
            if ( empty( $answer['ok'] ) )
            {
                $this->action( $state, 'rule', $label, 'failed', array( 'detail' => self::errorText( $answer ) ) );
                if ( $state->stopped )
                    return;
                continue;
            }
            $extra = array( 'detail' => $enabled ? 'enabled' : 'disabled' );
            if ( isset( $answer['rule']['id'] ) )
                $extra['rule_id'] = (int)$answer['rule']['id'];
            $this->action( $state, 'rule', $label, $existing ? 'update' : 'create', $extra );
            if ( !$state->dry_run && isset( $answer['rule'] ) )
                $existingByLayout[$rule['layout']][] = $answer['rule'];
        }
    }

    protected function allPlanned( $state, array $items )
    {
        foreach ( $items as $item )
            if ( empty( $state->items[$item]['planned'] ) )
                return false;
        return true;
    }

    // ------------------------------------------------------------------ settings

    /**
     * Whether a siteaccess name is one this installation has.
     */
    protected function siteaccessDirectory()
    {
        if ( $this->siteaccess === null || !preg_match( '/^[A-Za-z0-9_\-]{1,64}$/', $this->siteaccess ) )
            return null;
        $directory = 'settings/siteaccess/' . $this->siteaccess;
        return is_dir( $directory ) ? $directory : null;
    }

    /**
     * The current value of a setting of the siteaccess.
     */
    protected function currentSetting( $key )
    {
        $ini = eZINI::getSiteAccessIni( $this->siteaccess, 'site.ini' );
        if ( !$ini )
            return null;
        if ( $key === 'site_name' )
            return $ini->hasVariable( 'SiteSettings', 'SiteName' ) ? (string)$ini->variable( 'SiteSettings', 'SiteName' ) : null;
        $meta = $ini->hasVariable( 'SiteSettings', 'MetaDataArray' ) ? (array)$ini->variable( 'SiteSettings', 'MetaDataArray' ) : array();
        $name = substr( $key, 5 );
        return isset( $meta[$name] ) ? (string)$meta[$name] : null;
    }

    /**
     * Writes settings to settings/siteaccess/<siteaccess>/site.ini.append.php.
     */
    protected function writeSettings( $directory, array $values )
    {
        $ini = eZINI::instance( 'site.ini.append.php', $directory, null, null, null, true );
        foreach ( $values as $key => $value )
        {
            if ( $key === 'site_name' )
                $ini->setVariable( 'SiteSettings', 'SiteName', $value );
            else
            {
                $meta = $ini->hasVariable( 'SiteSettings', 'MetaDataArray' ) ? (array)$ini->variable( 'SiteSettings', 'MetaDataArray' ) : array();
                $meta[substr( $key, 5 )] = $value;
                $ini->setVariable( 'SiteSettings', 'MetaDataArray', $meta );
            }
        }
        if ( !$ini->save( false, false, false, false, true, true ) )
            return false;
        if ( class_exists( 'eZCache' ) )
            eZCache::clearByTag( 'ini' );
        return true;
    }

    protected function applySettings( array $site, $state )
    {
        if ( !$site['settings'] )
            return;
        $directory = $this->siteaccessDirectory();
        if ( $directory === null )
        {
            $this->action( $state, 'settings', $this->siteaccess === null ? 'site.ini' : $this->siteaccess, 'waits',
                array( 'detail' => $this->siteaccess === null ? 'settings need --siteaccess=<siteaccess>' : 'there is no siteaccess "' . $this->siteaccess . '"' ) );
            return;
        }
        $changes = array();
        foreach ( $site['settings'] as $key => $value )
            if ( $this->currentSetting( $key ) !== $value )
                $changes[$key] = $value;
        if ( !$changes )
        {
            $this->action( $state, 'settings', $this->siteaccess, 'unchanged' );
            return;
        }
        $detail = implode( ', ', array_keys( $changes ) );
        if ( !$state->publish )
        {
            $this->action( $state, 'settings', $this->siteaccess, 'waits', array( 'detail' => $detail . ' change the live site; they are written with --publish' ) );
            return;
        }
        if ( $state->dry_run )
        {
            $this->action( $state, 'settings', $this->siteaccess, 'update', array( 'detail' => $detail ) );
            return;
        }
        if ( !$this->writeSettings( $directory, $changes ) )
        {
            $this->action( $state, 'settings', $this->siteaccess, 'failed', array( 'detail' => 'site.ini.append.php of ' . $this->siteaccess . ' could not be written' ) );
            return;
        }
        $this->action( $state, 'settings', $this->siteaccess, 'update', array( 'detail' => $detail ) );
    }

    // ------------------------------------------------------------------ log, audit

    protected function userLabel()
    {
        $user = $this->user ? $this->user : ( class_exists( 'eZUser' ) ? eZUser::currentUser() : null );
        return $user ? (string)$user->attribute( 'login' ) . ' (' . (int)$user->attribute( 'contentobject_id' ) . ')' : 'unknown';
    }

    protected function finish( array $result )
    {
        $prefix = '[' . $this->channel . '] [' . $this->userLabel() . '] [' . $result['site']['identifier'] . '] ';
        if ( class_exists( 'eZLog' ) )
        {
            eZLog::write( $prefix . ( $result['publish'] ? 'apply --publish' : 'apply' ) . ': ' . json_encode( $result['counts'] ), self::LOG_FILE );
            foreach ( $this->log as $line )
                eZLog::write( $prefix . $line, self::LOG_FILE );
        }
        if ( class_exists( 'expAudit' ) )
        {
            try
            {
                expAudit::event( self::AUDIT_APPLY, array(
                    'object' => array( 'type' => 'site_spec', 'name' => $result['site']['identifier'] ),
                    'after' => array( 'channel' => $this->channel, 'publish' => $result['publish'], 'counts' => $result['counts'] ),
                    'result' => $result['ok'] ? 'success' : 'failed',
                ) );
            }
            catch ( Exception $e )
            {
                eZDebug::writeError( 'Audit event ' . self::AUDIT_APPLY . ' not written: ' . $e->getMessage(), __METHOD__ );
            }
        }
    }

    // ------------------------------------------------------------------ export

    /**
     * A site spec of what this installation holds.
     *
     * @param string|int $what "site" (everything below the top of the content tree, every layout of the groups specs
     *                         may change and every rule), or a node id (that node, its subtree, the layouts with a rule
     *                         on a node of it and the shared layouts they link)
     * @param array $options site (the site.identifier of the spec, default "site"), max_items
     * @return array ok, spec, warnings
     */
    public function export( $what, array $options = array() )
    {
        return $this->asUser( function () use ( $what, $options ) { return $this->exportAsUser( $what, $options ); } );
    }

    protected function exportAsUser( $what, array $options )
    {
        if ( !$this->content )
            return self::fail( 'not_installed', 'The content service of explayouts_core (expLayoutsCoreContentService) is missing; update explayouts_core.' );
        $siteIdentifier = isset( $options['site'] ) ? (string)$options['site'] : 'site';
        if ( !preg_match( expLayoutsCoreSiteSpecFormat::SITE_PATTERN, $siteIdentifier ) )
            return self::fail( 'invalid_request', 'The site identifier is 1-40 lower-case letters, digits, "_" or "-".' );
        $limits = self::limits();
        $maxItems = isset( $options['max_items'] ) ? max( 1, min( (int)$options['max_items'], $limits['max_items'] ) ) : $limits['max_items'];
        $whole = $what === 'site';
        if ( !$whole && !( is_int( $what ) || ( is_string( $what ) && ctype_digit( $what ) ) ) )
            return self::fail( 'invalid_request', 'Export "site" or a node id.' );
        $rootNode = $whole ? 2 : (int)$what;
        $nodes = $this->subtree( $rootNode, !$whole, $maxItems + 1 );
        if ( $nodes === null )
            return self::fail( 'not_found', 'There is no node ' . $rootNode . ' you may read.' );
        $warnings = array();
        if ( count( $nodes ) > $maxItems )
        {
            $nodes = array_slice( $nodes, 0, $maxItems );
            $warnings[] = array( 'code' => 'export_truncated', 'path' => '/content', 'message' => 'Only the first ' . $maxItems . ' items are exported.' );
        }

        $denied = self::setting( 'DeniedClasses', array( 'user', 'user_group' ) );
        $itemsByNode = array();
        $nodeToItem = array();
        $objectToItem = array();
        $usedIds = array();
        $topParent = null;
        foreach ( $nodes as $node )
        {
            if ( in_array( $node['class'], $denied, true ) )
            {
                $warnings[] = array( 'code' => 'class_left_out', 'path' => '', 'message' => 'Node ' . $node['node_id'] . ' (' . $node['class'] . ') and what is below it are left out: that class is not made through site specs.' );
                continue;
            }
            if ( !$whole && $node['node_id'] === $rootNode )
                $topParent = $node['parent_node_id'];
            elseif ( !isset( $itemsByNode[$node['parent_node_id']] ) && !( $whole && $node['parent_node_id'] === $rootNode ) )
                continue;   // below a node that was left out
            $read = $this->content->read( (int)$node['node_id'] );
            if ( empty( $read['ok'] ) )
            {
                $warnings[] = array( 'code' => 'item_left_out', 'path' => '', 'message' => 'Node ' . $node['node_id'] . ' could not be read: ' . self::errorText( $read ) );
                continue;
            }
            $id = self::itemId( $read['remote_id'], $siteIdentifier, $node['name'], (int)$node['node_id'], $usedIds );
            $item = array( 'id' => $id, 'class' => $read['class'] );
            if ( $read['remote_id'] !== expLayoutsCoreSiteSpecFormat::defaultRemoteId( $siteIdentifier, $id ) )
                $item['remote_id'] = $read['remote_id'];
            $item['fields'] = self::exportFields( $read['fields'] );
            foreach ( isset( $read['skipped'] ) ? (array)$read['skipped'] : array() as $skipped )
                $warnings[] = array( 'code' => 'field_left_out', 'path' => '', 'message' => 'The field "' . ( is_array( $skipped ) ? implode( ' ', $skipped ) : $skipped ) . '" of node ' . $node['node_id'] . ' is of a type site specs do not set; it is left out.' );
            $itemsByNode[(int)$node['node_id']] = array( 'item' => $item, 'parent' => (int)$node['parent_node_id'] );
            $nodeToItem[(int)$node['node_id']] = $id;
            $objectToItem[(int)$read['object_id']] = $id;
        }
        // the tree, in the order of the nodes
        $children = array();
        foreach ( $itemsByNode as $nodeId => $entry )
            $children[$entry['parent']][] = $nodeId;
        $build = function ( $parent ) use ( &$build, &$children, &$itemsByNode ) {
            $list = array();
            foreach ( isset( $children[$parent] ) ? $children[$parent] : array() as $nodeId )
            {
                $item = $itemsByNode[$nodeId]['item'];
                $below = $build( $nodeId );
                if ( $below )
                    $item['children'] = $below;
                $list[] = $item;
            }
            return $list;
        };
        $parent = $whole ? $rootNode : (int)$topParent;
        $items = $build( $parent );

        list( $layouts, $rules ) = $this->exportLayouts( $whole, $nodeToItem, $objectToItem, $warnings );

        $spec = array(
            'format' => expLayoutsCoreSiteSpecFormat::FORMAT,
            'version' => expLayoutsCoreSiteSpecFormat::VERSION,
            'site' => array( 'identifier' => $siteIdentifier, 'name' => isset( $options['name'] ) ? (string)$options['name'] : $siteIdentifier ),
            'content' => array( 'parent' => $parent, 'items' => $items ),
            'layouts' => $layouts,
            'rules' => $rules,
        );
        $settings = $this->exportSettings();
        if ( $settings )
            $spec['settings'] = $settings;
        return array( 'ok' => true, 'spec' => $spec, 'warnings' => $warnings,
                      'counts' => array( 'items' => count( $itemsByNode ), 'layouts' => count( $layouts ), 'rules' => count( $rules ), 'settings' => count( $settings ) ) );
    }

    /**
     * A readable item id: the end of a remote id this spec format made, else the node's name made safe.
     */
    protected static function itemId( $remoteId, $site, $name, $nodeId, array &$used )
    {
        $prefix = 'site-spec-' . $site . '-';
        if ( strpos( (string)$remoteId, $prefix ) === 0 && preg_match( expLayoutsCoreSiteSpecFormat::ITEM_PATTERN, substr( $remoteId, strlen( $prefix ) ) ) )
            $base = substr( $remoteId, strlen( $prefix ) );
        else
        {
            $base = strtolower( trim( preg_replace( '/[^A-Za-z0-9]+/', '-', (string)( function_exists( 'iconv' ) ? @iconv( 'UTF-8', 'ASCII//TRANSLIT//IGNORE', (string)$name ) : $name ) ), '-' ) );
            $base = substr( $base, 0, 40 );
            if ( $base === '' || !preg_match( expLayoutsCoreSiteSpecFormat::ITEM_PATTERN, $base ) )
                $base = 'node-' . $nodeId;
        }
        $id = $base;
        for ( $n = 2; isset( $used[$id] ); ++$n )
            $id = substr( $base, 0, 44 ) . '-' . $n;
        $used[$id] = true;
        return $id;
    }

    /**
     * The fields as a spec writes them: numbers, booleans and keyword lists as JSON values.
     */
    protected static function exportFields( array $fields )
    {
        // an empty value is left out: a spec names what a field holds, and applying it leaves other fields alone
        $fields = array_filter( $fields, function ( $value ) { return $value !== '' && $value !== null; } );
        ksort( $fields );
        return $fields;
    }

    /**
     * The nodes of a subtree in tree order (the main locations only): node_id, parent_node_id, class, name.
     *
     * @return array|null null when the root is not there or not readable
     */
    protected function subtree( $rootNodeId, $includeRoot, $limit )
    {
        $root = eZContentObjectTreeNode::fetch( (int)$rootNodeId );
        if ( !$root instanceof eZContentObjectTreeNode || ( !$this->trusted && !$root->canRead() ) )
            return null;
        $list = array();
        if ( $includeRoot )
            $list[] = array( 'node_id' => (int)$root->attribute( 'node_id' ), 'parent_node_id' => (int)$root->attribute( 'parent_node_id' ),
                             'class' => (string)$root->attribute( 'class_identifier' ), 'name' => (string)$root->attribute( 'name' ) );
        $params = array( 'MainNodeOnly' => true, 'SortBy' => array( array( 'path', true ) ), 'Limit' => (int)$limit,
                         'IgnoreVisibility' => true, 'AsObject' => true, 'Limitation' => $this->trusted ? array() : null );
        if ( $params['Limitation'] === null )
            unset( $params['Limitation'] );
        $nodes = eZContentObjectTreeNode::subTreeByNodeID( $params, (int)$rootNodeId );
        foreach ( is_array( $nodes ) ? $nodes : array() as $node )
        {
            if ( (int)$node->attribute( 'main_node_id' ) !== (int)$node->attribute( 'node_id' ) )
                continue;
            $list[] = array( 'node_id' => (int)$node->attribute( 'node_id' ), 'parent_node_id' => (int)$node->attribute( 'parent_node_id' ),
                             'class' => (string)$node->attribute( 'class_identifier' ), 'name' => (string)$node->attribute( 'name' ) );
        }
        // sorted by path: parents come before their children
        return $list;
    }

    protected function exportLayouts( $whole, array $nodeToItem, array $objectToItem, array &$warnings )
    {
        $answer = $this->layouts->listLayouts();
        if ( empty( $answer['ok'] ) )
        {
            $warnings[] = array( 'code' => 'layouts_left_out', 'path' => '/layouts', 'message' => 'The layouts could not be read: ' . self::errorText( $answer ) );
            return array( array(), array() );
        }
        $catalog = $this->layouts->catalog();
        $selected = array();
        $rulesOf = array();
        foreach ( $answer['layouts'] as $layout )
        {
            $rules = $this->layouts->listRules( $layout['identifier'] );
            $rulesOf[$layout['identifier']] = !empty( $rules['ok'] ) ? $rules['rules'] : array();
            if ( $whole )
            {
                $selected[$layout['identifier']] = $layout;
                continue;
            }
            foreach ( $rulesOf[$layout['identifier']] as $rule )
                foreach ( $rule['targets'] as $target )
                    if ( in_array( $target['type'], expLayoutsCoreTransferDiff::$nodeTargets, true ) && isset( $nodeToItem[(int)$target['value']] ) )
                        $selected[$layout['identifier']] = $layout;
        }
        $map = function ( $kind, $value ) use ( $nodeToItem, $objectToItem ) {
            $table = $kind === 'object' ? $objectToItem : $nodeToItem;
            if ( ( is_int( $value ) || ( is_string( $value ) && ctype_digit( $value ) ) ) && isset( $table[(int)$value] ) )
                return '@' . $table[(int)$value];
            return $value;
        };
        $specs = array();
        $queue = array_keys( $selected );
        while ( $queue )
        {
            $identifier = array_shift( $queue );
            if ( isset( $specs[$identifier] ) )
                continue;
            $read = $this->layouts->getLayout( $identifier, 'published' );
            if ( empty( $read['ok'] ) )
                $read = $this->layouts->getLayout( $identifier, 'current' );
            if ( empty( $read['ok'] ) )
                continue;
            $spec = expLayoutsCoreSiteSpecFormat::mapReferences( $read['spec'], $catalog, $map );
            $specs[$identifier] = $spec;
            // the shared layouts its zones link come along
            foreach ( isset( $spec['zones'] ) ? (array)$spec['zones'] : array() as $zone )
                if ( is_array( $zone ) && isset( $zone['link']['layout'] ) && !isset( $specs[$zone['link']['layout']] ) )
                    $queue[] = $zone['link']['layout'];
        }
        // shared layouts first, then by identifier
        uksort( $specs, function ( $a, $b ) use ( $specs ) {
            $sa = !empty( $specs[$a]['layout']['shared'] );
            $sb = !empty( $specs[$b]['layout']['shared'] );
            return $sa === $sb ? strcmp( $a, $b ) : ( $sa ? -1 : 1 );
        } );
        $rules = array();
        foreach ( array_keys( $specs ) as $identifier )
        {
            foreach ( isset( $rulesOf[$identifier] ) ? $rulesOf[$identifier] : array() as $rule )
            {
                $targets = array();
                $outside = false;
                foreach ( $rule['targets'] as $target )
                {
                    if ( in_array( $target['type'], expLayoutsCoreTransferDiff::$nodeTargets, true ) )
                    {
                        if ( isset( $nodeToItem[(int)$target['value']] ) )
                            $target['value'] = '@' . $nodeToItem[(int)$target['value']];
                        elseif ( !$whole )
                            $outside = true;
                    }
                    $targets[] = array( 'type' => $target['type'], 'value' => (string)$target['value'] );
                }
                if ( $outside || !$targets )
                    continue;
                $entry = array( 'layout' => $identifier, 'targets' => $targets );
                if ( $rule['conditions'] )
                    $entry['conditions'] = $rule['conditions'];
                $entry['priority'] = (int)$rule['priority'];
                $entry['enabled'] = (bool)$rule['enabled'];
                $rules[] = $entry;
            }
        }
        $out = array();
        foreach ( $specs as $spec )
        {
            unset( $spec['format'], $spec['version'] );
            $out[] = $spec;
        }
        return array( $out, $rules );
    }

    protected function exportSettings()
    {
        if ( $this->siteaccessDirectory() === null )
            return array();
        $out = array();
        foreach ( array_keys( expLayoutsCoreSiteSpecValidator::$settings ) as $key )
        {
            $value = $this->currentSetting( $key );
            if ( $value !== null && $value !== '' && expLayoutsCoreSpecSanitizer::plainTextProblem( $value ) === null && !preg_match( '/[\r\n\t]/', $value ) )
                $out[$key] = $value;
        }
        return $out;
    }
}

/**
 * The layout spec service as the site spec service uses it: during a plan, nodes and objects the plan creates
 * (placeholder ids) count as existing, and shared layouts the plan creates count as published, so the layouts that
 * name them can be checked before they exist.
 */
class expLayoutsCoreSiteSpecLayoutService extends expLayoutsCoreSpecService
{
    protected $overlayNode;
    protected $overlayObject;
    protected $overlayShared = array();

    /**
     * @param callable|null $nodeExists function( int ): bool|null (null: ask the database)
     * @param callable|null $objectExists the same for objects
     * @param array $shared identifier => shared layout entry of the catalog
     */
    public function overlay( $nodeExists, $objectExists, array $shared )
    {
        $this->overlayNode = $nodeExists;
        $this->overlayObject = $objectExists;
        $this->overlayShared = $shared;
    }

    public function catalog()
    {
        $catalog = parent::catalog();
        foreach ( $this->overlayShared as $identifier => $entry )
            if ( !isset( $catalog['shared_layouts'][$identifier] ) )
                $catalog['shared_layouts'][$identifier] = $entry;
        return $catalog;
    }

    protected function validationContext( $rows, $currentSpec, $currentDocument )
    {
        $context = parent::validationContext( $rows, $currentSpec, $currentDocument );
        foreach ( array( 'node_exists' => $this->overlayNode, 'object_exists' => $this->overlayObject ) as $key => $overlay )
        {
            if ( !is_callable( $overlay ) )
                continue;
            $database = $context[$key];
            $context[$key] = function ( $id ) use ( $overlay, $database ) {
                $answer = call_user_func( $overlay, $id );
                if ( is_bool( $answer ) )
                    return $answer;
                return call_user_func( $database, $id );
            };
        }
        return $context;
    }
}
