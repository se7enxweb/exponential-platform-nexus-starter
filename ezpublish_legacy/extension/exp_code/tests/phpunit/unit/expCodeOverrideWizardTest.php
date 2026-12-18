<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

use PHPUnit\Framework\TestCase;

class expCodeOverrideWizardTest extends TestCase
{
    private function wizard()
    {
        return new expCodeOverrideWizard( new expCodeWorkspace( eZSys::rootDir(), array() ) );
    }

    private function siteAccess()
    {
        $list = expCodeOverrides::siteAccesses();
        if ( !$list )
            $this->markTestSkipped( 'no siteaccess' );
        return $list[0];
    }

    public function testPrepareBuildsTheRule()
    {
        $sa = $this->siteAccess();
        $p = $this->wizard()->prepare( array( 'source' => '/node/view/line.tpl', 'name' => 'line_article', 'conditions' => array( 'class_identifier' => 'article' ),
                                              'target' => 'siteaccess:' . $sa ) );
        $this->assertSame( 'line/line_article.tpl', $p['file'] );
        $this->assertSame( array( 'Source=node/view/line.tpl', 'MatchFile=line/line_article.tpl', 'Subdir=templates', 'Match[class_identifier]=article' ), $p['block'] );
        $this->assertStringEndsWith( '/override/templates/line/line_article.tpl', $p['path'] );
    }

    public function testPrepareRefusesBadInput()
    {
        $sa = $this->siteAccess();
        $base = array( 'source' => '/node/view/full.tpl', 'name' => 'ok_name', 'conditions' => array(), 'target' => 'siteaccess:' . $sa );
        foreach ( array( array( 'source' => '../x.tpl' ), array( 'name' => 'bad name' ), array( 'conditions' => array( 'nosuchkey' => 'x' ) ),
                         array( 'conditions' => array( 'node' => "2\nSource=x" ) ), array( 'target' => 'global' ), array( 'file' => '../../config.php' ) ) as $bad )
        {
            try
            {
                $this->wizard()->prepare( $bad + $base );
                $this->fail( 'accepted ' . json_encode( $bad ) );
            }
            catch ( expCodeException $e )
            {
                $this->assertSame( 400, $e->status() );
            }
        }
    }
}
