<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package explayouts_core
 */

namespace Exponential\Command\Extension\ExplayoutsCore
{

/**
 * The exp:layouts:* commands: the layout spec service (expLayoutsCoreSpecService) on the console. One class per
 * command below; this base reads the common options, runs the service and prints its answer.
 *
 * Signed in with --login, the user needs explayouts_ui_api/read (reads) or explayouts_ui_api/edit (changes); without
 * it the shell account is trusted, as for every console command. Every change is recorded with the channel "cli".
 *
 * Exit codes: 0 done, 1 refused or failed, 3 conflict (another change came first: read again and retry).
 */
abstract class LayoutsSpecCommand extends \Exponential\Runnable\Command
{
    /** The first line of the help and the usage lines. */
    abstract protected function usage();

    /** Option config, argument config and option help of startup(). */
    abstract protected function optionConfig();

    /** The work: returns the service's answer. */
    abstract protected function execute( \expLayoutsCoreSpecService $service, array $options, array $arguments );

    public function run()
    {
        $this->script( array( 'description' => $this->usage(), 'use-session' => false, 'use-modules' => true, 'use-extensions' => true ) );
        list( $config, $argumentConfig, $help ) = $this->optionConfig();
        $options = $this->startup( '[json]' . $config, $argumentConfig, array( 'json' => 'Print the answer as JSON' ) + $help );
        $arguments = isset( $options['arguments'] ) ? array_values( (array)$options['arguments'] ) : array();

        // signed in with --login: that user's policies; otherwise the shell account (anonymous here) is trusted
        $user = \eZUser::currentUser();
        $signedIn = $user && $user->isRegistered() && (int)$user->attribute( 'contentobject_id' ) > 0;
        $service = new \expLayoutsCoreSpecService( array(
            'channel' => 'cli',
            'user' => $signedIn ? $user : null,
            'trusted' => !$signedIn,
        ) );
        $result = $this->execute( $service, $options, $arguments );
        $code = $this->report( $result, !empty( $options['json'] ) );
        $this->shutdown( $code );
        return $code;
    }

    protected function json( $data )
    {
        $this->cli()->output( json_encode( $data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) );
    }

    /**
     * Prints an answer; returns the exit code.
     */
    protected function report( array $result, $json )
    {
        if ( $json )
            $this->json( $result );
        else
            $this->text( $result );
        if ( !empty( $result['ok'] ) )
            return 0;
        return isset( $result['error']['code'] ) && $result['error']['code'] === 'conflict' ? 3 : 1;
    }

    protected function text( array $result )
    {
        $cli = $this->cli();
        if ( empty( $result['ok'] ) )
        {
            $cli->error( ( isset( $result['error']['code'] ) ? $result['error']['code'] . ': ' : '' ) . ( isset( $result['error']['message'] ) ? $result['error']['message'] : 'failed' ) );
            foreach ( isset( $result['errors'] ) ? (array)$result['errors'] : array() as $error )
                $cli->error( '  ' . $error['code'] . ' at ' . ( $error['path'] === '' ? '/' : $error['path'] ) . ': ' . $error['message'] );
            return;
        }
        foreach ( isset( $result['warnings'] ) ? (array)$result['warnings'] : array() as $warning )
            $cli->warning( $warning['code'] . ( $warning['path'] !== '' ? ' at ' . $warning['path'] : '' ) . ': ' . $warning['message'] );
        $this->textBody( $result );
    }

    /**
     * The text of a successful answer; the default suits every change.
     */
    protected function textBody( array $result )
    {
        $cli = $this->cli();
        if ( !empty( $result['dry_run'] ) )
        {
            $cli->output( 'Dry run: the spec is valid; nothing was written. ' . self::counts( $result ) );
            $this->diffLines( $result );
            return;
        }
        if ( !empty( $result['unchanged'] ) )
        {
            $cli->output( 'Nothing to change: the draft of "' . $result['layout'] . '" holds this already.' );
            return;
        }
        if ( !empty( $result['replayed'] ) )
        {
            $cli->output( 'Done before (same idempotency key): revision ' . $result['revision'] . ' of "' . $result['layout'] . '".' );
            return;
        }
        $line = 'Changed the draft of "' . $result['layout'] . '"';
        if ( isset( $result['revision'] ) )
            $line .= ', revision ' . $result['revision'] . ' (history ' . $result['history_id'] . ')';
        if ( !empty( $result['draft_created'] ) )
            $line .= '; the draft was made';
        if ( !empty( $result['draft_discarded'] ) )
            $line .= '; the draft was discarded';
        $cli->output( $line . '. It is not published: publish it in the layout editor or with exp:layouts:publish.' );
        if ( isset( $result['counts'] ) )
            $cli->output( self::counts( $result ) );
        $this->diffLines( $result );
    }

