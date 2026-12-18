<?php
/**
 * visual/codeapi: the JSON interface of the workbench (expCodeApi). POST only, with the session's form token in
 * X-CSRF-Token; the answer is JSON alone, also for a refusal.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

namespace Exponential\View\Extension\ExpCode\Visual
{

class Codeapi extends \Exponential\Runnable\ModuleView
{
    public function run( array $scope )
    {
        $status = 200;
        $answer = array();
        try
        {
            if ( !isset( $_SERVER['REQUEST_METHOD'] ) || $_SERVER['REQUEST_METHOD'] !== 'POST' )
                throw new \expCodeException( 405, 'Use POST.' );
            // a page of another site cannot send these headers or this content type without a CORS preflight, which
            // this view never answers; the form token (ezformtoken) is checked too, when that extension is active
            $token = isset( $_SERVER['HTTP_X_CSRF_TOKEN'] ) ? (string)$_SERVER['HTTP_X_CSRF_TOKEN'] : '';
            $xhr = isset( $_SERVER['HTTP_X_REQUESTED_WITH'] ) && strcasecmp( $_SERVER['HTTP_X_REQUESTED_WITH'], 'XMLHttpRequest' ) === 0;
            $json = isset( $_SERVER['CONTENT_TYPE'] ) && stripos( (string)$_SERVER['CONTENT_TYPE'], 'application/json' ) === 0;
            $site = isset( $_SERVER['HTTP_SEC_FETCH_SITE'] ) ? (string)$_SERVER['HTTP_SEC_FETCH_SITE'] : '';
            if ( !$xhr || !$json || $site === 'cross-site' || !\expCodeApi::tokenMatches( $token ) )
                throw new \expCodeException( 403, 'The request did not come from the workbench.' );
            $body = file_get_contents( 'php://input' );
            $request = json_decode( (string)$body, true );
            if ( !is_array( $request ) )
                throw new \expCodeException( 400, 'The request is not JSON.' );
            $api = new \expCodeApi();
            $answer = $api->handle( $request );
        }
        catch ( \expCodeException $e )
        {
            $status = $e->status();
            $payload = $e->payload();
            $message = \ezpI18n::tr( 'extension/exp_code', $e->getMessage() );
            foreach ( $payload as $k => $v )
                if ( is_scalar( $v ) )
                    $message = str_replace( '%' . $k, (string)$v, $message );
            $answer = array( 'error' => isset( $payload['error'] ) ? $payload['error'] : 'refused', 'message' => $message ) + $payload;
        }
        catch ( \Throwable $e )
        {
            if ( $e instanceof \ezpVelocityExitException || get_class( $e ) === 'Q_Exception_Exit' )
                throw $e;
            \eZDebug::writeError( 'visual/codeapi: ' . get_class( $e ) . ': ' . $e->getMessage(), __METHOD__ );
            $status = 500;
            $answer = array( 'error' => 'failed', 'message' => \ezpI18n::tr( 'extension/exp_code', 'The action failed; the error log has the details.' ) );
        }
        // outside the try: eZExecution::cleanExit() ends a Velocity request with an exception of its own
        \expCodeApi::send( $status, $answer );
        return $this->viewResult( null, null );
    }
}

}
