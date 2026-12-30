<?php
/**
 * The layout spec service: read what layouts can hold, validate a layout spec, and change layout DRAFTS through it.
 * One service for every way in: the console (exp:layouts:*), the tron program, expai and your own code. None of them
 * needs the others, and none needs an AI provider.
 *
 * What it guarantees:
 *
 * - Drafts only. Every change is written to the draft of a layout (status 1), made from the published layout when
 *   there is none. A change never writes a published row. Publishing is its own explicit step: a person in the layout
 *   editor, or publish() with explayouts_ui_api/edit through a channel of [SpecSettings] PublishChannels[], bound to
 *   the fingerprint of the draft that was reviewed. A rule (rules are not drafted) is created disabled; enabling a rule or
 *   changing an enabled one needs the option allow_live, which only the console offers.
 * - Policies. Reads need explayouts_ui_api/read, changes explayouts_ui_api/edit, the functions the editor's JSON API
 *   checks, for the user the service runs as (the current user by default). The console trusts the shell account
 *   unless it signs in with --login, as every console command does.
 * - All or nothing. A change runs in one transaction; any failure rolls all of it back.
 * - History and undo. Every change stores the draft as it was (explayouts_spec_history); undo() and redo() walk it,
 *   revert() undoes one entry. A change is only undone while the draft still holds what that change left.
 * - One writer at a time. Each change takes the next revision of the layout under a unique key first: of two changes
 *   made at the same time on one layout, one is written and the other ends as conflict and changes nothing. A change
 *   given base_fingerprint is refused as conflict when the draft no longer holds that content.
 * - Idempotent. The same change sent again with the same idempotency_key returns the first answer; a change that
 *   would leave the draft as it is writes nothing.
 * - Limits and checks of expLayoutsCoreSpecValidator: block types, view types, parameters and their values, no markup
 *   in plain text, links, raw HTML refused, rich text cleaned, references to content the user may read, sizes.
 *
 * Every method returns an array with 'ok'; a failure has 'error' (code, message) and, for a spec, 'errors'. Codes:
 * access_denied, not_installed, not_found, invalid_spec, invalid_request, group_not_allowed, layout_exists,
 * no_draft, conflict, idempotency_key_reused, live_change_not_allowed, nothing_to_undo, write_failed.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreSpecService
{
    const AUDIT_CHANGE = 'data.explayouts_core.spec.change';
    const AUDIT_DENIED = 'data.explayouts_core.spec.denied';

    const STATUS_DRAFT = 1;
    const STATUS_PUBLISHED = 2;

    /** @var eZUser|null */
    protected $user;
    protected $channel;
    protected $trusted;
    protected $catalog;

    /**
     * @param array $options user (eZUser, default the current user), channel (cli, tron, expai, api ...; recorded with
     *                       every change), trusted (true: no policy check, for the console's shell account)
     */
    public function __construct( array $options = array() )
    {
        $this->user = isset( $options['user'] ) ? $options['user'] : null;
        $this->channel = isset( $options['channel'] ) ? substr( preg_replace( '/[^a-z0-9_.\-]/', '', strtolower( (string)$options['channel'] ) ), 0, 32 ) : 'api';
        $this->trusted = !empty( $options['trusted'] );
    }

    // ------------------------------------------------------------------ results, access

    protected static function fail( $code, $message, array $extra = array() )
    {
        return array( 'ok' => false, 'error' => array( 'code' => $code, 'message' => $message ) ) + $extra;
    }

    protected function user()
    {
        return $this->user ? $this->user : eZUser::currentUser();
    }

    /** @var int|null the user id, read once (outside any transaction) */
    protected $userIdMemo;

    protected function userId()
    {
        if ( $this->userIdMemo === null )
        {
            $user = $this->user();
            $this->userIdMemo = $user ? (int)$user->attribute( 'contentobject_id' ) : 0;
        }
        return $this->userIdMemo;
    }

    /**
     * Whether a failed change lost to another change (conflict, worth a retry) rather than failed (write_failed):
     * a conflict found by the service itself, or a database error of contention (a duplicate of the unique revision
     * key, a lock wait, a busy database, a deadlock, a serialization failure) while the change reserved its revision.
     * Any other error is reported as what it is.
     */
    protected static function isContention( Exception $e, $stage )
    {
        if ( $e instanceof expLayoutsCoreSpecConflict )
            return true;
        if ( $stage !== 'reserve' )
            return false;
        return (bool)preg_match( '/duplicate|unique|constraint|lock|busy|deadlock|serializ|1062|1205|1213|23000|23505|40001|40P01|ORA-00001/i', $e->getMessage() );
    }

    /**
     * Whether the user may use explayouts_ui_api/$function.
     */
    public function can( $function )
    {
        if ( $this->trusted )
            return true;
        $user = $this->user();
        if ( !$user )
            return false;
        $access = $user->hasAccessTo( 'explayouts_ui_api', $function );
        return isset( $access['accessWord'] ) && $access['accessWord'] !== 'no';
    }

    protected function denied( $function, $operation )
    {
        $this->record( self::AUDIT_DENIED, array(
            'object' => array( 'type' => 'explayouts', 'name' => $operation ),
            'after' => array( 'channel' => $this->channel, 'function' => 'explayouts_ui_api/' . $function ),
            'result' => 'failed',
            'error' => 'access denied',
        ) );
        return self::fail( 'access_denied', 'You are not allowed to ' . ( $function === 'read' ? 'read' : 'change' ) . ' layouts (explayouts_ui_api/' . $function . ').' );
    }

    /**
     * Writes an audit event (expAudit; nothing when the kernel has no audit). The user and the time are the audit's.
     */
    protected function record( $name, array $data )
    {
        if ( !class_exists( 'expAudit' ) )
            return null;
        $data = array_filter( $data, function ( $value ) { return $value !== null; } );
        try
        {
            return expAudit::event( $name, $data );
        }
        catch ( Exception $e )
        {
            // an audit that cannot be written never undoes a change that was committed
            eZDebug::writeError( 'Audit event ' . $name . ' not written: ' . $e->getMessage(), __METHOD__ );
            return null;
        }
    }

    // ------------------------------------------------------------------ catalog and layouts

    /**
     * The catalog of this installation (expLayoutsCoreSpecCatalog::build()), built once per service.
     */
    public function catalog()
    {
        if ( $this->catalog === null )
            $this->catalog = expLayoutsCoreSpecCatalog::build();
        return $this->catalog;
    }

    /**
     * The rows of a layout: identifier, draft, published. $ref is an id (of either row) or an identifier.
     *
     * @return array|null
     */
    protected function resolve( $ref )
    {
        $identifier = null;
        if ( is_int( $ref ) || ( is_string( $ref ) && ctype_digit( $ref ) ) )
        {
            $row = expLayoutsLayout::fetch( (int)$ref );
            if ( $row )
                $identifier = (string)$row->attribute( 'identifier' );
        }
        if ( $identifier === null && is_string( $ref ) && preg_match( expLayoutsCoreSpecFormat::IDENTIFIER_PATTERN, $ref ) )
            $identifier = $ref;
        if ( $identifier === null )
            return null;
        $draft = expLayoutsLayout::fetchByIdentifier( $identifier, self::STATUS_DRAFT );
        $published = expLayoutsLayout::fetchByIdentifier( $identifier, self::STATUS_PUBLISHED );
        if ( !$draft && !$published )
            return null;
        return array( 'identifier' => $identifier, 'draft' => $draft ?: null, 'published' => $published ?: null );
    }

    protected static function export( $layout )
    {
        if ( !$layout )
            return null;
        $exporter = new expLayoutsCoreTransferExporter( new expLayoutsCoreTransferReferences( array() ) );
        return $exporter->exportLayout( $layout );
    }

    protected function describe( array $rows )
    {
        $current = $rows['draft'] ? $rows['draft'] : $rows['published'];
        $type = (string)$current->attribute( 'layout_type' );
        return array(
            'identifier' => $rows['identifier'],
            'name' => (string)$current->attribute( 'name' ),
            'type' => $type,
            'group' => expLayoutsLayoutType::getGroup( $type ),
            'shared' => (int)$current->attribute( 'shared' ) === 1,
            'draft_id' => $rows['draft'] ? (int)$rows['draft']->attribute( 'id' ) : null,
            'published_id' => $rows['published'] ? (int)$rows['published']->attribute( 'id' ) : null,
            'has_draft' => (bool)$rows['draft'],
            'is_published' => (bool)$rows['published'],
        );
    }

    protected function groupAllowed( $type )
    {
        return in_array( expLayoutsLayoutType::getGroup( (string)$type ), (array)expLayoutsCoreSpecCatalog::setting( 'AllowedGroups' ), true );
    }

    // ------------------------------------------------------------------ reads

    public function layoutTypes()
    {
        if ( !$this->can( 'read' ) )
            return $this->denied( 'read', 'layout_types' );
        $catalog = $this->catalog();
        $types = array();
        foreach ( $catalog['layout_types'] as $type )
            $types[] = $type + array( 'spec_allowed' => in_array( $type['group'], $catalog['allowed_groups'], true ) );
        return array( 'ok' => true, 'layout_types' => $types, 'allowed_groups' => $catalog['allowed_groups'],
                      'shared_layouts' => array_values( $catalog['shared_layouts'] ) );
    }

    /**
     * Block definitions with the JSON Schema of each.
     *
     * @param string[]|null $only identifiers
     * @param string|null $group only the blocks offered in site, mail or admin layouts
     */
    public function blockDefinitions( $only = null, $group = null )
    {
        if ( !$this->can( 'read' ) )
            return $this->denied( 'read', 'block_definitions' );
        $catalog = $this->catalog();
        $blocks = array();
        foreach ( $catalog['blocks'] as $identifier => $block )
        {
            if ( is_array( $only ) && $only && !in_array( $identifier, $only, true ) )
                continue;
            if ( $group !== null && !in_array( $group, $block['groups'], true ) )
                continue;
            $blocks[] = expLayoutsCoreSpecCatalog::publicBlock( $block );
        }
        $unknown = is_array( $only ) ? array_values( array_diff( $only, array_keys( $catalog['blocks'] ) ) ) : array();
        return array( 'ok' => true, 'blocks' => $blocks, 'unknown' => $unknown, 'limits' => $catalog['limits'] );
    }

    public function queryTypes()
    {
        if ( !$this->can( 'read' ) )
            return $this->denied( 'read', 'query_types' );
        $queries = array();
        foreach ( $this->catalog()['queries'] as $query )
        {
            $parameters = array();
            foreach ( $query['parameters'] as $name => $parameter )
                $parameters[$name] = $parameter['schema'];
            $queries[] = array( 'identifier' => $query['identifier'], 'name' => $query['name'], 'parameters' => $parameters );
        }
        return array( 'ok' => true, 'queries' => $queries );
    }

    /**
     * The JSON Schema of the spec document.
     */
    public function specSchema()
    {
        return array( 'ok' => true, 'schema' => expLayoutsCoreSpecSchema::document() );
    }

    /**
     * Every layout of the groups specs may change, with its draft and published state.
     */
    public function listLayouts( $withOtherGroups = false )
    {
        if ( !$this->can( 'read' ) )
            return $this->denied( 'read', 'list_layouts' );
        $byIdentifier = array();
        foreach ( (array)expLayoutsLayout::fetchList() as $layout )
            $byIdentifier[(string)$layout->attribute( 'identifier' )][(int)$layout->attribute( 'status' )] = $layout;
        $list = array();
        foreach ( $byIdentifier as $identifier => $rows )
        {
            $described = $this->describe( array( 'identifier' => (string)$identifier,
                                                  'draft' => isset( $rows[self::STATUS_DRAFT] ) ? $rows[self::STATUS_DRAFT] : null,
                                                  'published' => isset( $rows[self::STATUS_PUBLISHED] ) ? $rows[self::STATUS_PUBLISHED] : null ) );
            if ( !$withOtherGroups && !$this->groupAllowed( $described['type'] ) )
                continue;
            $list[] = $described;
        }
        usort( $list, function ( $a, $b ) { return strcmp( $a['identifier'], $b['identifier'] ); } );
        return array( 'ok' => true, 'layouts' => $list );
    }

    /**
     * A layout as a spec.
     *
     * @param int|string $ref id or identifier
     * @param string $which current (the draft when there is one, else the published layout), draft or published
     */
    public function getLayout( $ref, $which = 'current' )
    {
        if ( !$this->can( 'read' ) )
            return $this->denied( 'read', 'get_layout' );
        $rows = $this->resolve( $ref );
        if ( !$rows )
            return self::fail( 'not_found', 'There is no layout "' . $ref . '".' );
        if ( $which === 'draft' )
            $row = $rows['draft'];
        elseif ( $which === 'published' )
            $row = $rows['published'];
        else
            $row = $rows['draft'] ? $rows['draft'] : $rows['published'];
        if ( !$row )
            return self::fail( $which === 'draft' ? 'no_draft' : 'not_found', 'The layout "' . $rows['identifier'] . '" has no ' . $which . ' version.' );
        $document = self::export( $row );
        $catalog = $this->catalog();
        return array(
            'ok' => true,
            'layout' => $this->describe( $rows ) + array( 'shown' => (int)$row->attribute( 'status' ) === self::STATUS_DRAFT ? 'draft' : 'published' ),
            'spec' => expLayoutsCoreSpecFormat::fromDocument( $document, expLayoutsCoreSpecCatalog::knownParameters( $catalog ) ),
            'fingerprint' => expLayoutsCoreSpecFormat::fingerprint( $document ),
            'revision' => $this->tablesReady() ? expLayoutsCoreSpecHistory::lastRevision( $rows['identifier'] ) : 0,
            'rules' => $this->rulesOf( $rows ),
        );
    }

    public function listRules( $ref )
    {
        if ( !$this->can( 'read' ) )
            return $this->denied( 'read', 'list_rules' );
        $rows = $this->resolve( $ref );
        if ( !$rows )
            return self::fail( 'not_found', 'There is no layout "' . $ref . '".' );
        return array( 'ok' => true, 'layout' => $rows['identifier'], 'rules' => $this->rulesOf( $rows ) );
    }

    protected function rulesOf( array $rows )
    {
        $ids = array();
        foreach ( array( 'draft', 'published' ) as $key )
            if ( $rows[$key] )
                $ids[] = (int)$rows[$key]->attribute( 'id' );
        $service = new expLayoutsCoreRuleService();
        $rules = array();
        foreach ( $ids as $id )
            foreach ( (array)$service->listByLayout( $id ) as $rule )
                $rules[] = self::ruleToArray( $rule );
        return $rules;
    }

    public static function ruleToArray( $rule )
    {
        $targets = array();
        foreach ( $rule->targets() as $target )
            $targets[] = array( 'type' => (string)$target->attribute( 'target_type' ), 'value' => (string)$target->attribute( 'target_value' ) );
        $conditions = array();
        foreach ( $rule->conditions() as $condition )
            $conditions[] = array( 'type' => (string)$condition->attribute( 'condition_type' ), 'value' => (string)$condition->attribute( 'condition_value' ) );
        return array(
            'id' => (int)$rule->attribute( 'id' ),
            'layout_id' => (int)$rule->attribute( 'layout_id' ),
            'priority' => (int)$rule->attribute( 'priority' ),
            'enabled' => (int)$rule->attribute( 'enabled' ) === 1,
            'targets' => $targets,
            'conditions' => $conditions,
        );
    }

    /**
     * The change history of a layout, newest first.
     */
    public function history( $ref, $limit = 50 )
    {
        if ( !$this->can( 'read' ) )
            return $this->denied( 'read', 'history' );
        if ( !$this->tablesReady() )
            return $this->notInstalled();
        $identifier = $this->identifierOf( $ref );
        if ( $identifier === null )
            return self::fail( 'not_found', 'There is no layout "' . $ref . '".' );
        $entries = array();
        foreach ( expLayoutsCoreSpecHistory::fetchByIdentifier( $identifier, max( 1, min( 500, (int)$limit ) ) ) as $row )
            $entries[] = $row->toArray();
        return array( 'ok' => true, 'layout' => $identifier, 'history' => $entries,
                      'can_undo' => (bool)$this->undoTarget( $identifier ), 'can_redo' => (bool)$this->redoTarget( $identifier ) );
    }

    /**
     * The identifier of a layout reference, also of a layout that no longer exists but has history.
     */
    protected function identifierOf( $ref )
    {
        $rows = $this->resolve( $ref );
        if ( $rows )
            return $rows['identifier'];
        if ( is_string( $ref ) && preg_match( expLayoutsCoreSpecFormat::IDENTIFIER_PATTERN, $ref ) && !ctype_digit( $ref ) )
            return $ref;
        return null;
    }

    // ------------------------------------------------------------------ validation

    /**
     * The context the validator needs for a layout (null for a new one).
     */
    protected function validationContext( $rows, $currentSpec, $currentDocument )
    {
        $trusted = $this->trusted;
        $context = array(
            'node_exists' => function ( $id ) use ( $trusted ) {
                $node = eZContentObjectTreeNode::fetch( (int)$id );
                return $node instanceof eZContentObjectTreeNode && ( $trusted || $node->canRead() );
            },
            'object_exists' => function ( $id ) use ( $trusted ) {
                $object = eZContentObject::fetch( (int)$id );
                return $object instanceof eZContentObject && ( $trusted || $object->canRead() );
            },
        );
        if ( $rows )
        {
            $context['layout'] = $this->describe( $rows );
            $zones = array();
            foreach ( isset( $currentDocument['zones'] ) ? $currentDocument['zones'] : array() as $zone )
                $zones[] = (string)$zone['identifier'];
            $context['existing_zones'] = $zones;
            $context['existing'] = expLayoutsCoreSpecFormat::existing( $currentSpec );
        }
        return $context;
    }

    /**
     * Checks a spec, for a layout ($ref) or as a new layout ($ref null). Changes nothing.
     */
    public function validate( $spec, $ref = null )
    {
        if ( !$this->can( 'read' ) )
            return $this->denied( 'read', 'validate' );
        $spec = expLayoutsCoreSpecFormat::decode( $spec, $decodeError );
        if ( $spec === null )
            return self::fail( 'invalid_spec', $decodeError, array( 'errors' => array( array( 'code' => 'invalid_json', 'path' => '', 'message' => $decodeError ) ) ) );
        $rows = null;
        $current = null;
        $currentSpec = null;
        if ( $ref !== null )
        {
            $rows = $this->resolve( $ref );
            if ( !$rows )
                return self::fail( 'not_found', 'There is no layout "' . $ref . '".' );
            $current = self::export( $rows['draft'] ? $rows['draft'] : $rows['published'] );
            $currentSpec = expLayoutsCoreSpecFormat::fromDocument( $current, expLayoutsCoreSpecCatalog::knownParameters( $this->catalog() ) );
        }
        $result = expLayoutsCoreSpecValidator::validate( $spec, $this->catalog(), $this->validationContext( $rows, $currentSpec, $current ) );
        if ( $result['ok'] && $rows === null && $this->resolve( $result['spec']['layout']['identifier'] ) )
            $result['warnings'][] = array( 'code' => 'layout_exists', 'path' => '/layout/identifier', 'message' => 'A layout "' . $result['spec']['layout']['identifier'] . '" exists; apply the spec to it instead of creating it.' );
        if ( !$result['ok'] )
            return self::fail( 'invalid_spec', 'The spec has ' . count( $result['errors'] ) . ' error(s).', $result );
        return $result;
    }

    // ------------------------------------------------------------------ changes

    protected function tablesReady()
    {
        return expLayoutsCoreSpecTables::exists() === true;
    }

    protected function notInstalled()
    {
        return self::fail( 'not_installed', 'The table explayouts_spec_history is missing; run ./console exp:upgrade --apply.' );
    }

    /**
     * Applies a spec to a layout's draft: the zones it lists get exactly what it says, the others keep what they hold.
     *
     * @param int|string $ref
     * @param array|string $spec
     * @param array $options dry_run, base_fingerprint, idempotency_key
     */
    public function applySpec( $ref, $spec, array $options = array() )
    {
        $spec = expLayoutsCoreSpecFormat::decode( $spec, $decodeError );
        if ( $spec === null )
            return self::fail( 'invalid_spec', $decodeError, array( 'errors' => array( array( 'code' => 'invalid_json', 'path' => '', 'message' => $decodeError ) ) ) );
        return $this->change( $ref, 'apply', $options, function ( array $currentSpec ) use ( $spec ) {
            return array( 'spec' => $spec, 'summary' => array( 'zones' => isset( $spec['zones'] ) && is_array( $spec['zones'] ) ? array_keys( $spec['zones'] ) : array() ) );
        }, $spec );
    }

    /**
     * Creates a layout as a draft from a spec (layout.identifier and layout.type are required). It is not published.
     */
    public function createLayout( $spec, array $options = array() )
    {
        $spec = expLayoutsCoreSpecFormat::decode( $spec, $decodeError );
        if ( $spec === null )
            return self::fail( 'invalid_spec', $decodeError, array( 'errors' => array( array( 'code' => 'invalid_json', 'path' => '', 'message' => $decodeError ) ) ) );
        if ( !isset( $spec['layout']['identifier'] ) || !is_string( $spec['layout']['identifier'] ) )
            return self::fail( 'invalid_spec', 'A new layout needs layout.identifier.', array( 'errors' => array( array( 'code' => 'invalid_identifier', 'path' => '/layout/identifier', 'message' => 'A new layout needs layout.identifier.' ) ) ) );
        return $this->change( null, 'create', $options, function ( $currentSpec ) use ( $spec ) {
            return array( 'spec' => $spec, 'summary' => array( 'zones' => isset( $spec['zones'] ) && is_array( $spec['zones'] ) ? array_keys( $spec['zones'] ) : array() ) );
        }, $spec );
    }

    /**
     * Makes the draft of a published layout (a copy of it). A layout that has a draft keeps it.
     */
    public function createDraft( $ref, array $options = array() )
    {
        return $this->change( $ref, 'draft', $options + array( 'keep_unchanged_draft' => true ), function ( array $currentSpec ) {
            return array( 'spec' => array( 'format' => expLayoutsCoreSpecFormat::FORMAT, 'version' => expLayoutsCoreSpecFormat::VERSION, 'layout' => array(), 'zones' => array() ),
                          'summary' => array() );
        }, array( 'draft' => true ) );
    }

    /**
     * Adds a block. $path is where it goes: "main/0" first in the zone, "main/3" fourth, "main/0/left/1" second in the
     * placeholder left of the first block; an index past the end appends.
     */
    public function addBlock( $ref, $path, $block, array $options = array() )
    {
        $block = expLayoutsCoreSpecFormat::plain( $block );
        return $this->change( $ref, 'block.add', $options, function ( array $currentSpec ) use ( $path, $block ) {
            $zones = self::zonesOf( $currentSpec );
            $parsed = expLayoutsCoreSpecFormat::parsePath( (string)$path );
            // an index past the end appends
            $location = expLayoutsCoreSpecFormat::locate( $zones, self::clampPath( $zones, (string)$path ), true, $error );
            if ( !$location )
                return self::fail( 'invalid_request', $error );
            array_splice( $location[0], $location[1], 0, array( $block ) );
            return array( 'spec' => self::specWithZones( $currentSpec, $zones, array( $parsed[0] ) ), 'summary' => array( 'path' => (string)$path ) );
        }, array( 'path' => $path, 'block' => $block ) );
    }

    /**
     * Changes a block: name, view_type, item_view_type, display, parameters (merged into its parameters; null removes one),
     * collection. Its other content stays.
     */
    public function updateBlock( $ref, $path, $changes, array $options = array() )
    {
        $changes = expLayoutsCoreSpecFormat::plain( $changes );
        return $this->change( $ref, 'block.update', $options, function ( array $currentSpec ) use ( $path, $changes ) {
            if ( !is_array( $changes ) )
                return self::fail( 'invalid_request', 'The changes must be an object.' );
            $zones = self::zonesOf( $currentSpec );
            $location = expLayoutsCoreSpecFormat::locate( $zones, (string)$path, false, $error );
            if ( !$location )
                return self::fail( 'invalid_request', $error );
            $block = &$location[0][$location[1]];
            foreach ( $changes as $key => $value )
            {
                if ( $key === 'parameters' )
                {
                    if ( !is_array( $value ) )
                        return self::fail( 'invalid_request', '"parameters" must be an object.' );
                    foreach ( $value as $name => $parameter )
                    {
                        if ( $parameter === null )
                        {
                            unset( $block['parameters'][$name], $block['legacy_parameters'][$name] );
                            continue;
                        }
                        unset( $block['legacy_parameters'][$name] );
                        $block['parameters'][$name] = $parameter;
                    }
                }
                elseif ( in_array( $key, array( 'name', 'view_type', 'item_view_type', 'display', 'collection', 'type' ), true ) )
                {
                    if ( $key === 'collection' )
                        unset( $block['collections'] );
                    if ( $value === null )
                        unset( $block[$key] );
                    else
                        $block[$key] = $value;
                }
                else
                    return self::fail( 'invalid_request', 'A block change may set name, type, view_type, item_view_type, display, parameters and collection; not "' . $key . '".' );
            }
            unset( $block );
            $parsed = expLayoutsCoreSpecFormat::parsePath( (string)$path );
            return array( 'spec' => self::specWithZones( $currentSpec, $zones, array( $parsed[0] ) ), 'summary' => array( 'path' => (string)$path, 'changed' => array_keys( $changes ) ) );
        }, array( 'path' => $path, 'changes' => $changes ) );
    }

    /**
     * Sets the collection of a block ({ "type": "manual", "items": [...] } or { "type": "dynamic", "query": {...} }).
     */
    public function setCollection( $ref, $path, $collection, array $options = array() )
    {
        return $this->updateBlock( $ref, $path, array( 'collection' => $collection ), $options );
    }

    public function removeBlock( $ref, $path, array $options = array() )
    {
        return $this->change( $ref, 'block.remove', $options, function ( array $currentSpec ) use ( $path ) {
            $zones = self::zonesOf( $currentSpec );
            $location = expLayoutsCoreSpecFormat::locate( $zones, (string)$path, false, $error );
            if ( !$location )
                return self::fail( 'invalid_request', $error );
            $removed = $location[0][$location[1]];
            array_splice( $location[0], $location[1], 1 );
            $parsed = expLayoutsCoreSpecFormat::parsePath( (string)$path );
            return array( 'spec' => self::specWithZones( $currentSpec, $zones, array( $parsed[0] ) ),
                          'summary' => array( 'path' => (string)$path, 'type' => isset( $removed['type'] ) ? $removed['type'] : '' ) );
        }, array( 'path' => $path ) );
    }

    /**
     * Moves a block (with everything below it) from one path to another; $to is read after the block was taken out.
     */
    public function moveBlock( $ref, $from, $to, array $options = array() )
    {
        return $this->change( $ref, 'block.move', $options, function ( array $currentSpec ) use ( $from, $to ) {
            $zones = self::zonesOf( $currentSpec );
            $source = expLayoutsCoreSpecFormat::locate( $zones, (string)$from, false, $error );
            if ( !$source )
                return self::fail( 'invalid_request', $error );
            $block = $source[0][$source[1]];
            array_splice( $source[0], $source[1], 1 );
            unset( $source );
            $target = expLayoutsCoreSpecFormat::locate( $zones, self::clampPath( $zones, (string)$to ), true, $error );
            if ( !$target )
                return self::fail( 'invalid_request', $error );
            array_splice( $target[0], $target[1], 0, array( $block ) );
            $a = expLayoutsCoreSpecFormat::parsePath( (string)$from );
            $b = expLayoutsCoreSpecFormat::parsePath( (string)$to );
            return array( 'spec' => self::specWithZones( $currentSpec, $zones, array_unique( array( $a[0], $b[0] ) ) ),
                          'summary' => array( 'from' => (string)$from, 'to' => (string)$to ) );
        }, array( 'from' => $from, 'to' => $to ) );
    }

    protected static function zonesOf( array $spec )
    {
        $zones = isset( $spec['zones'] ) ? $spec['zones'] : array();
        return is_array( $zones ) ? $zones : (array)$zones;
    }

    /**
     * A path whose last index is past the end of its list leads to the end of the list (append).
     */
    protected static function clampPath( array $zones, $path )
    {
        $parsed = expLayoutsCoreSpecFormat::parsePath( $path );
        if ( !$parsed )
            return $path;
        list( $zone, $steps ) = $parsed;
        if ( !isset( $zones[$zone] ) )
            return $path;
        $list = isset( $zones[$zone]['blocks'] ) ? (array)$zones[$zone]['blocks'] : array();
        $count = count( $steps );
        for ( $i = 0; $i < $count - 1; $i += 2 )
        {
            if ( !isset( $list[$steps[$i]] ) )
                return $path;
            $list = isset( $list[$steps[$i]]['placeholders'][$steps[$i + 1]] ) ? (array)$list[$steps[$i]]['placeholders'][$steps[$i + 1]] : array();
        }
        if ( $steps[$count - 1] > count( $list ) )
            $steps[$count - 1] = count( $list );
        return $zone . '/' . implode( '/', $steps );
    }

    /**
     * The spec of a block operation: the layout as it is and the zones the operation touched.
     */
    protected static function specWithZones( array $currentSpec, array $zones, array $touched )
    {
        $out = array();
        foreach ( $touched as $zone )
            if ( isset( $zones[$zone] ) )
                $out[$zone] = $zones[$zone];
        return array( 'format' => expLayoutsCoreSpecFormat::FORMAT, 'version' => expLayoutsCoreSpecFormat::VERSION,
                      'layout' => $currentSpec['layout'], 'zones' => $out );
    }

    /**
     * The pipeline of every change of a draft.
     *
     * @param int|string|null $ref null creates a layout
     * @param string $operation apply, create, draft, block.*
     * @param array $options dry_run, base_fingerprint, idempotency_key, keep_unchanged_draft
     * @param callable $build function( array $currentSpec ): array( 'spec' => ..., 'summary' => ... ) or a failure
     * @param mixed $request what was asked, for the idempotency check
     */
    protected function change( $ref, $operation, array $options, $build, $request )
    {
        if ( !$this->can( 'edit' ) )
            return $this->denied( 'edit', $operation );
        if ( !$this->tablesReady() )
            return $this->notInstalled();

        $catalog = $this->catalog();
        $known = expLayoutsCoreSpecCatalog::knownParameters( $catalog );
        $rows = null;
        $currentDocument = null;
        $currentSpec = expLayoutsCoreSpecFormat::emptySpec();
        if ( $ref !== null )
        {
            $rows = $this->resolve( $ref );
            if ( !$rows )
                return self::fail( 'not_found', 'There is no layout "' . $ref . '".' );
            $currentType = (string)( $rows['draft'] ? $rows['draft'] : $rows['published'] )->attribute( 'layout_type' );
            if ( !$this->groupAllowed( $currentType ) )
                return self::fail( 'group_not_allowed', 'Layouts of the group "' . expLayoutsLayoutType::getGroup( $currentType ) . '" are not changed through specs ([SpecSettings] AllowedGroups[]).' );
            $currentDocument = self::export( $rows['draft'] ? $rows['draft'] : $rows['published'] );
            $currentSpec = expLayoutsCoreSpecFormat::fromDocument( $currentDocument, $known );
        }
        $identifier = $rows ? $rows['identifier'] : null;
        $beforeFingerprint = expLayoutsCoreSpecFormat::fingerprint( $currentDocument );

        if ( isset( $options['base_fingerprint'] ) && (string)$options['base_fingerprint'] !== '' && $rows
             && (string)$options['base_fingerprint'] !== $beforeFingerprint )
            return self::fail( 'conflict', 'The layout changed since you read it; read it again (fingerprint ' . $beforeFingerprint . ').', array( 'fingerprint' => $beforeFingerprint ) );

        $key = isset( $options['idempotency_key'] ) ? (string)$options['idempotency_key'] : '';
        if ( $key !== '' && !preg_match( '/^[A-Za-z0-9_.:\-]{1,64}$/', $key ) )
            return self::fail( 'invalid_request', 'An idempotency key is 1-64 letters, digits, "_", ".", ":" or "-".' );
        $requestHash = hash( 'sha256', $operation . '|' . ( $ref === null ? '' : (string)$ref ) . '|' . json_encode( $request ) );

        $built = call_user_func( $build, $currentSpec );
        if ( isset( $built['ok'] ) && $built['ok'] === false )
            return $built;
        $spec = $built['spec'];

        $validation = expLayoutsCoreSpecValidator::validate( $spec, $catalog, $this->validationContext( $rows, $rows ? $currentSpec : null, $currentDocument ) );
        if ( !$validation['ok'] )
            return self::fail( 'invalid_spec', 'The spec has ' . count( $validation['errors'] ) . ' error(s); nothing was changed.', $validation );
        $normalised = $validation['spec'];

        if ( $rows === null )
        {
            $identifier = $normalised['layout']['identifier'];
            if ( $this->resolve( $identifier ) )
                return self::fail( 'layout_exists', 'A layout "' . $identifier . '" exists already; apply the spec to it.' );
        }

        if ( $key !== '' && $identifier !== null )
        {
            $previous = expLayoutsCoreSpecHistory::fetchByKey( $identifier, $key );
            if ( $previous )
            {
                if ( (string)$previous->attribute( 'request_hash' ) !== $requestHash )
                    return self::fail( 'idempotency_key_reused', 'The idempotency key "' . $key . '" was used for another change of this layout.' );
                return array( 'ok' => true, 'replayed' => true, 'layout' => $identifier, 'revision' => (int)$previous->attribute( 'revision' ),
                              'history_id' => (int)$previous->attribute( 'id' ), 'fingerprint' => (string)$previous->attribute( 'after_hash' ),
                              'warnings' => array() );
            }
        }

        // a change of the type that would drop blocks of a zone the new type does not have
        if ( $rows && $normalised['layout']['type'] !== (string)$currentSpec['layout']['type'] )
        {
            $typeZones = $catalog['layout_types'][$normalised['layout']['type']]['zones'];
            foreach ( self::zonesOf( $currentSpec ) as $zoneIdentifier => $zone )
            {
                if ( in_array( (string)$zoneIdentifier, $typeZones, true ) )
                    continue;
                $emptied = isset( $normalised['zones'][$zoneIdentifier] ) && !$normalised['zones'][$zoneIdentifier]['blocks'] && empty( $normalised['zones'][$zoneIdentifier]['link'] );
                if ( !$emptied && ( !empty( $zone['blocks'] ) || !empty( $zone['link'] ) ) )
                    return self::fail( 'invalid_spec', 'The type "' . $normalised['layout']['type'] . '" has no zone "' . $zoneIdentifier . '", which holds blocks; move them or list the zone with "blocks": [] first.',
                        array( 'errors' => array( array( 'code' => 'type_change_drops_blocks', 'path' => '/layout/type', 'message' => 'The zone "' . $zoneIdentifier . '" is not part of the new type and is not empty.' ) ) ) );
            }
            // the zones the new type does not have are emptied before the type changes, and then removed (write())
        }

        // what the change does to the draft, for the person or agent to read first (a dry run) and afterwards
        $diff = expLayoutsCoreSpecDiff::diff( $rows ? $currentSpec : null, $normalised, true );

        if ( !empty( $options['dry_run'] ) )
            return array( 'ok' => true, 'dry_run' => true, 'layout' => $identifier, 'create' => $rows === null, 'spec' => $normalised,
                          'warnings' => $validation['warnings'], 'counts' => $validation['counts'], 'fingerprint' => $beforeFingerprint,
                          'diff' => $diff );

        $result = $this->write( $rows, $identifier, $operation, $normalised, $currentDocument, $beforeFingerprint, $key, $requestHash,
                                isset( $built['summary'] ) ? (array)$built['summary'] : array(), $validation, $options );
        if ( !empty( $result['ok'] ) && empty( $result['replayed'] ) )
            $result['diff'] = $diff;
        return $result;
    }

    /**
     * Test seam: runs right after the change reserved its revision, inside the transaction.
     */
    protected function afterReserve( expLayoutsCoreSpecHistory $entry )
    {
    }

    /**
     * Reserves the next revision of a layout: the history row is the first thing a change writes, under the unique key
     * (layout_identifier, revision). A second change of the same layout at the same time cannot write the same row.
     */
    protected function reserve( $identifier, $revision, $operation, $key, $requestHash )
    {
        $entry = new expLayoutsCoreSpecHistory( array(
            'layout_identifier' => (string)$identifier,
            'layout_id' => 0,
            'revision' => (int)$revision,
            'operation' => (string)$operation,
            'channel' => $this->channel,
            'user_id' => $this->userId(),
            'created' => time(),
            'idempotency_key' => (string)$key,
            'request_hash' => (string)$requestHash,
            'before_hash' => '',
            'after_hash' => '',
            'before_data' => '',
            'summary' => '{}',
            'reverted_by' => 0,
        ) );
        $entry->store();
        return $entry;
    }

    protected function write( $rows, $identifier, $operation, array $spec, $currentDocument, $beforeFingerprint, $key, $requestHash, array $summary, array $validation, array $options )
    {
        $revision = expLayoutsCoreSpecHistory::lastRevision( $identifier ) + 1;
        $db = eZDB::instance();
        $this->userId();   // read before the transaction: the user lookup is not part of it
        $db->setErrorHandling( eZDB::ERROR_HANDLING_EXCEPTIONS );
        $stage = 'reserve';
        $unchanged = false;
        $result = null;
        try
        {
            $db->begin();
            $entry = $this->reserve( $identifier, $revision, $operation, $key, $requestHash );
            $this->afterReserve( $entry );
            $stage = 'write';

            // what the layout holds now, read inside the transaction: changed meanwhile (the editor), the change stops
            $fresh = $this->resolve( $identifier );
            if ( $rows )
            {
                if ( !$fresh || expLayoutsCoreSpecFormat::fingerprint( self::export( $fresh['draft'] ? $fresh['draft'] : $fresh['published'] ) ) !== $beforeFingerprint )
                    throw new expLayoutsCoreSpecConflict( 'The layout changed while the change was prepared.' );
                $rows = $fresh;
            }
            elseif ( $fresh )
                throw new expLayoutsCoreSpecConflict( 'A layout "' . $identifier . '" was created meanwhile.' );

            $writer = new expLayoutsCoreSpecWriter();
            $hadDraft = $rows && $rows['draft'];
            $draftBefore = $hadDraft ? self::export( $rows['draft'] ) : null;
            if ( $rows === null )
            {
                $draft = $writer->create( $identifier, $spec['layout']['name'], $spec['layout']['type'], !empty( $spec['layout']['shared'] ) );
                if ( !$draft || (string)$draft->attribute( 'identifier' ) !== $identifier )
                    throw new expLayoutsCoreSpecConflict( 'A layout "' . $identifier . '" was created meanwhile.' );
            }
            elseif ( $hadDraft )
                $draft = $rows['draft'];
            else
            {
                $draft = $writer->createDraft( (int)$rows['published']->attribute( 'id' ) );
                if ( !$draft || (int)$draft->attribute( 'status' ) !== self::STATUS_DRAFT )
                    throw new RuntimeException( 'No draft of "' . $identifier . '" could be made.' );
            }

            if ( $rows !== null )
            {
                if ( (string)$draft->attribute( 'layout_type' ) !== (string)$spec['layout']['type'] )
                {
                    // a new type: the zones it does not have (change() made sure the spec empties them) go first
                    $typeZones = expLayoutsLayoutType::getZones( (string)$spec['layout']['type'] );
                    $orphans = array();
                    foreach ( array_keys( $spec['zones'] ) as $zoneIdentifier )
                    {
                        if ( in_array( (string)$zoneIdentifier, $typeZones, true ) )
                            continue;
                        $orphans[] = expLayoutsCoreSpecFormat::zoneToDocument( $zoneIdentifier, array( 'link' => null, 'blocks' => array() ), 0 );
                        unset( $spec['zones'][$zoneIdentifier] );
                    }
                    if ( $orphans )
                        $writer->replaceZones( $draft, $orphans );
                }
                $writer->setAttributes( $draft, $spec['layout']['name'], $spec['layout']['type'] );
            }
            $zoneDocuments = array();
            $positions = array();
            foreach ( expLayoutsZone::fetchByLayout( (int)$draft->attribute( 'id' ), self::STATUS_DRAFT ) as $zone )
                $positions[(string)$zone->attribute( 'identifier' )] = (int)$zone->attribute( 'position' );
            $next = $positions ? max( $positions ) + 1 : 0;
            foreach ( $spec['zones'] as $zoneIdentifier => $zone )
                $zoneDocuments[] = expLayoutsCoreSpecFormat::zoneToDocument( $zoneIdentifier, $zone, isset( $positions[$zoneIdentifier] ) ? $positions[$zoneIdentifier] : $next++ );
            $writer->replaceZones( $draft, $zoneDocuments );
            $writer->touch( $draft );

            $after = self::export( $draft );
            $afterFingerprint = expLayoutsCoreSpecFormat::fingerprint( $after );

            if ( $afterFingerprint === $beforeFingerprint && ( $hadDraft || empty( $options['keep_unchanged_draft'] ) ) && $rows !== null )
            {
                // nothing changed: nothing is kept, not even the history row
                $unchanged = true;
                $db->rollback();
            }
            else
            {
                $entry->setAttribute( 'layout_id', (int)$draft->attribute( 'id' ) );
                $entry->setAttribute( 'before_hash', $hadDraft ? $beforeFingerprint : '' );
                $entry->setAttribute( 'after_hash', $afterFingerprint );
                $entry->setAttribute( 'before_data', $draftBefore ? expLayoutsCoreSpecFormat::encode( $draftBefore, false ) : '' );
                $entry->setAttribute( 'summary', expLayoutsCoreSpecFormat::encode( $summary + array( 'counts' => $validation['counts'], 'draft_created' => !$hadDraft ), false ) );
                $entry->store();
                $db->commit();
                $result = array(
                    'ok' => true,
                    'layout' => $identifier,
                    'draft_id' => (int)$draft->attribute( 'id' ),
                    'draft_created' => !$hadDraft,
                    'revision' => $revision,
                    'history_id' => (int)$entry->attribute( 'id' ),
                    'fingerprint' => $afterFingerprint,
                    'before_fingerprint' => $beforeFingerprint,
                    'warnings' => array_merge( $validation['warnings'], self::warningList( $writer->warnings() ) ),
                    'counts' => $validation['counts'],
                );
            }
        }
        catch ( Exception $e )
        {
            if ( $db->transactionCounter() > 0 )
                $db->rollback();
            $db->setErrorHandling( eZDB::ERROR_HANDLING_STANDARD );
            $conflict = self::isContention( $e, $stage );
            $this->record( self::AUDIT_CHANGE, array(
                'object' => array( 'type' => 'explayouts', 'name' => (string)$identifier ),
                'after' => array( 'operation' => $operation, 'channel' => $this->channel, 'revision' => $revision ),
                'result' => 'failed',
                'error' => $e->getMessage(),
            ) );
            if ( $conflict )
                return self::fail( 'conflict', 'Another change of "' . $identifier . '" was made at the same time; nothing was changed. Read the layout again and retry.', array( 'detail' => $e->getMessage() ) );
            eZDebug::writeError( 'Layout spec change of "' . $identifier . '" failed: ' . $e->getMessage(), __METHOD__ );
            return self::fail( 'write_failed', 'The change could not be written; nothing was changed: ' . $e->getMessage() );
        }
        $db->setErrorHandling( eZDB::ERROR_HANDLING_STANDARD );

        if ( $unchanged )
            return array( 'ok' => true, 'unchanged' => true, 'layout' => $identifier, 'fingerprint' => $beforeFingerprint,
                          'warnings' => $validation['warnings'], 'counts' => $validation['counts'] );

        expLayoutsCoreSpecHistory::prune( $identifier, expLayoutsCoreSpecCatalog::setting( 'HistoryLimit' ) );
        $this->record( self::AUDIT_CHANGE, array(
            'object' => array( 'type' => 'explayouts', 'id' => $result['draft_id'], 'name' => (string)$identifier ),
            'after' => array( 'operation' => $operation, 'channel' => $this->channel, 'revision' => $revision,
                              'fingerprint' => $result['fingerprint'], 'blocks' => $validation['counts']['blocks'] ),
            'result' => 'success',
        ) );
        return $result;
    }

    protected static function warningList( array $messages )
    {
        $out = array();
        foreach ( $messages as $message )
            $out[] = array( 'code' => 'write', 'path' => '', 'message' => (string)$message );
        return $out;
    }

    // ------------------------------------------------------------------ create or apply, publish

    /**
     * Applies a spec to the layout it names (layout.identifier), or creates that layout when there is none: the one
     * call a script, an agent or the site builder makes for "this layout should look like this". Always a draft.
     *
     * @param array $options as applySpec()
     */
    public function putSpec( $spec, array $options = array() )
    {
        $decoded = expLayoutsCoreSpecFormat::decode( $spec, $decodeError );
        if ( $decoded === null )
            return self::fail( 'invalid_spec', $decodeError, array( 'errors' => array( array( 'code' => 'invalid_json', 'path' => '', 'message' => $decodeError ) ) ) );
        $layout = isset( $decoded['layout'] ) ? expLayoutsCoreSpecFormat::plain( $decoded['layout'] ) : array();
        $identifier = is_array( $layout ) && isset( $layout['identifier'] ) && is_string( $layout['identifier'] ) ? $layout['identifier'] : '';
        if ( $identifier === '' || !preg_match( expLayoutsCoreSpecFormat::IDENTIFIER_PATTERN, $identifier ) )
            return self::fail( 'invalid_spec', 'The spec names no layout (layout.identifier).',
                array( 'errors' => array( array( 'code' => 'invalid_identifier', 'path' => '/layout/identifier', 'message' => 'layout.identifier is required here.' ) ) ) );
        if ( $this->can( 'read' ) && $this->resolve( $identifier ) )
            return $this->applySpec( $identifier, $decoded, $options );
        return $this->createLayout( $decoded, $options );
    }

    /**
     * Whether this service's channel may publish ([SpecSettings] PublishChannels[]).
     */
    public function channelMayPublish()
    {
        $channels = expLayoutsCoreSpecCatalog::setting( 'PublishChannels' );
        return is_array( $channels ) && in_array( $this->channel, $channels, true );
    }

    /**
     * Publishes the draft of a layout: what the draft holds goes live on every page the layout is shown on (for a
     * shared layout: on every layout that links one of its zones). The explicit second step after a change of the
     * draft; needs explayouts_ui_api/edit, as publishing in the editor does, and a channel in
     * [SpecSettings] PublishChannels[].
     *
     * @param array $options dry_run (answer what would go live, change nothing), base_fingerprint (publish only the
     *                       draft that was reviewed: the fingerprint of a dry run or of getLayout()), idempotency_key
     */
    public function publish( $ref, array $options = array() )
    {
        if ( !$this->can( 'edit' ) )
            return $this->denied( 'edit', 'publish' );
        if ( !$this->channelMayPublish() )
            return self::fail( 'publish_not_allowed', 'Publishing through "' . $this->channel . '" is switched off ([SpecSettings] PublishChannels[]); publish the draft in the layout editor.' );
        if ( !$this->tablesReady() )
            return $this->notInstalled();
        $rows = $this->resolve( $ref );
        if ( !$rows )
            return self::fail( 'not_found', 'There is no layout "' . $ref . '".' );
        $identifier = $rows['identifier'];
        $layout = $this->describe( $rows );
        if ( !$this->groupAllowed( $layout['type'] ) )
            return self::fail( 'group_not_allowed', 'Layouts of the group "' . $layout['group'] . '" are not changed through specs.' );

        $key = isset( $options['idempotency_key'] ) ? (string)$options['idempotency_key'] : '';
        if ( $key !== '' && !preg_match( '/^[A-Za-z0-9_.:\-]{1,64}$/', $key ) )
            return self::fail( 'invalid_request', 'An idempotency key is 1-64 letters, digits, "_", ".", ":" or "-".' );
        $base = isset( $options['base_fingerprint'] ) ? (string)$options['base_fingerprint'] : '';
        $requestHash = hash( 'sha256', 'publish|' . $identifier . '|' . $base );
        if ( $key !== '' )
        {
            $previous = expLayoutsCoreSpecHistory::fetchByKey( $identifier, $key );
            if ( $previous )
            {
                if ( (string)$previous->attribute( 'request_hash' ) !== $requestHash )
                    return self::fail( 'idempotency_key_reused', 'The idempotency key "' . $key . '" was used for another change of this layout.' );
                return array( 'ok' => true, 'replayed' => true, 'layout' => $identifier, 'revision' => (int)$previous->attribute( 'revision' ),
                              'history_id' => (int)$previous->attribute( 'id' ), 'fingerprint' => (string)$previous->attribute( 'after_hash' ) );
            }
        }

        $known = expLayoutsCoreSpecCatalog::knownParameters( $this->catalog() );
        $publishedDocument = $rows['published'] ? self::export( $rows['published'] ) : null;
        $publishedFingerprint = expLayoutsCoreSpecFormat::fingerprint( $publishedDocument );
        if ( !$rows['draft'] )
        {
            // published already: the same request again changes nothing
            if ( $base !== '' && $base === $publishedFingerprint )
                return array( 'ok' => true, 'unchanged' => true, 'layout' => $identifier, 'fingerprint' => $publishedFingerprint );
            return self::fail( 'no_draft', 'The layout "' . $identifier . '" has no draft to publish.' );
        }
        $draftDocument = self::export( $rows['draft'] );
        $draftFingerprint = expLayoutsCoreSpecFormat::fingerprint( $draftDocument );
        if ( $base !== '' && $base !== $draftFingerprint )
            return self::fail( 'conflict', 'The draft changed since you reviewed it; review it again (fingerprint ' . $draftFingerprint . ').', array( 'fingerprint' => $draftFingerprint ) );

        $diff = expLayoutsCoreSpecDiff::diff(
            $publishedDocument ? expLayoutsCoreSpecFormat::fromDocument( $publishedDocument, $known ) : null,
            expLayoutsCoreSpecFormat::fromDocument( $draftDocument, $known ), false );
        $effects = array( 'the draft replaces the published layout "' . $identifier . '" and is removed; the pages the layout is shown on show it at once' );
        if ( $layout['shared'] )
            $effects[] = 'it is a shared layout: every layout that links one of its zones shows the new blocks at once';
        $effects[] = 'the layout resolver cache is cleared';
        if ( !empty( $options['dry_run'] ) )
            return array( 'ok' => true, 'dry_run' => true, 'layout' => $identifier, 'fingerprint' => $draftFingerprint,
                          'published_fingerprint' => $rows['published'] ? $publishedFingerprint : null, 'first_publish' => !$rows['published'],
                          'diff' => $diff, 'effects' => $effects, 'rules' => $this->rulesOf( $rows ) );

        $revision = expLayoutsCoreSpecHistory::lastRevision( $identifier ) + 1;
        $db = eZDB::instance();
        $this->userId();   // read before the transaction: the user lookup is not part of it
        $db->setErrorHandling( eZDB::ERROR_HANDLING_EXCEPTIONS );
        $stage = 'reserve';
        try
        {
            $db->begin();
            $entry = $this->reserve( $identifier, $revision, 'publish', $key, $requestHash );
            $this->afterReserve( $entry );
            $stage = 'write';
            $fresh = $this->resolve( $identifier );
            if ( !$fresh || !$fresh['draft'] || expLayoutsCoreSpecFormat::fingerprint( self::export( $fresh['draft'] ) ) !== $draftFingerprint )
                throw new expLayoutsCoreSpecConflict( 'The draft changed while the publish was prepared.' );
            $service = new expLayoutsCoreLayoutService();
            $published = $service->publish( (int)$fresh['draft']->attribute( 'id' ) );
            if ( !$published )
                throw new RuntimeException( 'The draft could not be published.' );
            $after = expLayoutsCoreSpecFormat::fingerprint( self::export( $published ) );
            $entry->setAttribute( 'layout_id', (int)$published->attribute( 'id' ) );
            $entry->setAttribute( 'before_hash', $rows['published'] ? $publishedFingerprint : '' );
            $entry->setAttribute( 'after_hash', $after );
            $entry->setAttribute( 'before_data', $publishedDocument ? expLayoutsCoreSpecFormat::encode( $publishedDocument, false ) : '' );
            $entry->setAttribute( 'summary', expLayoutsCoreSpecFormat::encode( array( 'draft_fingerprint' => $draftFingerprint, 'first_publish' => !$rows['published'],
                                                                                         'added' => $diff['summary']['added'], 'removed' => $diff['summary']['removed'],
                                                                                         'changed' => $diff['summary']['changed'] ), false ) );
            $entry->store();
            $db->commit();
        }
        catch ( Exception $e )
        {
            if ( $db->transactionCounter() > 0 )
                $db->rollback();
            $db->setErrorHandling( eZDB::ERROR_HANDLING_STANDARD );
            $this->record( self::AUDIT_CHANGE, array(
                'object' => array( 'type' => 'explayouts', 'name' => (string)$identifier ),
                'after' => array( 'operation' => 'publish', 'channel' => $this->channel, 'revision' => $revision ),
                'result' => 'failed',
                'error' => $e->getMessage(),
            ) );
            if ( self::isContention( $e, $stage ) )
                return self::fail( 'conflict', 'Another change of "' . $identifier . '" was made at the same time; nothing was published. Review the draft again.', array( 'detail' => $e->getMessage() ) );
            return self::fail( 'write_failed', 'The draft could not be published; nothing was changed: ' . $e->getMessage() );
        }
        $db->setErrorHandling( eZDB::ERROR_HANDLING_STANDARD );
        self::clearRuleCaches();
        $this->record( self::AUDIT_CHANGE, array(
            'object' => array( 'type' => 'explayouts', 'id' => (int)$published->attribute( 'id' ), 'name' => (string)$identifier ),
            'after' => array( 'operation' => 'publish', 'channel' => $this->channel, 'revision' => $revision, 'fingerprint' => $after ),
            'result' => 'success',
        ) );
        return array( 'ok' => true, 'layout' => $identifier, 'published_id' => (int)$published->attribute( 'id' ), 'revision' => $revision,
                      'history_id' => (int)$entry->attribute( 'id' ), 'fingerprint' => $after, 'first_publish' => !$rows['published'],
                      'diff' => $diff, 'effects' => $effects );
    }

    // ------------------------------------------------------------------ undo, redo, revert

    /**
     * The newest change that can be undone: not undone yet, not itself an undo, not a rule change.
     */
    protected function undoTarget( $identifier )
    {
        foreach ( expLayoutsCoreSpecHistory::fetchByIdentifier( $identifier, 200 ) as $row )
        {
            $operation = (string)$row->attribute( 'operation' );
            // nothing before a publish is undone: the draft it changed went live and is gone
            if ( $operation === 'publish' )
                return null;
            if ( strpos( $operation, 'rule.' ) === 0 || $operation === 'undo' || (int)$row->attribute( 'reverted_by' ) > 0 )
                continue;
            return $row;
        }
        return null;
    }

    /**
     * The newest undo that can be redone: only while no other change of the draft was made after it.
     */
    protected function redoTarget( $identifier )
    {
        foreach ( expLayoutsCoreSpecHistory::fetchByIdentifier( $identifier, 200 ) as $row )
        {
            $operation = (string)$row->attribute( 'operation' );
            if ( strpos( $operation, 'rule.' ) === 0 )
                continue;
            if ( $operation === 'publish' )
                return null;
            if ( $operation === 'undo' && (int)$row->attribute( 'reverted_by' ) === 0 )
                return $row;
            if ( $operation !== 'undo' )
                return null;
        }
        return null;
    }

    public function undo( $ref, array $options = array() )
    {
        return $this->revertEntry( $ref, null, 'undo', $options );
    }

    public function redo( $ref, array $options = array() )
    {
        return $this->revertEntry( $ref, null, 'redo', $options );
    }

    /**
     * Undoes one change of the history (by its id): the draft (or the rule) gets back what it held before it.
     *
     * @param array $options force: undo although the draft was changed after it
     */
    public function revert( $ref, $historyId, array $options = array() )
    {
        return $this->revertEntry( $ref, (int)$historyId, 'revert', $options );
    }

    protected function revertEntry( $ref, $historyId, $operation, array $options )
    {
        if ( !$this->can( 'edit' ) )
            return $this->denied( 'edit', $operation );
        if ( !$this->tablesReady() )
            return $this->notInstalled();
        $identifier = $this->identifierOf( $ref );
        if ( $identifier === null )
            return self::fail( 'not_found', 'There is no layout "' . $ref . '".' );

        if ( $operation === 'undo' )
            $entry = $this->undoTarget( $identifier );
        elseif ( $operation === 'redo' )
            $entry = $this->redoTarget( $identifier );
        else
            $entry = expLayoutsCoreSpecHistory::fetch( $historyId );
        if ( !$entry || (string)$entry->attribute( 'layout_identifier' ) !== $identifier )
            return self::fail( 'nothing_to_undo', $operation === 'redo' ? 'There is nothing to redo.' : ( $operation === 'undo' ? 'There is nothing to undo.' : 'The layout "' . $identifier . '" has no history entry ' . (int)$historyId . '.' ) );
        if ( (int)$entry->attribute( 'reverted_by' ) > 0 )
            return self::fail( 'nothing_to_undo', 'This change was undone already (by history entry ' . (int)$entry->attribute( 'reverted_by' ) . ').' );
        if ( (string)$entry->attribute( 'operation' ) === 'publish' )
            return self::fail( 'nothing_to_undo', 'A publish is not undone here; change the draft and publish again.' );
        if ( strpos( (string)$entry->attribute( 'operation' ), 'rule.' ) !== 0 )
            foreach ( expLayoutsCoreSpecHistory::fetchByIdentifier( $identifier, 200 ) as $row )
                if ( (string)$row->attribute( 'operation' ) === 'publish' && (int)$row->attribute( 'id' ) > (int)$entry->attribute( 'id' ) )
                    return self::fail( 'nothing_to_undo', 'The layout was published after this change (history entry ' . (int)$row->attribute( 'id' ) . '); change the draft instead.' );

        $rows = $this->resolve( $identifier );
        if ( $rows )
        {
            $currentType = (string)( $rows['draft'] ? $rows['draft'] : $rows['published'] )->attribute( 'layout_type' );
            if ( !$this->groupAllowed( $currentType ) )
                return self::fail( 'group_not_allowed', 'Layouts of the group "' . expLayoutsLayoutType::getGroup( $currentType ) . '" are not changed through specs.' );
        }
        $isRule = strpos( (string)$entry->attribute( 'operation' ), 'rule.' ) === 0;
        if ( $isRule )
            return $this->revertRule( $rows, $identifier, $entry, $operation, $options );

        $currentDocument = $rows && $rows['draft'] ? self::export( $rows['draft'] ) : null;
        $current = expLayoutsCoreSpecFormat::fingerprint( $currentDocument );
        if ( $current !== (string)$entry->attribute( 'after_hash' ) && empty( $options['force'] ) )
            return self::fail( 'conflict', 'The draft was changed after this change; undoing it would lose that work. Give force to undo it anyway.', array( 'fingerprint' => $current ) );

        $before = $entry->beforeDocument();
        $revision = expLayoutsCoreSpecHistory::lastRevision( $identifier ) + 1;
        $requestHash = hash( 'sha256', $operation . '|' . $identifier . '|' . (int)$entry->attribute( 'id' ) );
        $db = eZDB::instance();
        $this->userId();   // read before the transaction: the user lookup is not part of it
        $db->setErrorHandling( eZDB::ERROR_HANDLING_EXCEPTIONS );
        $stage = 'reserve';
        try
        {
            $db->begin();
            $new = $this->reserve( $identifier, $revision, $operation, '', $requestHash );
            $this->afterReserve( $new );
            $stage = 'write';
            $fresh = $this->resolve( $identifier );
            $freshDocument = $fresh && $fresh['draft'] ? self::export( $fresh['draft'] ) : null;
            if ( expLayoutsCoreSpecFormat::fingerprint( $freshDocument ) !== $current )
                throw new expLayoutsCoreSpecConflict( 'The draft changed while the undo was prepared.' );

            $writer = new expLayoutsCoreSpecWriter();
            $draftId = 0;
            if ( $before === null )
            {
                // the change made the draft: undoing it discards the draft (a layout that was never published goes)
                if ( $fresh && $fresh['draft'] )
                {
                    $draftId = (int)$fresh['draft']->attribute( 'id' );
                    $writer->delete( $draftId );
                }
                $after = '';
            }
            else
            {
                $draft = $fresh && $fresh['draft'] ? $fresh['draft'] : null;
                if ( !$draft && $fresh && $fresh['published'] )
                    $draft = $writer->createDraft( (int)$fresh['published']->attribute( 'id' ) );
                if ( !$draft && !$fresh )
                {
                    // the layout is gone (an undone creation): made again as a draft
                    $draft = $writer->create( $identifier, (string)$before['name'], (string)$before['layout_type'], !empty( $before['shared'] ) );
                    if ( (string)$draft->attribute( 'identifier' ) !== $identifier )
                        throw new expLayoutsCoreSpecConflict( 'A layout "' . $identifier . '" was created meanwhile.' );
                }
                if ( !$draft )
                    throw new RuntimeException( 'No draft of "' . $identifier . '" could be made.' );
                $writer->restore( $draft, $before );
                $draftId = (int)$draft->attribute( 'id' );
                $after = expLayoutsCoreSpecFormat::fingerprint( self::export( $draft ) );
            }

            $new->setAttribute( 'layout_id', $draftId );
            $new->setAttribute( 'before_hash', $current );
            $new->setAttribute( 'after_hash', $after );
            $new->setAttribute( 'before_data', $freshDocument ? expLayoutsCoreSpecFormat::encode( $freshDocument, false ) : '' );
            $new->setAttribute( 'summary', expLayoutsCoreSpecFormat::encode( array( 'reverts' => (int)$entry->attribute( 'id' ), 'revision' => (int)$entry->attribute( 'revision' ) ), false ) );
            $new->store();
            $entry->setAttribute( 'reverted_by', (int)$new->attribute( 'id' ) );
            $entry->store();
            $db->commit();
        }
        catch ( Exception $e )
        {
            if ( $db->transactionCounter() > 0 )
                $db->rollback();
            $db->setErrorHandling( eZDB::ERROR_HANDLING_STANDARD );
            if ( self::isContention( $e, $stage ) )
                return self::fail( 'conflict', 'Another change of "' . $identifier . '" was made at the same time; nothing was changed.', array( 'detail' => $e->getMessage() ) );
            eZDebug::writeError( 'Layout spec ' . $operation . ' of "' . $identifier . '" failed: ' . $e->getMessage(), __METHOD__ );
            return self::fail( 'write_failed', 'The ' . $operation . ' could not be written; nothing was changed: ' . $e->getMessage() );
        }
        $db->setErrorHandling( eZDB::ERROR_HANDLING_STANDARD );

        $this->record( self::AUDIT_CHANGE, array(
            'object' => array( 'type' => 'explayouts', 'id' => $draftId, 'name' => $identifier ),
            'after' => array( 'operation' => $operation, 'channel' => $this->channel, 'revision' => $revision, 'reverts' => (int)$entry->attribute( 'id' ) ),
            'result' => 'success',
        ) );
        return array( 'ok' => true, 'layout' => $identifier, 'operation' => $operation, 'revision' => $revision,
                      'history_id' => (int)$new->attribute( 'id' ), 'reverted' => (int)$entry->attribute( 'id' ),
                      'fingerprint' => $after, 'draft_discarded' => $before === null );
    }

    // ------------------------------------------------------------------ rules

    /**
     * Creates or changes a rule of a layout (which pages get it).
     *
     * @param array $rule id (to change one), targets (list of type, value; at least one), conditions, priority, enabled
     * @param array $options allow_live: may enable a rule or change an enabled one (the console's --live); dry_run
     */
    public function setRule( $ref, $rule, array $options = array() )
    {
        if ( !$this->can( 'edit' ) )
            return $this->denied( 'edit', 'rule' );
        if ( !$this->tablesReady() )
            return $this->notInstalled();
        $rows = $this->resolve( $ref );
        if ( !$rows )
            return self::fail( 'not_found', 'There is no layout "' . $ref . '".' );
        $layout = $this->describe( $rows );
        if ( !$this->groupAllowed( $layout['type'] ) )
            return self::fail( 'group_not_allowed', 'Layouts of the group "' . $layout['group'] . '" are not changed through specs.' );
        $rule = expLayoutsCoreSpecFormat::plain( $rule );
        if ( !is_array( $rule ) )
            return self::fail( 'invalid_request', 'A rule is an object with targets, conditions, priority and enabled.' );

        $errors = $this->checkRule( $rule );
        if ( $errors )
            return self::fail( 'invalid_spec', 'The rule has ' . count( $errors ) . ' error(s); nothing was changed.', array( 'errors' => $errors ) );

        $allowLive = !empty( $options['allow_live'] );
        $ruleService = new expLayoutsCoreRuleService();
        $existing = null;
        if ( isset( $rule['id'] ) )
        {
            $existing = $ruleService->load( (int)$rule['id'] );
            $ownIds = array_filter( array( $layout['draft_id'], $layout['published_id'] ) );
            if ( !$existing || !in_array( (int)$existing->attribute( 'layout_id' ), $ownIds, true ) )
                return self::fail( 'not_found', 'The layout "' . $layout['identifier'] . '" has no rule ' . (int)$rule['id'] . '.' );
            if ( (int)$existing->attribute( 'enabled' ) === 1 && !$allowLive )
                return self::fail( 'live_change_not_allowed', 'The rule ' . (int)$rule['id'] . ' is enabled: changing it changes the site at once. Change it in the editor, or on the console with --live.' );
        }
        $enabled = isset( $rule['enabled'] ) ? (bool)$rule['enabled'] : ( $existing ? (int)$existing->attribute( 'enabled' ) === 1 : false );
        if ( $enabled && !$allowLive )
            return self::fail( 'live_change_not_allowed', 'An enabled rule changes the site at once; rules made here are disabled. Enable it in the editor, or on the console with --live.' );
        if ( !empty( $options['dry_run'] ) )
            return array( 'ok' => true, 'dry_run' => true, 'layout' => $layout['identifier'], 'rule' => $rule );

        $identifier = $layout['identifier'];
        $operation = $existing ? 'rule.update' : 'rule.create';
        $before = $existing ? self::ruleToArray( $existing ) : null;
        $revision = expLayoutsCoreSpecHistory::lastRevision( $identifier ) + 1;
        $db = eZDB::instance();
        $this->userId();   // read before the transaction: the user lookup is not part of it
        $db->setErrorHandling( eZDB::ERROR_HANDLING_EXCEPTIONS );
        $stage = 'reserve';
        try
        {
            $db->begin();
            $entry = $this->reserve( $identifier, $revision, $operation, '', hash( 'sha256', $operation . '|' . json_encode( $rule ) ) );
            $this->afterReserve( $entry );
            $stage = 'write';
            $targetLayoutId = $layout['published_id'] ? $layout['published_id'] : $layout['draft_id'];
            if ( $existing )
            {
                $updates = array( 'enabled' => $enabled ? 1 : 0 );
                if ( array_key_exists( 'priority', $rule ) && $rule['priority'] !== null )
                    $updates['priority'] = (int)$rule['priority'];
                $saved = $ruleService->update( (int)$existing->attribute( 'id' ), $updates );
            }
            else
                $saved = $ruleService->create( $targetLayoutId, isset( $rule['priority'] ) && $rule['priority'] !== null ? (int)$rule['priority'] : null, $enabled ? 1 : 0 );
            if ( !$saved )
                throw new RuntimeException( 'The rule could not be saved.' );
            $ruleId = (int)$saved->attribute( 'id' );
            if ( isset( $rule['targets'] ) || !$existing )
                $ruleService->setTargets( $ruleId, isset( $rule['targets'] ) ? $rule['targets'] : array() );
            if ( isset( $rule['conditions'] ) || !$existing )
                $ruleService->setConditions( $ruleId, isset( $rule['conditions'] ) ? $rule['conditions'] : array() );
            $after = self::ruleToArray( $ruleService->load( $ruleId ) );

            $entry->setAttribute( 'layout_id', $targetLayoutId );
            $entry->setAttribute( 'before_hash', $before ? hash( 'sha256', json_encode( $before ) ) : '' );
            $entry->setAttribute( 'after_hash', hash( 'sha256', json_encode( $after ) ) );
            $entry->setAttribute( 'before_data', $before ? expLayoutsCoreSpecFormat::encode( $before, false ) : '' );
            $entry->setAttribute( 'summary', expLayoutsCoreSpecFormat::encode( array( 'rule_id' => $ruleId ), false ) );
            $entry->store();
            $db->commit();
        }
        catch ( Exception $e )
        {
            if ( $db->transactionCounter() > 0 )
                $db->rollback();
            $db->setErrorHandling( eZDB::ERROR_HANDLING_STANDARD );
            if ( self::isContention( $e, $stage ) )
                return self::fail( 'conflict', 'Another change of "' . $identifier . '" was made at the same time; nothing was changed.', array( 'detail' => $e->getMessage() ) );
            return self::fail( 'write_failed', 'The rule could not be written; nothing was changed: ' . $e->getMessage() );
        }
        $db->setErrorHandling( eZDB::ERROR_HANDLING_STANDARD );
        self::clearRuleCaches();
        $this->record( self::AUDIT_CHANGE, array(
            'object' => array( 'type' => 'explayouts_rule', 'id' => $ruleId, 'name' => $identifier ),
            'after' => array( 'operation' => $operation, 'channel' => $this->channel, 'revision' => $revision, 'enabled' => $enabled ),
            'result' => 'success',
        ) );
        return array( 'ok' => true, 'layout' => $identifier, 'rule' => $after, 'revision' => $revision, 'history_id' => (int)$entry->attribute( 'id' ) );
    }

    protected static function clearRuleCaches()
    {
        if ( class_exists( 'expLayoutsResolver' ) && method_exists( 'expLayoutsResolver', 'clearCache' ) )
            expLayoutsResolver::clearCache();
    }

    /**
     * The errors of a rule (empty when it is fine).
     */
    public function checkRule( array $rule )
    {
        $catalog = $this->catalog();
        $errors = array();
        foreach ( array_keys( $rule ) as $key )
            if ( !in_array( $key, array( 'id', 'targets', 'conditions', 'priority', 'enabled' ), true ) )
                $errors[] = array( 'code' => 'unknown_property', 'path' => '/' . $key, 'message' => 'Unknown property "' . $key . '".' );
        if ( isset( $rule['id'] ) && ( !is_int( $rule['id'] ) || $rule['id'] < 1 ) )
            $errors[] = array( 'code' => 'invalid_type', 'path' => '/id', 'message' => '"id" is the id of a rule.' );
        if ( array_key_exists( 'priority', $rule ) && $rule['priority'] !== null && ( !is_int( $rule['priority'] ) || abs( $rule['priority'] ) > 1000000 ) )
            $errors[] = array( 'code' => 'invalid_type', 'path' => '/priority', 'message' => '"priority" is a whole number (higher wins) or null (above every rule).' );
        if ( array_key_exists( 'enabled', $rule ) && !is_bool( $rule['enabled'] ) )
            $errors[] = array( 'code' => 'invalid_type', 'path' => '/enabled', 'message' => '"enabled" is true or false.' );
        if ( !isset( $rule['id'] ) && empty( $rule['targets'] ) )
            $errors[] = array( 'code' => 'rule_without_target', 'path' => '/targets', 'message' => 'A new rule needs at least one target (which pages get the layout).' );
        foreach ( array( 'targets' => 'rule_target_types', 'conditions' => 'rule_condition_types' ) as $key => $typesKey )
        {
            if ( !isset( $rule[$key] ) )
                continue;
            if ( !is_array( $rule[$key] ) || ( $rule[$key] && array_keys( $rule[$key] ) !== range( 0, count( $rule[$key] ) - 1 ) ) )
            {
                $errors[] = array( 'code' => 'invalid_type', 'path' => '/' . $key, 'message' => '"' . $key . '" is a list of { "type", "value" }.' );
                continue;
            }
            if ( $key === 'targets' && isset( $rule['id'] ) && !$rule[$key] )
                $errors[] = array( 'code' => 'rule_without_target', 'path' => '/targets', 'message' => 'A rule keeps at least one target.' );
            foreach ( $rule[$key] as $index => $item )
            {
                $path = '/' . $key . '/' . $index;
                if ( !is_array( $item ) || !isset( $item['type'] ) || !is_string( $item['type'] ) || !array_key_exists( 'value', $item ) || !is_scalar( $item['value'] ) )
                {
                    $errors[] = array( 'code' => 'invalid_type', 'path' => $path, 'message' => 'An entry is { "type": "...", "value": "..." }.' );
                    continue;
                }
                if ( !in_array( $item['type'], $catalog[$typesKey], true ) )
                {
                    $errors[] = array( 'code' => 'unknown_rule_type', 'path' => $path . '/type', 'message' => 'Unknown ' . substr( $key, 0, -1 ) . ' type "' . $item['type'] . '"; known: ' . implode( ', ', $catalog[$typesKey] ) . '.' );
                    continue;
                }
                $value = (string)$item['value'];
                if ( strlen( $value ) > 1000 || expLayoutsCoreSpecSanitizer::plainTextProblem( $value ) !== null )
                {
                    $errors[] = array( 'code' => 'invalid_parameter_value', 'path' => $path . '/value', 'message' => 'The value is plain text of at most 1000 bytes.' );
                    continue;
                }
                if ( $key === 'targets' && in_array( $item['type'], expLayoutsCoreTransferDiff::$nodeTargets, true ) )
                {
                    $context = $this->validationContext( null, null, null );
                    if ( !ctype_digit( $value ) || !call_user_func( $context['node_exists'], (int)$value ) )
                        $errors[] = array( 'code' => 'node_not_found', 'path' => $path . '/value', 'message' => 'There is no node ' . $value . ' you may read.' );
                }
            }
        }
        return $errors;
    }

    protected function revertRule( $rows, $identifier, expLayoutsCoreSpecHistory $entry, $operation, array $options )
    {
        if ( $operation !== 'revert' )
            return self::fail( 'nothing_to_undo', 'Rule changes are undone one by one (revert with the history id).' );
        $summary = $entry->summaryData();
        $ruleId = isset( $summary['rule_id'] ) ? (int)$summary['rule_id'] : 0;
        $ruleService = new expLayoutsCoreRuleService();
        $rule = $ruleService->load( $ruleId );
        $current = $rule ? self::ruleToArray( $rule ) : null;
        if ( ( $current ? hash( 'sha256', json_encode( $current ) ) : '' ) !== (string)$entry->attribute( 'after_hash' ) && empty( $options['force'] ) )
            return self::fail( 'conflict', 'The rule was changed after this change; give force to undo it anyway.' );
        if ( $current && $current['enabled'] && empty( $options['allow_live'] ) )
            return self::fail( 'live_change_not_allowed', 'The rule ' . $ruleId . ' is enabled: undoing the change changes the site at once. Use the console with --live.' );
        $before = json_decode( (string)$entry->attribute( 'before_data' ), true );
        if ( is_array( $before ) && !empty( $before['enabled'] ) && empty( $options['allow_live'] ) )
            return self::fail( 'live_change_not_allowed', 'Undoing this change enables the rule ' . $ruleId . ' again, which changes the site at once. Use the console with --live.' );

        $revision = expLayoutsCoreSpecHistory::lastRevision( $identifier ) + 1;
        $db = eZDB::instance();
        $this->userId();   // read before the transaction: the user lookup is not part of it
        $db->setErrorHandling( eZDB::ERROR_HANDLING_EXCEPTIONS );
        $stage = 'reserve';
        try
        {
            $db->begin();
            $new = $this->reserve( $identifier, $revision, 'rule.revert', '', hash( 'sha256', 'rule.revert|' . (int)$entry->attribute( 'id' ) ) );
            $stage = 'write';
            if ( !is_array( $before ) )
            {
                if ( $rule )
                    $ruleService->delete( $ruleId );
                $after = '';
            }
            else
            {
                if ( !$rule )
                    throw new RuntimeException( 'The rule ' . $ruleId . ' no longer exists.' );
                $ruleService->update( $ruleId, array( 'priority' => (int)$before['priority'], 'enabled' => !empty( $before['enabled'] ) ? 1 : 0 ) );
                $ruleService->setTargets( $ruleId, $before['targets'] );
                $ruleService->setConditions( $ruleId, $before['conditions'] );
                $after = hash( 'sha256', json_encode( self::ruleToArray( $ruleService->load( $ruleId ) ) ) );
            }
            $new->setAttribute( 'layout_id', (int)$entry->attribute( 'layout_id' ) );
            $new->setAttribute( 'before_hash', (string)$entry->attribute( 'after_hash' ) );
            $new->setAttribute( 'after_hash', $after );
            $new->setAttribute( 'before_data', $current ? expLayoutsCoreSpecFormat::encode( $current, false ) : '' );
            $new->setAttribute( 'summary', expLayoutsCoreSpecFormat::encode( array( 'rule_id' => $ruleId, 'reverts' => (int)$entry->attribute( 'id' ) ), false ) );
            $new->store();
            $entry->setAttribute( 'reverted_by', (int)$new->attribute( 'id' ) );
            $entry->store();
            $db->commit();
        }
        catch ( Exception $e )
        {
            if ( $db->transactionCounter() > 0 )
                $db->rollback();
            $db->setErrorHandling( eZDB::ERROR_HANDLING_STANDARD );
            return self::fail( self::isContention( $e, $stage ) ? 'conflict' : 'write_failed', 'The rule change could not be undone; nothing was changed: ' . $e->getMessage() );
        }
        $db->setErrorHandling( eZDB::ERROR_HANDLING_STANDARD );
        self::clearRuleCaches();
        $this->record( self::AUDIT_CHANGE, array(
            'object' => array( 'type' => 'explayouts_rule', 'id' => $ruleId, 'name' => $identifier ),
            'after' => array( 'operation' => 'rule.revert', 'channel' => $this->channel, 'revision' => $revision, 'reverts' => (int)$entry->attribute( 'id' ) ),
            'result' => 'success',
        ) );
        return array( 'ok' => true, 'layout' => $identifier, 'operation' => 'rule.revert', 'revision' => $revision,
                      'history_id' => (int)$new->attribute( 'id' ), 'reverted' => (int)$entry->attribute( 'id' ), 'rule_deleted' => !is_array( $before ) );
    }
}

/**
 * Another change of the same layout came first: the change is rolled back and answered as conflict.
 */
class expLayoutsCoreSpecConflict extends RuntimeException
{
}