    /** The lines of the answer's diff (expLayoutsCoreSpecDiff), when it has one. */
    protected function diffLines( array $result )
    {
        if ( !isset( $result['diff']['lines'] ) )
            return;
        $cli = $this->cli();
        if ( !$result['diff']['lines'] )
            $cli->output( 'No difference.' );
        foreach ( $result['diff']['lines'] as $line )
            $cli->output( '  ' . $line );
    }

    protected static function counts( array $result )
    {
        if ( !isset( $result['counts'] ) )
            return '';
        $c = $result['counts'];
        return $c['zones'] . ' zone(s), ' . $c['blocks'] . ' block(s), ' . $c['collections'] . ' collection(s), ' . $c['items'] . ' item(s).';
    }

    /**
     * A JSON document from a file, or from standard input for "-".
     *
     * @return array|null null after printing the error
     */
    protected function readJson( $file, $what )
    {
        if ( $file === null || $file === '' )
        {
            $this->cli()->error( "Name the $what file (or - for standard input)." );
            return null;
        }
        $text = $file === '-' ? stream_get_contents( STDIN ) : ( is_file( $file ) && is_readable( $file ) ? file_get_contents( $file ) : false );
        if ( $text === false )
        {
            $this->cli()->error( "Cannot read the $what file '$file'." );
            return null;
        }
        $data = \expLayoutsCoreSpecFormat::decode( $text, $error );
        if ( $data === null )
        {
            $this->cli()->error( "The $what file '$file': $error" );
            return null;
        }
        return $data;
    }

    protected static function changeOptions( array $options )
    {
        $out = array();
        if ( !empty( $options['dry-run'] ) )
            $out['dry_run'] = true;
        if ( !empty( $options['base'] ) )
            $out['base_fingerprint'] = (string)$options['base'];
        if ( !empty( $options['key'] ) )
            $out['idempotency_key'] = (string)$options['key'];
        return $out;
    }

    protected static function usageError( $message )
    {
        return array( 'ok' => false, 'error' => array( 'code' => 'invalid_request', 'message' => $message ) );
    }
}

/** exp:layouts:types - layout types, their zones and the shared layouts zones may link to. */
class LayoutsTypes extends LayoutsSpecCommand
{
    protected function usage()
    {
        return "The layout types, their zones and the published shared layouts.\n\n  exp:layouts:types [--json]";
    }

    protected function optionConfig()
    {
        return array( '', '', array() );
    }

    protected function execute( \expLayoutsCoreSpecService $service, array $options, array $arguments )
    {
        return $service->layoutTypes();
    }

    protected function textBody( array $result )
    {
        $cli = $this->cli();
        foreach ( $result['layout_types'] as $type )
            $cli->output( sprintf( '%-24s %-6s %-30s %s%s', $type['identifier'], $type['group'], mb_strimwidth( $type['name'], 0, 30, '...' ),
                implode( ', ', $type['zones'] ), $type['spec_allowed'] ? '' : '  (not through specs)' ) );
        $cli->output( 'Shared layouts: ' . implode( ', ', array_map( function ( $s ) { return $s['identifier'] . ' [' . implode( ',', $s['zones'] ) . ']'; }, $result['shared_layouts'] ) ) );
    }
}

/** exp:layouts:blocks - block definitions with the JSON Schema of their parameters; query types. */
class LayoutsBlocks extends LayoutsSpecCommand
{
    protected function usage()
    {
        return "The block types with the JSON Schema of each (parameters, view types, placeholders, collection), and the query types.\n\n"
             . "  exp:layouts:blocks [<block type> ...] [--group=site|mail|admin] [--queries] [--json]";
    }

    protected function optionConfig()
    {
        return array( '[group:][queries]', '[type*]', array( 'group' => 'Only the blocks offered in layouts of this group', 'queries' => 'The query types of dynamic collections instead' ) );
    }

    protected function execute( \expLayoutsCoreSpecService $service, array $options, array $arguments )
    {
        if ( !empty( $options['queries'] ) )
            return $service->queryTypes();
        return $service->blockDefinitions( $arguments ? $arguments : null, $options['group'] ? (string)$options['group'] : null );
    }

