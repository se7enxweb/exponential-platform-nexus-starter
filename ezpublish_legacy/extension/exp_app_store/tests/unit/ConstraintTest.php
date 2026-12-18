<?php
/**
 * expAppStoreConstraint: Composer's constraint forms a site's composer.json uses, and the stale lock entries.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package tests
 */

class ConstraintTest extends PHPUnit\Framework\TestCase
{
    public static function cases()
    {
        return array(
            array( '0.0.1.8', '~0.0.1.9', false ), array( '0.0.1.9', '~0.0.1.9', true ), array( '0.0.1.12', '~0.0.1.9', true ),
            array( '0.0.2.0', '~0.0.1.9', false ), array( 'v1.5.5', '~1.5.6', false ), array( 'v1.5.7', '~1.5.6', true ),
            array( '1.6.0', '~1.5.6', false ), array( '2.4.0', '~2.4', true ), array( '3.0.0', '~2.4', false ),
            array( '1.9.0', '^1.2', true ), array( '2.0.0', '^1.2', false ), array( '0.3.5', '^0.3.1', true ), array( '0.4.0', '^0.3.1', false ),
            array( '0.0.3', '^0.0.3', true ), array( '0.0.4', '^0.0.3', false ), array( '1.2.5', '1.2.*', true ), array( '1.3.0', '1.2.*', false ),
            array( '7.4.25', '^5.4 || ^6.4 || ^7.0', true ), array( '8.2.0', '^5.4 || ^6.4 || ^7.0', false ),
            array( '1.0.12', '~1.0.9 || ~1.1.14', true ), array( '1.1.13', '~1.0.9 || ~1.1.14', false ),
            array( '2.0.0', '>=1.5 <2.0', false ), array( '1.9.9', '>=1.5,<2.0', true ), array( '1.2.3', '1.2.3', true ), array( 'v1.2.3', '*', true ),
        );
    }

    /** @dataProvider cases */
    #[PHPUnit\Framework\Attributes\DataProvider( 'cases' )]
    public function testSatisfies( $version, $constraint, $expected )
    {
        $this->assertSame( $expected, expAppStoreConstraint::satisfies( $version, $constraint ), "$version vs $constraint" );
    }

    public function testUnreadableIsNull()
    {
        $this->assertNull( expAppStoreConstraint::satisfies( 'dev-main', '^1.0' ) );
        $this->assertNull( expAppStoreConstraint::satisfies( '1.0.0', 'dev-main' ) );
    }

    public function testStaleLocked()
    {
        $root = sys_get_temp_dir() . '/appstore-stale-' . bin2hex( random_bytes( 4 ) );
        mkdir( $root );
        file_put_contents( $root . '/composer.json', json_encode( array( 'require' => array(
            'php' => '>=7.4', 'ext-json' => '*', 'se7enxweb/exp_request_shield' => '~0.0.1.9', 'se7enxweb/expcomponents-database' => '~1.5.6',
            'se7enxweb/ezupdate' => '~1.1.29', 'se7enxweb/onbranch' => 'dev-main' ) ) ) );
        file_put_contents( $root . '/composer.lock', json_encode( array( 'packages' => array(
            array( 'name' => 'se7enxweb/exp_request_shield', 'version' => '0.0.1.8' ),
            array( 'name' => 'se7enxweb/expcomponents-database', 'version' => 'v1.5.5' ),
            array( 'name' => 'se7enxweb/ezupdate', 'version' => 'v1.1.30' ),
            array( 'name' => 'se7enxweb/onbranch', 'version' => 'dev-main' ) ), 'packages-dev' => array() ) ) );
        $stale = expAppStoreConstraint::staleLocked( $root );
        exec( 'rm -rf ' . escapeshellarg( $root ) );
        $this->assertSame( array( 'se7enxweb/exp_request_shield' => array( '0.0.1.8', '~0.0.1.9' ),
                                  'se7enxweb/expcomponents-database' => array( 'v1.5.5', '~1.5.6' ) ), $stale );
    }
}
