<?php
/**
 * The library's file store removes the counter files of past windows: sweep() on the request path reads one
 * subdirectory and stops at its budget, prune() (cronjob part requestshieldprune) walks every subdirectory. Only
 * expired counter files go; current counters and marks stay. The files are made under EXP_RS_TEST_TMP (default: the
 * system temporary directory) in a directory of their own per test.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_request_shield
 */

use CjwNetwork\RequestShield\Store\FileStore;

class FileStorePruneTest extends PHPUnit\Framework\TestCase
{
    private $dir;

    protected function setUp(): void
    {
        $this->assertTrue( expRequestShield::loadLibrary() );
        $base = getenv( 'EXP_RS_TEST_TMP' ) ?: sys_get_temp_dir();
        $this->dir = $base . '/exp-rs-filestore-' . getmypid() . '-' . mt_rand();
    }

    private function put( $sub, $name )
    {
        if ( !is_dir( $this->dir . '/' . $sub ) )
            mkdir( $this->dir . '/' . $sub, 0700, true );
        file_put_contents( $this->dir . '/' . $sub . '/' . $name, "\n" );
    }

    private function files()
    {
        return count( glob( $this->dir . '/*/*' ) ?: array() );
    }

    public function testPruneRemovesOnlyExpiredCounterFiles()
    {
        $now = 1766400000;
        $slot = intdiv( $now, 60 );
        foreach ( array( '00', '7f', 'ff' ) as $sub )
        {
            for ( $i = 0; $i < 20; $i++ )
                $this->put( $sub, '60-' . ( $slot - 10 - $i ) . '-' . $sub . str_repeat( 'a', 20 ) . sprintf( '%02x', $i ) . '.c' );
            $this->put( $sub, '60-' . $slot . '-' . $sub . str_repeat( 'b', 22 ) . '.c' );            // current window
            $this->put( $sub, '60-' . ( $slot - 1 ) . '-' . $sub . str_repeat( 'c', 22 ) . '.c' );    // previous: still read
            $this->put( $sub, $sub . str_repeat( 'd', 22 ) . '.m' );                                   // a mark
        }
        $this->assertSame( 69, $this->files() );
        $seen = array();
        $removed = ( new FileStore( $this->dir ) )->prune( $now, function ( $removed, $i ) use ( &$seen ) { $seen[] = $i; return true; } );
        $this->assertSame( 60, $removed );
        $this->assertSame( 9, $this->files() );
        $this->assertSame( range( 0, 255 ), $seen );
    }

    public function testPruneStopsWhenThePauseSaysSo()
    {
        $this->put( '00', '60-1-' . str_repeat( 'a', 24 ) . '.c' );
        $this->put( '01', '60-1-' . str_repeat( 'b', 24 ) . '.c' );
        $removed = ( new FileStore( $this->dir ) )->prune( 1766400000, function () { return false; } );
        $this->assertSame( 1, $removed );
        $this->assertSame( 1, $this->files() );
    }

    public function testSweepStaysWithinItsBudget()
    {
        // Every subdirectory holds expired files, so whichever one the sweep picks it can remove some.
        for ( $s = 0; $s < 256; $s++ )
            for ( $i = 0; $i < 3; $i++ )
                $this->put( sprintf( '%02x', $s ), '60-' . ( 100 + $i ) . '-' . str_repeat( 'e', 24 ) . '.c' );
        $removed = ( new FileStore( $this->dir, 0.0, 2 ) )->sweep( 1766400000 );
        $this->assertSame( 2, $removed );
        $this->assertSame( 256 * 3 - 2, $this->files() );
    }
}
