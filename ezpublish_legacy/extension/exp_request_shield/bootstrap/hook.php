<?php
/**
 * exp_request_shield: the one line config.php needs.
 *
 *   if ( is_file( __DIR__ . '/extension/exp_request_shield/bootstrap/hook.php' ) )
 *       require __DIR__ . '/extension/exp_request_shield/bootstrap/hook.php';
 *
 * Put it before the HTTP cache's early exit in config.php, so cached pages
 * are protected too.
 *
 * - Apache or nginx with PHP-FPM (and any other web SAPI): config.php runs
 *   on every request, so the shield decides the request right here, before
 *   the kernel, the INI files or the database load.
 * - Exponential Velocity (PHP_SAPI cli with the class Q_WebServer): config.php
 *   runs once per worker, at the warm-up. index.php runs the file named in
 *   EXP_REQUEST_PREPEND_FILE on every request, so the hook names prepend.php
 *   there instead of running it now. Where Velocity forks a fresh worker per
 *   request, config.php runs with the request and the hook decides it here
 *   (also behind an index.php older than the prepend line); either way each
 *   request is decided once, with the rules of the installation at its
 *   document root (one instance may serve several installations).
 * - Any other command line (cronjobs, bin/php scripts): nothing.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_request_shield
 */

if ( defined( 'EXP_REQUEST_SHIELD_DISABLED' ) && constant( 'EXP_REQUEST_SHIELD_DISABLED' ) )
    return;

if ( PHP_SAPI === 'cli' || PHP_SAPI === 'phpdbg' )
{
    if ( !class_exists( 'Q_WebServer', false ) )
        return;
    if ( !defined( 'EXP_REQUEST_PREPEND_FILE' ) )
        define( 'EXP_REQUEST_PREPEND_FILE', __DIR__ . '/prepend.php' );
    // A request is being served right now: a worker forked for it (an installation Velocity runs one fresh worker per
    // request for) runs config.php on every request, and an index.php older than the prepend line never runs the
    // prepend file, so the request is decided here. The warm-up has no REQUEST_URI and no REMOTE_ADDR and is left
    // alone; a request the prepend file also reaches is decided once (expRequestShield::protectOnce()).
    if ( isset( $_SERVER['REQUEST_URI'], $_SERVER['REMOTE_ADDR'] ) )
    {
        $expRequestShieldFromHook = true;
        require __DIR__ . '/prepend.php';
        unset( $expRequestShieldFromHook );
    }
    return;
}

require __DIR__ . '/prepend.php';
