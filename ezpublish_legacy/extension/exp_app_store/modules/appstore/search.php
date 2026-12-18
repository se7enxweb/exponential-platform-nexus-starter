<?php
/**
 * The App Store's search form posts here (SearchText, SearchScope); the view redirects to the search page with the
 * words as a view parameter, appstore/view/search/(q)/<words>[/(scope)/all], so a search has an address.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

$Module = $Params['Module'];
$http = eZHTTPTool::instance();
// the Display rules panel's lookup (Information): why a package is shown or hidden, as view parameters
if ( $http->hasPostVariable( 'ExplainPackage' ) )
{
    $name = strtolower( trim( (string)$http->postVariable( 'ExplainPackage' ) ) );
    if ( !preg_match( '#^[a-z0-9]([_.-]?[a-z0-9]+)*/[a-z0-9](([_.]|-{1,2})?[a-z0-9]+)*$#', $name ) || strlen( $name ) > 128 )
    {
        return $Module->redirectTo( '/appstore/view/information' );
    }
    list( $vendor, $package ) = explode( '/', $name, 2 );
    return $Module->redirectTo( '/appstore/view/information/(vendor)/' . $vendor . '/(package)/' . $package );
}
$text = $http->hasPostVariable( 'SearchText' ) ? trim( (string)$http->postVariable( 'SearchText' ) ) : '';
$text = trim( preg_replace( '/[^\p{L}\p{N} ._\/-]+/u', ' ', mb_substr( $text, 0, 100 ) ) );
$scope = $http->hasPostVariable( 'SearchScope' ) && $http->postVariable( 'SearchScope' ) === 'all' ? '/(scope)/all' : '';
if ( $text === '' )
{
    return $Module->redirectTo( '/appstore/view/discover' );
}
return $Module->redirectTo( '/appstore/view/search/(q)/' . rawurlencode( $text ) . $scope );