    protected function textBody( array $result )
    {
        $cli = $this->cli();
        if ( isset( $result['queries'] ) )
        {
            foreach ( $result['queries'] as $query )
                $cli->output( sprintf( '%-34s %s', $query['identifier'], implode( ', ', array_keys( $query['parameters'] ) ) ) );
            return;
        }
        foreach ( $result['blocks'] as $block )
        {
            $cli->output( sprintf( '%-26s %-30s %s', $block['identifier'], mb_strimwidth( $block['name'], 0, 30, '...' ), implode( ',', $block['groups'] ) ) );
            $cli->output( '    view types: ' . implode( ', ', $block['view_types'] ) . ( $block['placeholders'] ? '; placeholders: ' . implode( ', ', $block['placeholders'] ) : '' )
                          . ( $block['has_collection'] ? '; collection' : '' ) );
            $cli->output( '    parameters: ' . implode( ', ', array_keys( $block['parameters'] ) ) );
        }
        foreach ( $result['unknown'] as $unknown )
            $cli->warning( "Unknown block type '$unknown'." );
        $cli->output( 'Use --json for the JSON Schemas.' );
    }
}

/** exp:layouts:schema - the JSON Schema of the layout spec document. */
class LayoutsSchema extends LayoutsSpecCommand
{
    protected function usage()
    {
        return "The JSON Schema of the layout spec (format exponential-layouts-spec, version 1).\n\n  exp:layouts:schema";
    }

    protected function optionConfig()
    {
        return array( '', '', array() );
    }

    protected function execute( \expLayoutsCoreSpecService $service, array $options, array $arguments )
    {
        return $service->specSchema();
    }

    protected function textBody( array $result )
    {
        $this->json( $result['schema'] );
    }
}

/** exp:layouts:get - a layout as a spec. */
class LayoutsGet extends LayoutsSpecCommand
{
    protected function usage()
    {
        return "A layout as a spec (its draft when it has one), with its fingerprint and rules; without a layout the list of layouts.\n\n"
             . "  exp:layouts:get [<layout>] [--version=current|draft|published] [--spec] [--json]";
    }

    protected function optionConfig()
    {
        return array( '[version:][spec]', '[layout]', array( 'version' => 'current (default), draft or published', 'spec' => 'Print the spec alone (for exp:layouts:apply)' ) );
    }

    protected function execute( \expLayoutsCoreSpecService $service, array $options, array $arguments )
    {
        if ( !$arguments )
            return $service->listLayouts();
        $result = $service->getLayout( $arguments[0], $options['version'] ? (string)$options['version'] : 'current' );
        if ( $result['ok'] && !empty( $options['spec'] ) )
            $result['spec_only'] = true;
        return $result;
    }

    protected function report( array $result, $json )
    {
        if ( !empty( $result['spec_only'] ) )
        {
            $this->json( $result['spec'] );
            return 0;
        }
        return parent::report( $result, $json );
    }

    protected function textBody( array $result )
    {
        $cli = $this->cli();
        if ( isset( $result['layouts'] ) )
        {
            foreach ( $result['layouts'] as $layout )
                $cli->output( sprintf( '%-36s %-20s %-6s %-9s %-6s %s', $layout['identifier'], $layout['type'], $layout['group'],
                    $layout['is_published'] ? 'published' : '', $layout['has_draft'] ? 'draft' : '', $layout['shared'] ? 'shared' : '' ) );
            $cli->output( count( $result['layouts'] ) . ' layouts.' );
            return;
        }
        $layout = $result['layout'];
        $cli->output( $layout['identifier'] . ' (' . $layout['name'] . '), type ' . $layout['type'] . ', showing the ' . $layout['shown'] . ' version'
                      . ', revision ' . $result['revision'] . ', fingerprint ' . $result['fingerprint'] );
        $this->json( $result['spec'] );
        foreach ( $result['rules'] as $rule )
            $cli->output( 'Rule ' . $rule['id'] . ( $rule['enabled'] ? ' (enabled)' : ' (disabled)' ) . ': ' . implode( ', ', array_map( function ( $t ) { return $t['type'] . '=' . $t['value']; }, $rule['targets'] ) ) );
    }
}

/** exp:layouts:validate - checks a spec, changes nothing. */
class LayoutsValidate extends LayoutsSpecCommand
{
    protected function usage()
    {
        return "Checks a spec against the block types of this installation; changes nothing.\n\n"
             . "  exp:layouts:validate <spec.json|-> [--layout=<layout>] [--json]";
    }

