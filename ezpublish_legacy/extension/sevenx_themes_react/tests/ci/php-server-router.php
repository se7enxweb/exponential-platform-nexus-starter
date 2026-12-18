<?php
/**
 * Router of PHP's built-in server for the parity job: /api/* (GraphQL, REST) goes to index_rest.php as the web
 * server's rewrite rules send it, existing files are served as they are, every other address goes to index.php.
 *
 *   php -S 127.0.0.1:8080 -t <installation> extension/sevenx_themes_react/tests/ci/php-server-router.php
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x. All rights reserved.
 * @license MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later
 * @package sevenx_themes_react
 */

$root = rtrim( (string)$_SERVER['DOCUMENT_ROOT'], '/' );
$path = parse_url( $_SERVER['REQUEST_URI'], PHP_URL_PATH ) ?: '/';
chdir( $root );
if ( preg_match( '#^/([^/]+/)?api/#', $path ) )
{
    $_SERVER['SCRIPT_FILENAME'] = $root . '/index_rest.php';
    $_SERVER['SCRIPT_NAME'] = $_SERVER['PHP_SELF'] = '/index_rest.php';
    require $root . '/index_rest.php';
    return true;
}
if ( $path !== '/' && strpos( $path, '..' ) === false && is_file( $root . $path ) && substr( $path, -4 ) !== '.php' )
    return false;
$_SERVER['SCRIPT_FILENAME'] = $root . '/index.php';
$_SERVER['SCRIPT_NAME'] = $_SERVER['PHP_SELF'] = '/index.php';
require $root . '/index.php';
return true;
