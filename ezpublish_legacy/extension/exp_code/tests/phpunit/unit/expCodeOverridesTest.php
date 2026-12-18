<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

use PHPUnit\Framework\TestCase;

class expCodeOverridesTest extends TestCase
{
    private function overrides()
    {
        return new expCodeOverrides( false, array(
            '/node/view/full.tpl' => array(
                'base_dir' => 'design/standard/templates',
                'template' => '/node/view/full.tpl',
                'custom_match' => array(
                    array( 'conditions' => array( 'node' => 2 ), 'match_file' => 'design/site/override/templates/frontpage.tpl', 'override_name' => 'frontpage' ),
                    array( 'conditions' => array( 'class_identifier' => 'folder' ), 'match_file' => 'design/site/override/templates/full/folder.tpl', 'override_name' => 'full_folder' ),
                    array( 'conditions' => array( 'class_identifier' => 'article', 'section' => 3 ), 'match_file' => 'design/site/override/templates/full/article3.tpl', 'override_name' => 'article3' ),
                ),
            ),
            '/pagelayout.tpl' => array( 'base_dir' => 'design/site/templates', 'template' => '/pagelayout.tpl' ),
        ) );
    }

    public function testChainInOrder()
    {
        $chain = $this->overrides()->chain( '/node/view/full.tpl' );
        $this->assertSame( 'design/standard/templates/node/view/full.tpl', $chain['base'] );
        $this->assertSame( array( 'frontpage', 'full_folder', 'article3' ), array_column( $chain['rules'], 'name' ) );
        $this->assertNull( $this->overrides()->chain( '/nothing.tpl' ) );
    }

    public function testFileToRules()
    {
        $places = $this->overrides()->forFile( 'design/site/override/templates/full/folder.tpl' );
        $this->assertCount( 1, $places );
        $this->assertSame( 'override', $places[0]['role'] );
        $this->assertSame( 'full_folder', $places[0]['rule'] );
        $base = $this->overrides()->forFile( './design/standard/templates/node/view/full.tpl' );
        $this->assertSame( 'base', $base[0]['role'] );
    }

    public function testNodeToWinningFile()
    {
        $o = $this->overrides();
        $this->assertSame( 'frontpage', $o->winning( array( 'node' => 2, 'class_identifier' => 'folder' ) )['rule'] );
        $this->assertSame( 'full_folder', $o->winning( array( 'node' => 60, 'class_identifier' => 'folder' ) )['rule'] );
        $this->assertSame( 'article3', $o->winning( array( 'node' => 61, 'class_identifier' => 'article', 'section' => 3 ) )['rule'] );
        $win = $o->winning( array( 'node' => 62, 'class_identifier' => 'article', 'section' => 1 ) );
        $this->assertSame( '', $win['rule'] );
        $this->assertSame( 'design/standard/templates/node/view/full.tpl', $win['file'] );
    }

    public function testMatchesArrayKeys()
    {
        $this->assertTrue( expCodeOverrides::matches( array( 'state' => 5 ), array( 'state' => array( 1, 5 ) ) ) );
        $this->assertFalse( expCodeOverrides::matches( array( 'state' => 6 ), array( 'state' => array( 1, 5 ) ) ) );
        $this->assertFalse( expCodeOverrides::matches( array( 'parent_node' => 2 ), array() ) );
    }

    public function testSourcesFilter()
    {
        $this->assertSame( array( '/pagelayout.tpl' ), array_column( $this->overrides()->sources( 'page' ), 'source' ) );
    }
}