    protected function optionConfig()
    {
        return array( '[layout:]', '[file]', array( 'layout' => 'The layout the spec is for (default: a new layout)' ) );
    }

    protected function execute( \expLayoutsCoreSpecService $service, array $options, array $arguments )
    {
        $spec = $this->readJson( isset( $arguments[0] ) ? $arguments[0] : null, 'spec' );
        if ( $spec === null )
            return self::usageError( 'No spec.' );
        return $service->validate( $spec, $options['layout'] ? (string)$options['layout'] : null );
    }

    protected function textBody( array $result )
    {
        $this->cli()->output( 'The spec is valid. ' . self::counts( $result ) );
    }
}

/** exp:layouts:apply - applies a spec to a layout's draft, or creates a layout as a draft. */
class LayoutsApply extends LayoutsSpecCommand
{
    protected function usage()
    {
        return "Applies a spec to the draft of a layout (the zones it lists get what it says; the draft is made when there is none), "
             . "or creates a layout as a draft with --create. Never publishes.\n\n"
             . "  exp:layouts:apply <layout> <spec.json|-> [--dry-run] [--base=<fingerprint>] [--key=<idempotency key>] [--json]\n"
             . "  exp:layouts:apply --create <spec.json|-> [--dry-run] [--json]";
    }

    protected function optionConfig()
    {
        return array( '[create][dry-run][base:][key:]', '[layout][file]', array(
            'create' => 'Create the layout of the spec (layout.identifier, layout.type) as a draft',
            'dry-run' => 'Check and show what would be written; write nothing',
            'base' => 'Refuse (conflict) unless the layout still has this fingerprint (exp:layouts:get shows it)',
            'key' => 'An idempotency key: the same change sent again with it is done once' ) );
    }

    protected function execute( \expLayoutsCoreSpecService $service, array $options, array $arguments )
    {
        if ( !empty( $options['create'] ) )
        {
            $spec = $this->readJson( isset( $arguments[0] ) ? $arguments[0] : null, 'spec' );
            return $spec === null ? self::usageError( 'No spec.' ) : $service->createLayout( $spec, self::changeOptions( $options ) );
        }
        if ( count( $arguments ) < 2 )
            return self::usageError( 'Give the layout and the spec file: exp:layouts:apply <layout> <spec.json>.' );
        $spec = $this->readJson( $arguments[1], 'spec' );
        return $spec === null ? self::usageError( 'No spec.' ) : $service->applySpec( $arguments[0], $spec, self::changeOptions( $options ) );
    }
}

/** exp:layouts:draft - makes the draft of a published layout. */
class LayoutsDraft extends LayoutsSpecCommand
{
    protected function usage()
    {
        return "Makes the draft of a published layout (a layout that has one keeps it).\n\n  exp:layouts:draft <layout> [--json]";
    }

    protected function optionConfig()
    {
        return array( '', '[layout]', array() );
    }

    protected function execute( \expLayoutsCoreSpecService $service, array $options, array $arguments )
    {
        return $arguments ? $service->createDraft( $arguments[0] ) : self::usageError( 'Give the layout.' );
    }
}

/** exp:layouts:publish - publishes the draft of a layout. */
class LayoutsPublish extends LayoutsSpecCommand
{
    protected function usage()
    {
        return "Publishes the draft of a layout: what it holds goes live. Shows what would go live with --dry-run first; "
             . "--base publishes only the draft that was reviewed.\n\n"
             . "  exp:layouts:publish <layout> [--dry-run] [--base=<fingerprint>] [--key=<idempotency key>] [--json]";
    }

    protected function optionConfig()
    {
        return array( '[dry-run][base:][key:]', '[layout]', array(
            'dry-run' => 'Show what would go live; publish nothing',
            'base' => 'Refuse (conflict) unless the draft still has this fingerprint (the dry run shows it)',
            'key' => 'An idempotency key: the same publish sent again with it is done once' ) );
    }

    protected function execute( \expLayoutsCoreSpecService $service, array $options, array $arguments )
    {
        return $arguments ? $service->publish( $arguments[0], self::changeOptions( $options ) ) : self::usageError( 'Give the layout.' );
    }

