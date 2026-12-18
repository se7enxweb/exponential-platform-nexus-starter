<?php
/**
 * The feature set shield (classes/api/exprequestshieldapioperations.php) on the files alone: two read operations for
 * requestshield/read, internal; every $ref names a schema of the set; a log summary becomes the answer with the client
 * shortened to its network, filtered by group and limited; the status carries no file system path.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_request_shield
 */

class ApiOperationsTest extends PHPUnit\Framework\TestCase
{
    public static function setUpBeforeClass(): void
    {
        if ( !interface_exists( 'expApiOperationProvider' ) )
            eval( 'interface expApiOperationProvider {}' );
        require_once dirname( __DIR__, 2 ) . '/classes/api/exprequestshieldapioperations.php';
    }

    public function testTheOperations()
    {
        $provider = new expRequestShieldApiOperations();
        $this->assertSame( 'shield', $provider->set() );
        $operations = $provider->operations();
        $this->assertSame( array( 'shield.status', 'shield.events' ), array_column( $operations, 'id' ) );
        foreach ( $operations as $operation )
        {
            $this->assertSame( array( 'requestshield', 'read' ), $operation['policy'], $operation['id'] );
            $this->assertTrue( $operation['internal'], $operation['id'] );
            $this->assertSame( 'GET', $operation['http'][0], $operation['id'] . ': read only' );
            $this->assertTrue( is_callable( $operation['handler'] ), $operation['id'] );
        }
        $schemas = $provider->schemas();
        preg_match_all( '~#/components/schemas/([A-Za-z]+)~', json_encode( array( $schemas, $operations ) ), $refs );
        foreach ( array_unique( $refs[1] ) as $ref )
            $this->assertArrayHasKey( $ref, $schemas, $ref );
        foreach ( array_keys( $schemas ) as $name )
            $this->assertStringStartsWith( 'Shield', $name );
    }

    public function testTheClientIsShortenedToItsNetwork()
    {
        $this->assertSame( '203.0.113.0/24', expRequestShieldApiOperations::client( '203.0.113.77' ) );
        $this->assertSame( '2001:db8:abcd::/48', expRequestShieldApiOperations::client( '2001:db8:abcd:12::1' ) );
        $this->assertSame( '203.0.113.77', expRequestShieldApiOperations::client( '203.0.113.77', true ) );
        $this->assertSame( '', expRequestShieldApiOperations::client( 'not an address' ) );
    }

    public function testTheEventsAnswer()
    {
        $entry = function ( $time, $action, $rule, $client ) {
            return array( 'time' => $time, 'client' => $client, 'action' => $action, 'status' => 403, 'reason' => 'r', 'rule' => $rule,
                          'method' => 'GET', 'url' => '/wp-login.php', 'agent' => 'x', 'ref' => null, 'wait' => null, 'group' => expRequestShield::group( $action ) );
        };
        $activity = array( 'hours' => 24, 'since' => 1796400000, 'readable' => true, 'lines' => 3,
                           'groups' => array( 'refused' => 2, 'checked' => 1, 'watched' => 0, 'other' => 0 ), 'checks' => array( 'sent' => 1, 'passed' => 0 ),
                           'actions' => array( 'reject' => 2, 'challenge' => 1 ), 'rules' => array( array( 'rule' => 'EXP-WP', 'count' => 2, 'last' => 1796400100 ) ),
                           'recent' => array( $entry( 1796400300, 'reject', 'EXP-WP', '198.51.100.9' ), $entry( 1796400200, 'challenge', null, '198.51.100.10' ),
                                              $entry( 1796400100, 'reject', 'EXP-WP', '198.51.100.11' ) ) );
        $answer = expRequestShieldApiOperations::eventsShape( $activity, 'refused', 1, false );
        $this->assertSame( array( 'refused' => 2, 'checked' => 1, 'watched' => 0, 'other' => 0 ), $answer['groups'] );
        $this->assertSame( array( array( 'name' => 'reject', 'count' => 2 ), array( 'name' => 'challenge', 'count' => 1 ) ), $answer['actions'] );
        $this->assertSame( array( array( 'name' => 'EXP-WP', 'count' => 2 ) ), $answer['rules'] );
        $this->assertCount( 1, $answer['items'], 'the limit' );
        $this->assertSame( array( 'time' => gmdate( 'Y-m-d\TH:i:s\Z', 1796400300 ), 'action' => 'reject', 'group' => 'refused', 'status' => 403, 'reason' => 'r',
                                  'rule' => 'EXP-WP', 'method' => 'GET', 'url' => '/wp-login.php', 'client' => '198.51.100.0/24' ), $answer['items'][0] );
        $this->assertArrayNotHasKey( 'agent', $answer['items'][0] );
        $this->assertSame( array( 'challenge' ), array_column( expRequestShieldApiOperations::eventsShape( $activity, 'checked', 10, false )['items'], 'action' ) );
    }

    public function testTheStatusHasNoPath()
    {
        $answer = expRequestShieldApiOperations::statusShape( array( 'extension_version' => '0.0.1.12', 'library' => array( 'version' => '0.4.0', 'build' => '' ),
            'rule_file' => '/var/www/site/settings/request-shield/request-shield.rules', 'rule_source' => 'site', 'rule_file_exists' => true,
            'site_rule_file' => '/var/www/site/settings/request-shield/request-shield.rules', 'var_dir' => '/var/www/site/var/request-shield',
            'paused' => false, 'hooked' => true, 'error' => 'Line 3 of /var/www/site/settings/request-shield/request-shield.rules: unknown word',
            'mode' => 'enforce', 'log_file' => '/var/www/site/var/log/shield.log', 'log_level' => 'info', 'store' => 'apcu', 'store_dir' => '/tmp/x',
            'dashboard_path' => null, 'stats' => true, 'debug_header' => false, 'hosts' => array(), 'tier' => array( 'tier' => 'shared', 'store' => 'apcu', 'why' => '', 'off' => false ),
            'plugins' => array( 'waf' ) ) );
        $this->assertSame( 'enforce', $answer['mode'] );
        $this->assertSame( 'shared', $answer['tier'] );
        $this->assertSame( 'Line 3 of request-shield.rules: unknown word', $answer['error'] );
        $this->assertStringNotContainsString( '/var/www', json_encode( $answer ) );
    }
}
