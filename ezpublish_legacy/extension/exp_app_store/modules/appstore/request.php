<?php
/**
 * Ask for an app to be bought (POST, policy appstore/read): a user without appstore/buy asks the site's
 * administrators (site.ini [MailSettings] AdminEmail) by mail; the request is logged. Posted: Package, Store, Note.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

require_once __DIR__ . '/../../classes/classes.php';
expAppStoreMarket::reset();

$Module = $Params['Module'];
$http = eZHTTPTool::instance();
$post = function ( $name ) use ( $http ) { return $http->hasPostVariable( $name ) ? trim( (string)$http->postVariable( $name ) ) : ''; };
$package = strtolower( $post( 'Package' ) );
if ( $_SERVER['REQUEST_METHOD'] !== 'POST' || !expAppStore::isPackageName( $package ) )
{
    return $Module->redirectTo( '/appstore/view/discover' );
}
list( $vendor, $name ) = explode( '/', $package, 2 );
$back = '/appstore/view/app-detail/(vendor)/' . $vendor . '/(package)/' . $name;
$offer = null;
foreach ( expAppStoreMarket::offers( $package ) as $candidate )
{
    if ( $candidate['store'] === $post( 'Store' ) )
    {
        $offer = $candidate;
    }
}
if ( !$offer )
{
    $http->setSessionVariable( 'AppStoreError', 'No store of this site sells ' . $package . '.' );
    return $Module->redirectTo( $back );
}
$user = eZUser::currentUser();
$ini = eZINI::instance( 'site.ini' );
$to = (string)$ini->variable( 'MailSettings', 'AdminEmail' );
$page = expAppStoreMarket::siteURL( ltrim( $back, '/' ) );
$note = mb_substr( $post( 'Note' ), 0, 2000 );
$mail = new eZMail();
$mail->setSender( (string)$ini->variable( 'MailSettings', 'EmailSender' ) ?: $to );
$mail->addReceiver( $to );
$mail->setSubject( 'App Store: please buy ' . $offer['app']['title'] . ' (' . $package . ')' );
$mail->setBody( $user->attribute( 'login' ) . ' asks for ' . $offer['app']['title'] . " ($package) to be bought for this site.\n\n"
    . 'Price: ' . $offer['app']['price_text'] . "\nStore: " . $offer['store_url'] . "\nOn the store: " . $offer['page_url']
    . "\nBuy it from the admin (policy appstore/buy): " . $page . "\n" . ( $note !== '' ? "\nNote:\n" . $note . "\n" : '' ) );
$sent = $to !== '' && eZMailTransport::send( $mail );
eZLog::write( 'purchase request: ' . $user->attribute( 'login' ) . ' asks for ' . $package . ' (' . $offer['store'] . ')' . ( $sent ? '' : ' - mail not sent' ), 'appstore.log' );
$http->setSessionVariable( $sent ? 'AppStoreNotice' : 'AppStoreError', $sent
    ? 'Your request went to the site\'s administrators.'
    : 'Your request could not be mailed (site.ini [MailSettings] AdminEmail); it is logged.' );
return $Module->redirectTo( $back );
