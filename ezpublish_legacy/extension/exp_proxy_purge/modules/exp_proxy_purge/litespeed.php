<?php
/**
 * exp_proxy_purge/litespeed: the LiteSpeed buttons of the status page (POST): purge everything, a tag or a URL, and
 * the kill switch. Answers with a redirect back to the status page.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

$method = isset( $_SERVER['REQUEST_METHOD'] ) ? strtoupper( $_SERVER['REQUEST_METHOD'] ) : 'GET';
if ( $method !== 'POST' )
    return $Module->redirectTo( 'exp_proxy_purge/status' );

$http = eZHTTPTool::instance();
$user = eZUser::currentUser();
$who = $user instanceof eZUser ? $user->attribute( 'login' ) : '?';
if ( $Module->isCurrentAction( 'Kill' ) )
{
    expProxyPurgeLiteSpeed::kill( 'admin ' . $who . ' (status page)' );
}
elseif ( $Module->isCurrentAction( 'Revive' ) )
{
    expProxyPurgeLiteSpeed::revive();
}
elseif ( $Module->isCurrentAction( 'PurgeAll' ) )
{
    expProxyPurgeLiteSpeed::purgeEverything();
}
elseif ( $Module->isCurrentAction( 'PurgeTag' ) || $Module->isCurrentAction( 'PurgeUrl' ) )
{
    $batch = new expProxyPurgeBatch();
    $value = trim( (string)$http->postVariable( 'LiteSpeedPurgeValue', '' ) );
    foreach ( array_filter( array_map( 'trim', explode( ',', $value ) ), 'strlen' ) as $item )
    {
        if ( $Module->isCurrentAction( 'PurgeTag' ) )
            $batch->addTag( $item );
        else
            $batch->addUrl( $item );
    }
    if ( !$batch->isEmpty() )
    {
        expProxyPurge::log( 'BY HAND (admin ' . $who . '): ' . $batch->summary() );
        expProxyPurge::dispatch( $batch, false, array_keys( expProxyPurgeLiteSpeed::drivers() ) );
    }
}
return $Module->redirectTo( 'exp_proxy_purge/status' );
