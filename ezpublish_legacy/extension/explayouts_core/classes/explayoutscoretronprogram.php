<?php
/**
 * The tron program "layouts": the layout spec service (expLayoutsCoreSpecService) as MCP tools, for agents that
 * build pages. tron finds it by extension/explayouts_core/tron/program.json; without tron nothing loads this class.
 *
 * Every tool runs as the caller (the token's user): the service checks explayouts_ui_api/read or /edit for that user,
 * and content references in a spec are checked with that user's read access. On top of that each tool names the same
 * policy, so tools/list shows only what the user may call.
 *
 *   read   layouts_list, layouts_get, layouts_types, layouts_blocks, layouts_schema, layouts_validate, layouts_history
 *   plan   layouts_plan (a dry run of layouts_apply; needs edit, writes nothing)
 *   write  layouts_apply, layouts_publish, layouts_rule_set, layouts_undo
 *   content layouts_content_classes, layouts_content_get (read), layouts_content_put, layouts_content_publish (write):
 *          the content the layouts show, through expLayoutsCoreContentService (drafts first, explicit publish)
 *
 * The write tools are dry runs unless the call says "dry_run": false; then they write the draft only (layouts_apply,
 * layouts_undo), a disabled rule (layouts_rule_set: tron never enables a rule or changes an enabled one), or publish
 * exactly the draft the caller reviewed (layouts_publish needs its fingerprint). Every change is audited by tron
 * before it runs and by the service when it ran, and recorded in the layout's history with the channel "tron".
 * Each write tool also has a computed plan for tron_plan / tron_apply (doc/dry-run.md of tron).
 *
 * The service is the environment service "layouts.service" when set (a callable: int $userId => object with the
 * methods of expLayoutsCoreSpecService; tron runs a Closure given as a service once, so give a Closure that returns
 * it), which is how the tests run it; otherwise the kernel's.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package explayouts_core
 */
final class expLayoutsCoreTronProgram implements tronProgram
{
    const READ = array( 'explayouts_ui_api', 'read' );
    const EDIT = array( 'explayouts_ui_api', 'edit' );

    /** The JSON Schema of a layout reference: an identifier or an id */
    const LAYOUT = array( 'type' => array( 'string', 'integer' ), 'description' => 'The layout: its identifier (e.g. "spring_landing") or the id of its draft or published row.' );

    public function register( tronRegistry $registry, tronEnvironment $env ): void
    {
        $factory = $env->has( 'layouts.service' ) ? $env->get( 'layouts.service' ) : null;
        if ( $factory === null && class_exists( 'expLayoutsCoreSpecService' ) && class_exists( 'eZUser' ) )
            $factory = array( __CLASS__, 'kernelService' );
        if ( !is_callable( $factory ) )
        {
            foreach ( array( 'layouts_list', 'layouts_get', 'layouts_apply', 'layouts_publish' ) as $name )
                $registry->unavailable( $name, 'needs explayouts_core with the layout spec service (1.0.16 or later) and the Exponential kernel' );
            $this->contentTools( $registry, $env );
            return;
        }

        $object = array( 'type' => 'object' );
        $layout = self::LAYOUT;
        $spec = array( 'type' => array( 'object', 'string' ), 'description' => 'A layout spec (format "exponential-layouts-spec", version 1), as an object or as JSON text. layouts_schema has its JSON Schema, layouts_blocks the block types and their parameters.' );
        $dryRun = array( 'type' => 'boolean', 'default' => true, 'description' => 'true (the default): answer what would change and write nothing. false: write it.' );
        $key = array( 'type' => 'string', 'pattern' => '^[A-Za-z0-9_.:\-]{1,64}$', 'description' => 'Optional idempotency key: the same call sent again with it is done once and answers the first result.' );
        $base = array( 'type' => 'string', 'pattern' => '^[A-Za-z0-9]{1,128}$', 'description' => 'The fingerprint the layout must still have (from layouts_get or a dry run); a layout changed since is refused as conflict.' );

        // ---- reads
        $this->tool( $registry, $factory, array(
            'name' => 'layouts_list', 'title' => 'List layouts',
            'description' => 'The layouts of the site and mail groups: identifier, name, type, whether shared, draft and published ids.',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'properties' => (object)array() ),
            'policy' => self::READ,
        ), function ( $service, array $a ) {
            return $service->listLayouts();
        } );

