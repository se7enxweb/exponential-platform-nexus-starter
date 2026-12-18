<?php
/**
 * visual/codepreviewrender/<token>: a node rendered on this siteaccess with the template drafts of the token's user
 * (expCodePreview). The visitor's own permissions decide what is shown; the token only brings the drafts.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

namespace Exponential\View\Extension\ExpCode\Visual
{

class Codepreviewrender extends \Exponential\Runnable\ModuleView
{
    public function run( array $scope )
    {
        $Params = isset( $scope['Params'] ) ? $scope['Params'] : array();
        $module = $Params['Module'];
        $info = \expCodePreview::verify( isset( $Params['Token'] ) ? (string)$Params['Token'] : '' );
        $current = isset( $GLOBALS['eZCurrentAccess']['name'] ) ? (string)$GLOBALS['eZCurrentAccess']['name'] : '';
        if ( !$info || $info['siteAccess'] !== $current )
            return $this->viewResult( null, $module->handleError( \eZError::KERNEL_ACCESS_DENIED, 'kernel' ) );
        \expCodePreview::install( \expCodePreview::overlay( $info['user'] ) );
        $content = \eZModule::exists( 'content' );
        if ( !$content )
            return $this->viewResult( null, $module->handleError( \eZError::KERNEL_MODULE_NOT_FOUND, 'kernel' ) );
        $parameters = array( 'full', $info['node'] );
        if ( $info['language'] !== '' )
        {
            $parameters[] = 'language';
            $parameters[] = $info['language'];
        }
        $result = $content->run( 'view', $parameters );
        if ( is_array( $result ) )
            $result['exp_code_preview'] = true;
        return $this->viewResult( $result, $result );
    }
}

}
