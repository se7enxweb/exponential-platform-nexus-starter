<?php
/**
 * The feature set shield (doc/api.md) of the Exponential API contract: what the request shield did, for dashboards and
 * monitoring of the people who may read Setup > Request shield.
 *
 *   GET /api/content/v1/shield/status   shieldStatus   mode, paused, hooked, versions, store and tier, the rule error
 *   GET /api/content/v1/shield/events   shieldEvents   the log of the last hours: counts by group, action and rule,
 *                                                      browser checks sent and passed, and the newest entries
 *
 * Policy requestshield/read (the dashboard's), never for a public request; read only (the mode is switched in the
 * admin, where it is audited). The answers carry no file system path. A client address is shortened to its network
 * (IPv4 /24, IPv6 /48) unless requestshield.ini [ApiSettings] FullClientAddress=enabled; the user agent is not
 * answered.
 *
 * Only on an Exponential kernel with the operation catalogue (the interface expApiOperationProvider, 6.0.15 and
 * later); elsewhere this file defines nothing. Registered by settings/rest.ini.append.php, off until a siteaccess
 * switches the set on (rest.ini [ApiOperationSettings] EnabledSetList[]=shield).
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_request_shield
 */

if ( interface_exists( 'expApiOperationProvider' ) )
{

class expRequestShieldApiOperations implements expApiOperationProvider
{
    const GROUPS = array( 'refused', 'checked', 'watched', 'other' );

    public function set()
    {
        return 'shield';
    }

    public function description()
    {
        return 'The request shield: its state and what it did (refused, checked, watched requests).';
    }

    public function version()
    {
        return '1';
    }

    public function isAvailable()
    {
        return class_exists( 'expRequestShield' );
    }

    public function schemas()
    {
        $string = array( 'type' => 'string' );
        $nullable = array( 'type' => array( 'string', 'null' ) );
        $int = array( 'type' => 'integer' );
        $groups = array( 'type' => 'object', 'required' => self::GROUPS, 'properties' => array_fill_keys( self::GROUPS, $int ) );
        return array(
            'ShieldStatus' => array(
                'type' => 'object',
                'required' => array( 'mode', 'paused', 'hooked', 'extensionVersion', 'libraryVersion', 'ruleSource', 'store', 'logLevel', 'tier', 'plugins', 'stats', 'error' ),
                'properties' => array(
                    'mode' => array( 'type' => array( 'string', 'null' ), 'description' => 'enforce, monitor or off, as the rule file says (null: the rules could not be read).' ),
                    'paused' => array( 'type' => 'boolean', 'description' => 'Switched off in the admin for the moment.' ),
                    'hooked' => array( 'type' => 'boolean', 'description' => 'config.php loads the shield for this kind of request.' ),
                    'extensionVersion' => $string, 'libraryVersion' => $nullable,
                    'ruleSource' => array( 'type' => 'string', 'description' => 'Where the main rule file comes from: site, extension or constant.' ),
                    'store' => $nullable, 'logLevel' => $nullable,
                    'tier' => $nullable,
                    'plugins' => array( 'type' => 'array', 'items' => $string ),
                    'stats' => array( 'type' => 'boolean' ),
                    'error' => array( 'type' => array( 'string', 'null' ), 'description' => 'Why the rules cannot be used (as the shield would meet it).' ),
                ),
            ),
            'ShieldCount' => array( 'type' => 'object', 'required' => array( 'name', 'count' ), 'properties' => array( 'name' => $string, 'count' => $int ) ),
            'ShieldEvent' => array(
                'type' => 'object', 'required' => array( 'time', 'action', 'group', 'status', 'reason', 'rule', 'method', 'url', 'client' ),
                'properties' => array(
                    'time' => array( 'type' => 'string', 'description' => 'ISO 8601.' ),
                    'action' => $string,
                    'group' => array( 'type' => 'string', 'enum' => self::GROUPS ),
                    'status' => $int, 'reason' => $string, 'rule' => $nullable, 'method' => $string, 'url' => $string,
                    'client' => array( 'type' => 'string', 'description' => 'The client address, shortened to its network unless [ApiSettings] FullClientAddress=enabled.' ),
                ),
            ),
            'ShieldEvents' => array(
                'type' => 'object',
                'required' => array( 'hours', 'since', 'readable', 'lines', 'groups', 'checksSent', 'checksPassed', 'actions', 'rules', 'items' ),
                'properties' => array(
                    'hours' => $int, 'since' => array( 'type' => 'string', 'description' => 'ISO 8601.' ),
                    'readable' => array( 'type' => 'boolean', 'description' => 'The log file could be read.' ),
                    'lines' => array( 'type' => 'integer', 'description' => 'Log entries in the period.' ),
                    'groups' => $groups,
                    'checksSent' => $int, 'checksPassed' => $int,
                    'actions' => array( 'type' => 'array', 'items' => array( '$ref' => '#/components/schemas/ShieldCount' ) ),
                    'rules' => array( 'type' => 'array', 'items' => array( '$ref' => '#/components/schemas/ShieldCount' ), 'description' => 'The 25 rules that matched most.' ),
                    'items' => array( 'type' => 'array', 'items' => array( '$ref' => '#/components/schemas/ShieldEvent' ), 'description' => 'The newest entries first.' ),
                ),
            ),
        );
    }

    public function operations()
    {
        $common = array( 'policy' => array( 'requestshield', 'read' ), 'internal' => true );
        return array(
            array( 'id' => 'shield.status', 'http' => array( 'GET', '/status' ), 'summary' => 'The state of the request shield: mode, paused, hooked, versions, store and tier, and the rule error.',
                   'output' => array( '$ref' => '#/components/schemas/ShieldStatus' ), 'handler' => array( __CLASS__, 'status' ) ) + $common,
            array( 'id' => 'shield.events', 'http' => array( 'GET', '/events' ), 'summary' => 'What the shield did in the last hours: counts by group, action and rule, and the newest entries.',
                   'input' => array( 'type' => 'object', 'additionalProperties' => false, 'properties' => array(
                       'hours' => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 168, 'default' => 24 ),
                       'limit' => array( 'type' => 'integer', 'minimum' => 0, 'maximum' => 500, 'default' => 50, 'description' => 'How many of the newest entries.' ),
                       'group' => array( 'type' => 'string', 'enum' => array_merge( array( 'all' ), self::GROUPS ), 'default' => 'all', 'description' => 'Only the entries of this group.' ),
                   ) ),
                   'output' => array( '$ref' => '#/components/schemas/ShieldEvents' ), 'handler' => array( __CLASS__, 'events' ) ) + $common,
        );
    }

    // ------------------------------------------------------------------ pure

    /**
     * A client address shortened to its network (IPv4 /24, IPv6 /48), or as it is (pure).
     *
     * @param string $client
     * @param bool $full
     * @return string
     */
    public static function client( $client, $full = false )
    {
        $client = (string)$client;
        if ( $full )
            return $client;
        if ( filter_var( $client, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4 ) )
            return preg_replace( '/\.\d+$/', '.0', $client ) . '/24';
        if ( filter_var( $client, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6 ) )
        {
            $bin = inet_pton( $client );
            return inet_ntop( substr( $bin, 0, 6 ) . str_repeat( "\0", 10 ) ) . '/48';
        }
        return '';
    }

    /**
     * The activity of expRequestShield::activity() as the contract shows it (pure).
     *
     * @param array $activity
     * @param string $group all or a group
     * @param int $limit
     * @param bool $full the whole client address
     * @return array
     */
    public static function eventsShape( array $activity, $group, $limit, $full )
    {
        $counts = function ( array $map ) {
            $out = array();
            foreach ( $map as $name => $count )
                $out[] = array( 'name' => (string)$name, 'count' => (int)$count );
            return $out;
        };
        $rules = array();
        foreach ( (array)$activity['rules'] as $rule )
            $rules[] = array( 'name' => (string)$rule['rule'], 'count' => (int)$rule['count'] );
        $items = array();
        foreach ( (array)$activity['recent'] as $e )
        {
            $entryGroup = isset( $e['group'] ) ? (string)$e['group'] : expRequestShield::group( $e['action'] );
            if ( $group !== 'all' && $entryGroup !== $group )
                continue;
            if ( count( $items ) >= $limit )
                break;
            $items[] = array( 'time' => gmdate( 'Y-m-d\TH:i:s\Z', (int)$e['time'] ), 'action' => (string)$e['action'], 'group' => $entryGroup,
                              'status' => (int)$e['status'], 'reason' => (string)$e['reason'], 'rule' => $e['rule'] !== null ? (string)$e['rule'] : null,
                              'method' => (string)$e['method'], 'url' => (string)$e['url'], 'client' => self::client( $e['client'], $full ) );
        }
        $groups = array();
        foreach ( self::GROUPS as $name )
            $groups[$name] = (int)( $activity['groups'][$name] ?? 0 );
        return array( 'hours' => (int)$activity['hours'], 'since' => gmdate( 'Y-m-d\TH:i:s\Z', (int)$activity['since'] ), 'readable' => (bool)$activity['readable'],
                      'lines' => (int)$activity['lines'], 'groups' => $groups, 'checksSent' => (int)$activity['checks']['sent'],
                      'checksPassed' => (int)$activity['checks']['passed'], 'actions' => $counts( (array)$activity['actions'] ), 'rules' => $rules, 'items' => $items );
    }

    /**
     * The status of expRequestShield::status() as the contract shows it, without file system paths (pure).
     *
     * @param array $status
     * @return array
     */
    public static function statusShape( array $status )
    {
        $library = is_array( $status['library'] ) ? (string)$status['library']['version'] : null;
        return array( 'mode' => $status['mode'] !== null ? (string)$status['mode'] : null, 'paused' => (bool)$status['paused'], 'hooked' => (bool)$status['hooked'],
                      'extensionVersion' => (string)$status['extension_version'], 'libraryVersion' => $library, 'ruleSource' => (string)$status['rule_source'],
                      'store' => $status['store'] !== null ? (string)$status['store'] : null,
                      'logLevel' => $status['log_level'] !== null ? (string)$status['log_level'] : null,
                      'tier' => is_array( $status['tier'] ) ? (string)$status['tier']['tier'] : null,
                      'plugins' => array_values( array_map( 'strval', (array)$status['plugins'] ) ), 'stats' => (bool)$status['stats'],
                      'error' => $status['error'] !== null ? self::withoutPaths( (string)$status['error'] ) : null );
    }

    /**
     * A message without the absolute paths in it (pure): the file name stays.
     *
     * @param string $text
     * @return string
     */
    public static function withoutPaths( $text )
    {
        return preg_replace_callback( '#(?<![\w.])/(?:[\w.\-]+/)+([\w.\-]+)#', function ( $m ) { return $m[1]; }, (string)$text );
    }

    // ------------------------------------------------------------------ handlers

    public static function status( array $input, expApiOperationCall $call )
    {
        return self::statusShape( expRequestShield::status() );
    }

    public static function events( array $input, expApiOperationCall $call )
    {
        $status = expRequestShield::status();
        $hours = isset( $input['hours'] ) ? (int)$input['hours'] : 24;
        $limit = isset( $input['limit'] ) ? (int)$input['limit'] : 50;
        $group = isset( $input['group'] ) ? (string)$input['group'] : 'all';
        // the newest entries of a group may lie further back than the limit: read them all, cut afterwards
        $activity = expRequestShield::activity( $status['error'] === null ? $status['log_file'] : null, $hours, $group === 'all' ? $limit : 100000 );
        $ini = eZINI::instance( 'requestshield.ini' );
        $full = $ini->hasVariable( 'ApiSettings', 'FullClientAddress' ) && $ini->variable( 'ApiSettings', 'FullClientAddress' ) === 'enabled';
        return self::eventsShape( $activity, $group, $limit, $full );
    }
}

}

?>