        $this->tool( $registry, $factory, array(
            'name' => 'layouts_get', 'title' => 'Read a layout as a spec',
            'description' => 'One layout as a spec: the spec you can change and apply back, its fingerprint (give it as base_fingerprint to layouts_apply or layouts_publish), its revision and its rules. version: current (the draft when there is one, else the published layout), draft or published.',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'required' => array( 'layout' ), 'properties' => array(
                'layout' => $layout,
                'version' => array( 'type' => 'string', 'enum' => array( 'current', 'draft', 'published' ), 'default' => 'current' ),
            ) ),
            'policy' => self::READ,
        ), function ( $service, array $a ) {
            return $service->getLayout( $a['layout'], isset( $a['version'] ) ? $a['version'] : 'current' );
        } );

        $this->tool( $registry, $factory, array(
            'name' => 'layouts_types', 'title' => 'Layout types',
            'description' => 'The layout types with their zones and whether specs may use them, and the published shared layouts a zone can link to.',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'properties' => (object)array() ),
            'policy' => self::READ,
        ), function ( $service, array $a ) {
            return $service->layoutTypes();
        } );

        $this->tool( $registry, $factory, array(
            'name' => 'layouts_blocks', 'title' => 'Block types',
            'description' => 'The block types a spec can use: view types, placeholders, whether they take a collection, and the JSON Schema of their parameters. types: only these; group: only the blocks of a layout group (site, mail); queries: also the query types of dynamic collections.',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'properties' => array(
                'types' => array( 'type' => 'array', 'items' => array( 'type' => 'string', 'pattern' => '^[A-Za-z0-9_.\-]{1,64}$' ), 'maxItems' => 100 ),
                'group' => array( 'type' => 'string', 'pattern' => '^[a-z0-9_]{1,32}$' ),
                'queries' => array( 'type' => 'boolean', 'default' => false ),
            ) ),
            'policy' => self::READ,
        ), function ( $service, array $a ) {
            $r = $service->blockDefinitions( isset( $a['types'] ) ? $a['types'] : null, isset( $a['group'] ) ? $a['group'] : null );
            if ( !empty( $r['ok'] ) && !empty( $a['queries'] ) )
            {
                $q = $service->queryTypes();
                if ( !empty( $q['ok'] ) )
                    $r['queries'] = $q['queries'];
            }
            return $r;
        } );

        $this->tool( $registry, $factory, array(
            'name' => 'layouts_schema', 'title' => 'The layout spec JSON Schema',
            'description' => 'The JSON Schema of a layout spec document (format exponential-layouts-spec, version 1).',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'properties' => (object)array() ),
            'policy' => self::READ,
        ), function ( $service, array $a ) {
            return $service->specSchema();
        } );

        $this->tool( $registry, $factory, array(
            'name' => 'layouts_validate', 'title' => 'Check a layout spec',
            'description' => 'Checks a spec, for a layout (layout) or as a new layout, and changes nothing: the normalised spec, warnings, counts, or every error with its code, JSON pointer and message.',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'required' => array( 'spec' ), 'properties' => array(
                'spec' => $spec, 'layout' => $layout,
            ) ),
            'policy' => self::READ,
        ), function ( $service, array $a ) {
            return $service->validate( $a['spec'], isset( $a['layout'] ) ? $a['layout'] : null );
        } );

        $this->tool( $registry, $factory, array(
            'name' => 'layouts_history', 'title' => 'Change history of a layout',
            'description' => 'The changes of a layout made through specs (and its publishes), newest first, with who, through which channel, and whether an undo or redo is possible.',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'required' => array( 'layout' ), 'properties' => array(
                'layout' => $layout, 'limit' => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 200, 'default' => 20 ),
            ) ),
            'policy' => self::READ,
        ), function ( $service, array $a ) {
            return $service->history( $a['layout'], isset( $a['limit'] ) ? (int)$a['limit'] : 20 );
        } );

        $this->tool( $registry, $factory, array(
            'name' => 'layouts_plan', 'title' => 'Plan a layout spec against the installation',
            'description' => 'What applying a spec would do, without writing: whether the layout would be created or its draft changed, and the diff (layout fields, zones, block by block add/remove/change). Without layout, the spec\'s layout.identifier decides. Needs the right to change layouts, like layouts_apply.',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'required' => array( 'spec' ), 'properties' => array(
                'spec' => $spec, 'layout' => $layout,
            ) ),
            'policy' => self::EDIT,
        ), function ( $service, array $a ) {
            return self::applyCall( $service, $a, true );
        } );

        // ---- writes
        $this->tool( $registry, $factory, array(
            'name' => 'layouts_apply', 'title' => 'Apply a layout spec to a draft',
            'description' => 'Writes a spec to the DRAFT of a layout (made from the published layout when there is none), or creates the layout as a draft when it does not exist. The zones the spec lists get exactly what it says; the others keep what they hold. Nothing goes live: publish with layouts_publish after review. A dry run by default (dry_run: true answers the diff); dry_run: false writes. Idempotent: the same spec twice changes nothing the second time.',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'required' => array( 'spec' ), 'properties' => array(
                'spec' => $spec, 'layout' => $layout, 'dry_run' => $dryRun, 'base_fingerprint' => $base, 'idempotency_key' => $key,
            ) ),
            'policy' => self::EDIT, 'write' => true, 'destructive' => false, 'idempotent' => true,
        ), function ( $service, array $a ) {
            return self::applyCall( $service, $a, self::isDryRun( $a ) );
        }, function ( $service, array $a ) {
            $r = self::applyCall( $service, $a, true );
            $effects = self::isDryRun( $a ) ? array( 'none: this call is a dry run (dry_run is true); nothing is written' )
                : array( 'the draft of "' . $r['layout'] . '" is ' . ( !empty( $r['create'] ) ? 'created' : 'changed' ) . '; nothing goes live until it is published',
                         'the change is recorded in the layout\'s history (undo with layouts_undo) and audited' );
            return array( 'changes' => self::diffChanges( $r ), 'state' => array( 'fingerprint' => isset( $r['fingerprint'] ) ? $r['fingerprint'] : '' ), 'effects' => $effects );
        } );

        $this->tool( $registry, $factory, array(
            'name' => 'layouts_publish', 'title' => 'Publish a layout draft',
            'description' => 'Publishes the draft of a layout: what it holds goes live on every page the layout is shown on (a shared layout: on every layout that links it). Make the dry run first (the default): it answers what would go live and the draft\'s fingerprint. Then call again with dry_run: false and that fingerprint as base_fingerprint; a draft changed since is refused.',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'required' => array( 'layout' ), 'properties' => array(
                'layout' => $layout, 'dry_run' => $dryRun,
                'base_fingerprint' => array( 'description' => 'Required when dry_run is false: the fingerprint of the reviewed draft (from the dry run).' ) + $base,
                'idempotency_key' => $key,
            ) ),
            'policy' => self::EDIT, 'write' => true, 'destructive' => true, 'idempotent' => true,
        ), function ( $service, array $a ) {
            $dry = self::isDryRun( $a );
            if ( !$dry && empty( $a['base_fingerprint'] ) )
                throw new tronToolError( 'Give base_fingerprint (from the dry run) to publish: only a reviewed draft is published.' );
            return $service->publish( $a['layout'], self::changeOptions( $a, $dry ) );
        }, function ( $service, array $a ) {
            $r = self::call( $service->publish( $a['layout'], self::changeOptions( $a, true ) ) );
            return array( 'changes' => self::diffChanges( $r ), 'state' => array( 'fingerprint' => $r['fingerprint'] ),
                          'effects' => self::isDryRun( $a ) ? array( 'none: this call is a dry run (dry_run is true); nothing is published' ) : $r['effects'] );
        } );

        $this->tool( $registry, $factory, array(
            'name' => 'layouts_rule_set', 'title' => 'Set a layout rule (disabled)',
            'description' => 'Creates a rule that gives pages a layout, or changes a disabled rule (id). Rules made here are always disabled: a person enables them in the layout editor, because an enabled rule changes the site at once. rule: { "id"?, "targets": [ { "type": "path_prefix", "value": "/spring" } ], "conditions": [], "priority"? }. A dry run by default.',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'required' => array( 'layout', 'rule' ), 'properties' => array(
                'layout' => $layout, 'rule' => array( 'type' => 'object' ), 'dry_run' => $dryRun,
            ) ),
            'policy' => self::EDIT, 'write' => true, 'destructive' => false, 'idempotent' => false,
        ), function ( $service, array $a ) {
            if ( isset( $a['rule']['enabled'] ) && $a['rule']['enabled'] !== false )
                throw new tronToolError( 'Rules set through tron stay disabled; leave "enabled" out or false and enable the rule in the layout editor.' );
            return $service->setRule( $a['layout'], $a['rule'], array( 'dry_run' => self::isDryRun( $a ) ) );
        }, function ( $service, array $a ) {
            $r = self::call( $service->setRule( $a['layout'], $a['rule'], array( 'dry_run' => true ) ) );
            return array( 'changes' => array( array( 'kind' => 'rule', 'target' => 'layout ' . $r['layout'], 'field' => isset( $a['rule']['id'] ) ? 'rule ' . (int)$a['rule']['id'] : 'new rule', 'from' => null, 'to' => $r['rule'] ) ),
                          'state' => array( 'rule' => $r['rule'] ),
                          'effects' => self::isDryRun( $a ) ? array( 'none: this call is a dry run' ) : array( 'a disabled rule is stored; it changes nothing on the site until enabled in the layout editor' ) );
        } );

        $this->tool( $registry, $factory, array(
            'name' => 'layouts_undo', 'title' => 'Undo or redo a draft change',
            'description' => 'Undoes the latest change of a layout\'s draft made through specs, or redoes the latest undo (action: redo). Refused (conflict) while the draft holds edits made after that change; nothing before a publish is undone. A dry run by default: it answers which history entry would be undone.',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'required' => array( 'layout' ), 'properties' => array(
                'layout' => $layout, 'action' => array( 'type' => 'string', 'enum' => array( 'undo', 'redo' ), 'default' => 'undo' ), 'dry_run' => $dryRun,
            ) ),
            'policy' => self::EDIT, 'write' => true, 'destructive' => false, 'idempotent' => false,
        ), function ( $service, array $a ) {
            $action = isset( $a['action'] ) && $a['action'] === 'redo' ? 'redo' : 'undo';
            if ( self::isDryRun( $a ) )
                return self::undoPreview( $service, $a['layout'], $action );
            return $action === 'redo' ? $service->redo( $a['layout'] ) : $service->undo( $a['layout'] );
        }, function ( $service, array $a ) {
            $action = isset( $a['action'] ) && $a['action'] === 'redo' ? 'redo' : 'undo';
            $p = self::call( self::undoPreview( $service, $a['layout'], $action ) );
            return array( 'changes' => array( array( 'kind' => $action, 'target' => 'layout ' . $p['layout'], 'field' => 'history ' . $p['entry']['id'], 'from' => null, 'to' => $p['entry']['operation'] ) ),
                          'state' => array( 'entry' => $p['entry']['id'], 'revision' => $p['entry']['revision'] ),
                          'effects' => self::isDryRun( $a ) ? array( 'none: this call is a dry run' ) : array( 'the draft gets back what it held before history entry ' . $p['entry']['id'] ) );
        } );

        $this->contentTools( $registry, $env );
    }

    /**
     * The content tools, over expLayoutsCoreContentService ("layouts.content": a callable int $userId => service).
     */
    private function contentTools( tronRegistry $registry, tronEnvironment $env ): void
    {
        $factory = $env->has( 'layouts.content' ) ? $env->get( 'layouts.content' ) : null;
        if ( $factory === null && class_exists( 'expLayoutsCoreContentService' ) && class_exists( 'eZUser' ) )
            $factory = array( __CLASS__, 'kernelContentService' );
        if ( !is_callable( $factory ) )
        {
            foreach ( array( 'layouts_content_put', 'layouts_content_publish' ) as $name )
                $registry->unavailable( $name, 'needs explayouts_core with the content service and the Exponential kernel' );
            return;
        }
        $dryRun = array( 'type' => 'boolean', 'default' => true, 'description' => 'true (the default): answer what would change and write nothing. false: write it.' );
        $ref = array(
            'node_id' => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 2147483647 ),
            'object_id' => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 2147483647 ),
            'remote_id' => array( 'type' => 'string', 'pattern' => '^[A-Za-z0-9_.:\\-]{1,100}$' ),
        );
        $refOf = function ( array $a ) {
            if ( isset( $a['remote_id'] ) )
                return array( 'remote_id' => (string)$a['remote_id'] );
            if ( isset( $a['object_id'] ) )
                return array( 'object_id' => (int)$a['object_id'] );
            if ( isset( $a['node_id'] ) )
                return (int)$a['node_id'];
            throw new tronToolError( 'Name the content: remote_id, object_id or node_id.' );
        };

        $this->tool( $registry, $factory, array(
            'name' => 'layouts_content_classes', 'title' => 'Content classes and their fields',
            'description' => 'The fields of content classes as layouts_content_put takes them: datatype, required, length, selection options, and whether the field can be written (supported).',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'required' => array( 'classes' ), 'properties' => array(
                'classes' => array( 'type' => 'array', 'minItems' => 1, 'maxItems' => 50, 'items' => array( 'type' => 'string', 'pattern' => '^[A-Za-z0-9_]{1,100}$' ) ),
            ) ),
            'policy' => array( 'content', 'read' ), 'limitedOk' => true,
        ), function ( $service, array $a ) {
            return $service->classCatalog( $a['classes'] );
        } );

        $this->tool( $registry, $factory, array(
            'name' => 'layouts_content_get', 'title' => 'Read content as layouts_content_put takes it',
            'description' => 'One content object: class, remote id, parent, version and fields as text (rich text as HTML), in the form layouts_content_put takes. By remote_id, object_id or node_id; version: current (your open draft when there is one, else published), draft or published. Content you may not read answers like missing content.',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'properties' => $ref + array(
                'version' => array( 'type' => 'string', 'enum' => array( 'current', 'draft', 'published' ), 'default' => 'current' ),
            ) ),
            'policy' => array( 'content', 'read' ), 'limitedOk' => true,
        ), function ( $service, array $a ) use ( $refOf ) {
            return $service->read( $refOf( $a ), array( 'version' => isset( $a['version'] ) ? $a['version'] : 'current' ) );
        } );

        $this->tool( $registry, $factory, array(
            'name' => 'layouts_content_put', 'title' => 'Create or change content as a draft',
            'description' => 'Creates a content object as a DRAFT under a parent, or changes an object as a new draft (your open draft is changed in place), addressed by its remote_id. Nothing goes live until layouts_content_publish. item: { "remote_id": "spring:about", "class": "folder", "parent_node_id": 2 (or "parent_remote_id" of published content), "fields": { "name": "About us" }, "language"? }. Rich text fields take HTML (paragraphs, headings, lists, links, emphasis, tables). A dry run by default; values the object holds already change nothing.',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'required' => array( 'item' ), 'properties' => array(
                'item' => array( 'type' => 'object' ), 'dry_run' => $dryRun,
            ) ),
            'policy' => array( 'content', 'edit' ), 'limitedOk' => true, 'write' => true, 'destructive' => false, 'idempotent' => true,
        ), function ( $service, array $a ) {
            return $service->put( $a['item'], array( 'dry_run' => self::isDryRun( $a ) ) );
        }, function ( $service, array $a ) {
            $r = self::call( $service->put( $a['item'], array( 'dry_run' => true ) ) );
            $changes = array();
            foreach ( $r['diff'] as $c )
                $changes[] = array( 'kind' => 'field', 'target' => 'content ' . $r['remote_id'], 'field' => $c['field'], 'from' => $c['from'], 'to' => $c['to'] );
            return array( 'changes' => $changes,
                          'state' => array( 'action' => $r['action'], 'object_id' => $r['object_id'], 'version' => $r['version'] ),
                          'effects' => self::isDryRun( $a ) ? array( 'none: this call is a dry run (dry_run is true); nothing is written' )
                              : array( $r['action'] === 'unchanged' ? 'nothing: the content holds these values' : 'a draft of "' . $r['remote_id'] . '" is ' . ( $r['action'] === 'created' ? 'created' : 'written' ) . '; nothing goes live until it is published' ) );
        } );

        $this->tool( $registry, $factory, array(
            'name' => 'layouts_content_publish', 'title' => 'Publish a content draft',
            'description' => 'Publishes your draft of a content object through the normal publish operation: it goes live, or waits for approval when an approval workflow holds it (status pending). By remote_id, object_id; version: the draft (default: your newest). A dry run by default.',
            'inputSchema' => array( 'type' => 'object', 'additionalProperties' => false, 'properties' => array(
                'remote_id' => $ref['remote_id'], 'object_id' => $ref['object_id'],
                'version' => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 100000 ), 'dry_run' => $dryRun,
            ) ),
            'policy' => array( 'content', 'edit' ), 'limitedOk' => true, 'write' => true, 'destructive' => true, 'idempotent' => true,
        ), function ( $service, array $a ) use ( $refOf ) {
            $options = array( 'dry_run' => self::isDryRun( $a ) );
            if ( isset( $a['version'] ) )
                $options['version'] = (int)$a['version'];
            return $service->publish( $refOf( $a ), $options );
        }, function ( $service, array $a ) use ( $refOf ) {
            $options = array( 'dry_run' => true );
            if ( isset( $a['version'] ) )
                $options['version'] = (int)$a['version'];
            $r = self::call( $service->publish( $refOf( $a ), $options ) );
            return array( 'changes' => empty( $r['unchanged'] ) ? array( array( 'kind' => 'publish', 'target' => 'content ' . $r['remote_id'], 'field' => 'version', 'from' => null, 'to' => $r['version'] ) ) : array(),
                          'state' => array( 'object_id' => $r['object_id'], 'version' => $r['version'] ),
                          'effects' => self::isDryRun( $a ) ? array( 'none: this call is a dry run' ) : ( isset( $r['effects'] ) ? $r['effects'] : array() ) );
        } );
    }

    /**
     * The content service of the kernel for a user.
     *
     * @return expLayoutsCoreContentService|null
     */
    public static function kernelContentService( int $userId )
    {
        $user = eZUser::fetch( $userId );
        if ( !$user instanceof eZUser || !$user->isEnabled() )
            return null;
        return new expLayoutsCoreContentService( array( 'user' => $user, 'channel' => 'tron' ) );
    }

    /**
     * Registers one tool: $run( $service, $args ) gives the service's answer, which becomes the tool's answer (an
     * answer with ok false becomes a tool error with its code and errors); $plan( $service, $args ) the computed plan.
     */
    private function tool( tronRegistry $registry, $factory, array $d, callable $run, ?callable $plan = null ): void
    {
        $d['handler'] = function ( array $a, tronCallContext $ctx ) use ( $factory, $run ) {
            return self::call( self::withService( $factory, $ctx->principal->userId, $run, $a ) );
        };
        if ( $plan !== null )
            $d['plan'] = function ( array $a, tronCallContext $ctx ) use ( $factory, $plan ) {
                return self::withService( $factory, $ctx->principal->userId, $plan, $a );
            };
        $d['outputSchema'] = array( 'type' => 'object', 'required' => array( 'ok' ), 'properties' => array( 'ok' => array( 'type' => 'boolean' ) ) );
        $registry->tool( tronTool::define( $d ) );
    }

    private static function withService( $factory, int $userId, callable $fn, array $a )
    {
        $service = call_user_func( $factory, $userId );
        if ( !is_object( $service ) )
            throw new tronToolError( 'There is no user ' . $userId . ' to run as.' );
        if ( $service instanceof expLayoutsCoreTronUserScope )
            return $service->run( function ( $inner ) use ( $fn, $a ) { return $fn( $inner, $a ); } );
        return $fn( $service, $a );
    }

    /**
     * The service's answer as the tool's answer; a refusal or failure as a tool error the agent can act on.
     */
    public static function call( $result )
    {
        if ( !is_array( $result ) )
            throw new RuntimeException( 'The layout service gave no answer.' );
        if ( !empty( $result['ok'] ) )
            return $result;
        $code = isset( $result['error']['code'] ) ? (string)$result['error']['code'] : 'failed';
        $message = isset( $result['error']['message'] ) ? (string)$result['error']['message'] : 'The layout service refused the call.';
        $details = array( 'code' => $code );
        foreach ( array( 'errors', 'warnings', 'fingerprint' ) as $key )
            if ( isset( $result[$key] ) )
                $details[$key] = $result[$key];
        throw new tronToolError( $code . ': ' . $message, $details );
    }

    public static function isDryRun( array $a ): bool
    {
        return !array_key_exists( 'dry_run', $a ) || $a['dry_run'] !== false;
    }

    private static function changeOptions( array $a, bool $dry ): array
    {
        $o = array( 'dry_run' => $dry );
        if ( !empty( $a['base_fingerprint'] ) )
            $o['base_fingerprint'] = (string)$a['base_fingerprint'];
        if ( !empty( $a['idempotency_key'] ) )
            $o['idempotency_key'] = (string)$a['idempotency_key'];
        return $o;
    }

    private static function applyCall( $service, array $a, bool $dry )
    {
        $options = self::changeOptions( $a, $dry );
        if ( isset( $a['layout'] ) && $a['layout'] !== '' )
            return $service->applySpec( $a['layout'], $a['spec'], $options );
        return $service->putSpec( $a['spec'], $options );
    }

    /**
     * What an undo or redo would revert, from the history: the entry, or a refusal like the service's.
     */
    private static function undoPreview( $service, $layout, string $action ): array
    {
        $h = $service->history( $layout, 50 );
        if ( empty( $h['ok'] ) )
            return $h;
        if ( empty( $h[$action === 'redo' ? 'can_redo' : 'can_undo'] ) )
            return array( 'ok' => false, 'error' => array( 'code' => 'nothing_to_undo', 'message' => 'There is nothing to ' . $action . ' for "' . $h['layout'] . '".' ) );
        $entry = null;
        foreach ( $h['history'] as $row )
        {
            $operation = isset( $row['operation'] ) ? (string)$row['operation'] : '';
            if ( strpos( $operation, 'rule.' ) === 0 || !empty( $row['reverted_by'] ) )
                continue;
            if ( ( $action === 'undo' && $operation !== 'undo' ) || ( $action === 'redo' && $operation === 'undo' ) )
            {
                $entry = $row;
                break;
            }
        }
        if ( $entry === null )
            return array( 'ok' => false, 'error' => array( 'code' => 'nothing_to_undo', 'message' => 'There is nothing to ' . $action . '.' ) );
        return array( 'ok' => true, 'dry_run' => true, 'layout' => $h['layout'], 'action' => $action,
                      'entry' => array( 'id' => (int)$entry['id'], 'revision' => isset( $entry['revision'] ) ? (int)$entry['revision'] : 0,
                                        'operation' => isset( $entry['operation'] ) ? (string)$entry['operation'] : '' ) );
    }

    /**
     * The diff of a service answer as tron plan changes.
     */
    public static function diffChanges( array $r ): array
    {
        $changes = array();
        if ( !isset( $r['diff'] ) || !is_array( $r['diff'] ) )
            return $changes;
        $target = 'layout ' . ( isset( $r['layout'] ) ? $r['layout'] : '' );
        foreach ( isset( $r['diff']['layout'] ) ? $r['diff']['layout'] : array() as $c )
            $changes[] = array( 'kind' => 'layout', 'target' => $target, 'field' => $c['field'], 'from' => $c['from'], 'to' => $c['to'] );
        foreach ( isset( $r['diff']['zones'] ) ? $r['diff']['zones'] : array() as $zone => $z )
        {
            if ( isset( $z['link'] ) )
                $changes[] = array( 'kind' => 'zone', 'target' => $target, 'field' => $zone . '.link', 'from' => $z['link']['from'], 'to' => $z['link']['to'] );
            foreach ( $z['blocks'] as $b )
            {
                if ( $b['op'] === 'keep' )
                    continue;
                $changes[] = array( 'kind' => 'block', 'target' => $target, 'field' => $zone . '/' . ( $b['op'] === 'remove' ? $b['from'] : $b['to'] ),
                                    'op' => $b['op'], 'type' => $b['type'], 'from' => $b['op'] === 'add' ? null : $b['from'],
                                    'to' => $b['op'] === 'remove' ? null : ( isset( $b['changes'] ) ? $b['changes'] : $b['type'] ) );
            }
        }
        return $changes;
    }

    /**
     * The service of the kernel for a user: the spec service running as that user, with the user as the current user
     * of the request while it runs (the content checks of a spec ask the current user), put back afterwards.
     *
     * @return expLayoutsCoreTronUserScope|null
     */
    public static function kernelService( int $userId )
    {
        $user = eZUser::fetch( $userId );
        if ( !$user instanceof eZUser || !$user->isEnabled() )
            return null;
        return new expLayoutsCoreTronUserScope( $user, new expLayoutsCoreSpecService( array( 'user' => $user, 'channel' => 'tron' ) ) );
    }
}

/**
 * A service that runs with its user as the current user of the request (only in the user instance cache, never in
 * the session), restored afterwards.
 */
final class expLayoutsCoreTronUserScope
{
    private $user;
    private $service;

    public function __construct( $user, $service )
    {
        $this->user = $user;
        $this->service = $service;
    }

    public function run( callable $fn )
    {
        $had = array_key_exists( 'eZUserGlobalInstance_', $GLOBALS );
        $before = $had ? $GLOBALS['eZUserGlobalInstance_'] : null;
        $GLOBALS['eZUserGlobalInstance_'] = $this->user;
        try
        {
            return $fn( $this->service );
        }
        finally
        {
            if ( $had )
                $GLOBALS['eZUserGlobalInstance_'] = $before;
            else
                unset( $GLOBALS['eZUserGlobalInstance_'] );
        }
    }
}
