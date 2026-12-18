<?php
/**
 * visual/codereauth: asks "Verify it's you" (expReauth, the group of code.ini ReauthGroup) and, once confirmed,
 * goes back to the workbench, where the publish or the secret can be tried again.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

namespace Exponential\View\Extension\ExpCode\Visual
{

class Codereauth extends \Exponential\Runnable\ModuleView
{
    public function run( array $scope )
    {
        $Params = isset( $scope['Params'] ) ? $scope['Params'] : array();
        $module = isset( $Params['Module'] ) ? $Params['Module'] : null;
        if ( class_exists( '\expReauth' ) )
        {
            $group = (string)\eZINI::instance( 'code.ini' )->variable( 'CodeSettings', 'ReauthGroup' );
            $asked = \expReauth::requireFresh( $module, 'codereauth', $group );
            if ( $asked !== null )
                return $this->viewResult( $asked, null );
        }
        return $this->viewResult( null, $module->redirectTo( '/visual/code' ) );
    }
}

}