    protected function textBody( array $result )
    {
        $cli = $this->cli();
        if ( !empty( $result['dry_run'] ) )
        {
            $cli->output( 'Dry run: publishing "' . $result['layout'] . '" (draft fingerprint ' . $result['fingerprint'] . ') would make these changes live; nothing was published.' );
            $this->diffLines( $result );
            foreach ( $result['effects'] as $effect )
                $cli->output( '  effect: ' . $effect );
            return;
        }
        if ( !empty( $result['unchanged'] ) )
        {
            $cli->output( '"' . $result['layout'] . '" is published already; nothing to do.' );
            return;
        }
        if ( !empty( $result['replayed'] ) )
        {
            $cli->output( 'Done before (same idempotency key): revision ' . $result['revision'] . ' of "' . $result['layout'] . '".' );
            return;
        }
        $cli->output( 'Published "' . $result['layout'] . '", revision ' . $result['revision'] . ' (history ' . $result['history_id'] . ').' );
        $this->diffLines( $result );
    }
}

/** exp:layouts:block - adds, changes, moves or removes one block of a layout's draft. */
class LayoutsBlock extends LayoutsSpecCommand
{
    protected function usage()
    {
        return "Adds, changes, moves or removes one block of a layout's draft. A path is zone/index (main/0 is the first block of main), "
             . "zone/index/placeholder/index for a block in a container; an index past the end appends.\n\n"
             . "  exp:layouts:block add <layout> <path> <block.json|-> [--dry-run]\n"
             . "  exp:layouts:block update <layout> <path> <changes.json|-> [--dry-run]   (name, view_type, item_view_type, parameters, collection)\n"
             . "  exp:layouts:block collection <layout> <path> <collection.json|-> [--dry-run]\n"
             . "  exp:layouts:block move <layout> <from path> <to path> [--dry-run]\n"
             . "  exp:layouts:block remove <layout> <path> [--dry-run]";
    }

    protected function optionConfig()
    {
        return array( '[dry-run][base:][key:]', '[action][layout][path][more]', array(
            'dry-run' => 'Check and show; write nothing', 'base' => 'Refuse unless the layout still has this fingerprint', 'key' => 'An idempotency key' ) );
    }

    protected function execute( \expLayoutsCoreSpecService $service, array $options, array $arguments )
    {
        if ( count( $arguments ) < 3 )
            return self::usageError( 'Give the action, the layout and the path (--help).' );
        list( $action, $layout, $path ) = $arguments;
        $more = isset( $arguments[3] ) ? $arguments[3] : null;
        $change = self::changeOptions( $options );
        switch ( $action )
        {
            case 'add':
            case 'update':
            case 'collection':
                $data = $this->readJson( $more, $action === 'add' ? 'block' : ( $action === 'update' ? 'changes' : 'collection' ) );
                if ( $data === null )
                    return self::usageError( 'No JSON given.' );
                if ( $action === 'add' )
                    return $service->addBlock( $layout, $path, $data, $change );
                if ( $action === 'update' )
                    return $service->updateBlock( $layout, $path, $data, $change );
                return $service->setCollection( $layout, $path, $data, $change );
            case 'move':
                return $more === null ? self::usageError( 'Give the path to move to.' ) : $service->moveBlock( $layout, $path, $more, $change );
            case 'remove':
                return $service->removeBlock( $layout, $path, $change );
        }
        return self::usageError( "Unknown action '$action': add, update, collection, move or remove." );
    }
}

/** exp:layouts:rule - lists or sets the rules (which pages get the layout). */
class LayoutsRule extends LayoutsSpecCommand
{
    protected function usage()
    {
        return "Lists the rules of a layout, or creates or changes one from a JSON object "
             . "{ \"id\": <rule to change>, \"targets\": [{\"type\": \"subtree\", \"value\": \"2\"}], \"conditions\": [...], \"priority\": 10, \"enabled\": false }. "
             . "A rule is made disabled; --live may enable it or change an enabled one (that changes the site at once).\n\n"
             . "  exp:layouts:rule list <layout> [--json]\n"
             . "  exp:layouts:rule set <layout> <rule.json|-> [--live] [--dry-run] [--json]";
    }

    protected function optionConfig()
    {
        return array( '[live][dry-run]', '[action][layout][file]', array( 'live' => 'Allow enabling a rule or changing an enabled one', 'dry-run' => 'Check; write nothing' ) );
    }

