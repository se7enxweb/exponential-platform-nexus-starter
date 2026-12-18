<?php
require_once 'tutorial_autoload.php';

// Connect on the plain port and upgrade the connection with STARTTLS before
// the credentials are sent. The 'ssl' stream context keys are passed through
// to PHP; here a private CA file and the name the certificate was issued for.
$options = new ezcMailImapTransportOptions();
$options->startTls = true;
$options->connectionOptions = array(
    'ssl' => array(
        'cafile' => '/etc/ssl/private-ca.pem',
        'peer_name' => 'imap.example.com',
    ),
);

$imap = new ezcMailImapTransport( "imap.example.com", null, $options );

// Authenticate to the IMAP server (only reached after the upgrade)
$imap->authenticate( "user", "password" );

// Select the Inbox mailbox
$imap->selectMailbox( 'Inbox' );

?>
