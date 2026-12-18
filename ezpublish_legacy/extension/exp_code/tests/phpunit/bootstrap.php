<?php
/**
 * Bootstrap of the exp_code unit tests: the installation's autoload (EXP_ROOT, default the installation that holds
 * this extension), then the extension's classes that the tests use without a database.
 *
 * Run: cd <installation> && EXP_ROOT=$PWD vendor/bin/phpunit -c extension/exp_code/tests/phpunit/phpunit.xml
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

$root = getenv( 'EXP_ROOT' ) ?: getcwd();
chdir( $root );
require_once $root . '/autoload.php';
foreach ( glob( dirname( __DIR__, 2 ) . '/classes/*.php' ) as $file )
    require_once $file;