    protected function execute( \expLayoutsCoreSpecService $service, array $options, array $arguments )
    {
        if ( count( $arguments ) < 2 )
            return self::usageError( 'Give list or set, and the layout.' );
        if ( $arguments[0] === 'list' )
            return $service->listRules( $arguments[1] );
        if ( $arguments[0] !== 'set' )
            return self::usageError( "Unknown action '{$arguments[0]}': list or set." );
        $rule = $this->readJson( isset( $arguments[2] ) ? $arguments[2] : null, 'rule' );
        if ( $rule === null )
            return self::usageError( 'No rule.' );
        return $service->setRule( $arguments[1], $rule, array( 'allow_live' => !empty( $options['live'] ), 'dry_run' => !empty( $options['dry-run'] ) ) );
    }

    protected function textBody( array $result )
    {
        $cli = $this->cli();
        if ( !empty( $result['dry_run'] ) )
        {
            $cli->output( 'Dry run: the rule is valid; nothing was written.' );
            return;
        }
        $rules = isset( $result['rules'] ) ? $result['rules'] : array( $result['rule'] );
        foreach ( $rules as $rule )
            $cli->output( 'Rule ' . $rule['id'] . ', priority ' . $rule['priority'] . ( $rule['enabled'] ? ', enabled' : ', disabled' ) . ': '
                          . implode( ', ', array_map( function ( $t ) { return $t['type'] . '=' . $t['value']; }, $rule['targets'] ) )
                          . ( $rule['conditions'] ? ' if ' . implode( ', ', array_map( function ( $c ) { return $c['type'] . '=' . $c['value']; }, $rule['conditions'] ) ) : '' ) );
    }
}

/** exp:layouts:history - the changes made to a layout through specs. */
class LayoutsHistory extends LayoutsSpecCommand
{
    protected function usage()
    {
        return "The changes made to a layout through specs, newest first.\n\n  exp:layouts:history <layout> [--limit=50] [--json]";
    }

    protected function optionConfig()
    {
        return array( '[limit:]', '[layout]', array( 'limit' => 'How many entries (default 50)' ) );
    }

    protected function execute( \expLayoutsCoreSpecService $service, array $options, array $arguments )
    {
        return $arguments ? $service->history( $arguments[0], $options['limit'] ? (int)$options['limit'] : 50 ) : self::usageError( 'Give the layout.' );
    }

    protected function textBody( array $result )
    {
        $cli = $this->cli();
        foreach ( $result['history'] as $entry )
            $cli->output( sprintf( '%6d  rev %-4d %-13s %-6s user %-6d %s%s', $entry['id'], $entry['revision'], $entry['operation'], $entry['channel'],
                $entry['user_id'], date( 'Y-m-d H:i:s', $entry['created'] ), $entry['reverted_by'] ? '  (undone by ' . $entry['reverted_by'] . ')' : '' ) );
        $cli->output( ( $result['can_undo'] ? 'undo possible' : 'nothing to undo' ) . ', ' . ( $result['can_redo'] ? 'redo possible' : 'nothing to redo' ) . '.' );
    }
}

/** exp:layouts:revert - undo, redo, or undo one change of the history. */
class LayoutsRevert extends LayoutsSpecCommand
{
    protected function usage()
    {
        return "Undoes the last change of a layout's draft, redoes the last undo, or undoes one change by its history id. "
             . "Refused (conflict) when the draft was changed after it, unless --force.\n\n"
             . "  exp:layouts:revert <layout> undo|redo|<history id> [--force] [--live] [--json]";
    }

    protected function optionConfig()
    {
        return array( '[force][live]', '[layout][what]', array( 'force' => 'Undo although the draft was changed after the change', 'live' => 'Allow undoing a change of an enabled rule' ) );
    }

    protected function execute( \expLayoutsCoreSpecService $service, array $options, array $arguments )
    {
        if ( count( $arguments ) < 2 )
            return self::usageError( 'Give the layout and undo, redo or a history id.' );
        $change = array( 'force' => !empty( $options['force'] ), 'allow_live' => !empty( $options['live'] ) );
        if ( $arguments[1] === 'undo' )
            return $service->undo( $arguments[0], $change );
        if ( $arguments[1] === 'redo' )
            return $service->redo( $arguments[0], $change );
        if ( ctype_digit( (string)$arguments[1] ) )
            return $service->revert( $arguments[0], (int)$arguments[1], $change );
        return self::usageError( 'undo, redo or a history id.' );
    }
}

}
