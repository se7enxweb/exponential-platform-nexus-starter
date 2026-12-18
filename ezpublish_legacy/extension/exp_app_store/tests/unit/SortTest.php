<?php
/**
 * The order of the App Store's lists and tables (expAppStoreSort): the view parameters checked against a page's
 * columns, and the rows sorted by the natural type of the column.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package tests
 */

class SortTest extends PHPUnit\Framework\TestCase
{
    private static function names( array $rows )
    {
        return array_map( function ( $row ) { return $row['name']; }, $rows );
    }

    public function testResolveFallsBackToThePagesDefault()
    {
        $columns = array( 'app' => array( 'field' => 'title', 'type' => 'text' ), 'version' => array( 'field' => 'version', 'type' => 'version' ) );
        $this->assertSame( array( 'sort' => 'app', 'order' => 'asc', 'asked' => false ), expAppStoreSort::resolve( $columns, '', '', 'app' ) );
        $this->assertSame( array( 'sort' => 'app', 'order' => 'desc', 'asked' => false ), expAppStoreSort::resolve( $columns, 'nope', '', 'app', 'desc' ) );
        $this->assertSame( array( 'sort' => 'version', 'order' => 'desc', 'asked' => true ), expAppStoreSort::resolve( $columns, 'VERSION', 'desc', 'app' ) );
        $this->assertSame( array( 'sort' => 'version', 'order' => 'asc', 'asked' => true ), expAppStoreSort::resolve( $columns, 'version', 'sideways', 'app' ) );
        $this->assertSame( '/(sort)/version/(order)/desc', expAppStoreSort::param( 'version', 'desc' ) );
    }

    public function testVersionsSortByVersionCompareAndBranchesLast()
    {
        $rows = array(
            array( 'name' => 'a', 'v' => 'v1.10.0' ), array( 'name' => 'b', 'v' => '1.9.2' ), array( 'name' => 'c', 'v' => 'dev-master' ),
            array( 'name' => 'd', 'v' => '6.0.15.1' ), array( 'name' => 'e', 'v' => '' ), array( 'name' => 'f', 'v' => '1.10.0-beta1' ),
            array( 'name' => 'g', 'v' => '0.0.4.10' ), array( 'name' => 'h', 'v' => '0.0.4.9' ),
        );
        $column = array( 'field' => 'v', 'type' => 'version' );
        $this->assertSame( array( 'h', 'g', 'b', 'f', 'a', 'd', 'c', 'e' ), self::names( expAppStoreSort::rows( $rows, $column, 'asc' ) ) );
        // descending: the newest first, a branch and an empty value still last
        $this->assertSame( array( 'd', 'a', 'f', 'b', 'g', 'h', 'c', 'e' ), self::names( expAppStoreSort::rows( $rows, $column, 'desc' ) ) );
    }

    public function testNumbersDatesAndText()
    {
        $rows = array(
            array( 'name' => 'x', 'n' => 31265, 'd' => 1700000000, 't' => 'ezupdate' ),
            array( 'name' => 'y', 'n' => 9, 'd' => '2026-12-01 10:00:00', 't' => 'Ezflow' ),
            array( 'name' => 'z', 'n' => 120, 'd' => 0, 't' => 'ez10' ),
            array( 'name' => 'w', 'n' => 120, 'd' => '2020-01-01', 't' => 'ez9' ),
        );
        $this->assertSame( array( 'y', 'z', 'w', 'x' ), self::names( expAppStoreSort::rows( $rows, array( 'field' => 'n', 'type' => 'number' ), 'asc' ) ) );
        $this->assertSame( array( 'x', 'z', 'w', 'y' ), self::names( expAppStoreSort::rows( $rows, array( 'field' => 'n', 'type' => 'number' ), 'desc' ) ) );
        $this->assertSame( array( 'y', 'x', 'w', 'z' ), self::names( expAppStoreSort::rows( $rows, array( 'field' => 'd', 'type' => 'date' ), 'desc' ) ) );
        // natural order without case: ez9 before ez10
        $this->assertSame( array( 'w', 'z', 'y', 'x' ), self::names( expAppStoreSort::rows( $rows, array( 'field' => 't', 'type' => 'text' ), 'asc' ) ) );
    }

    public function testFirstSetFieldAndNestedKeys()
    {
        $rows = array( array( 'name' => 'a', 'git' => array( 'branch' => 'main' ) ), array( 'name' => 'b', 'tag' => 'alpha' ) );
        $sorted = expAppStoreSort::rows( $rows, array( 'field' => array( 'git.branch', 'tag' ), 'type' => 'text' ), 'asc' );
        $this->assertSame( array( 'b', 'a' ), self::names( $sorted ) );
    }
}
