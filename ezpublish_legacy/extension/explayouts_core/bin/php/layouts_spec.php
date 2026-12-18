#!/usr/bin/env php
<?php
/**
 * A whole site from one spec file: validate, plan, apply (drafts first, --publish) and export
 *
 * Usage: ./console exp:layouts:spec --help (or ./console ext:explayouts_core:layouts_spec, php extension/explayouts_core/bin/php/layouts_spec.php).
 *
 * @alias exp:layouts:spec
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package explayouts_core
 */

require_once dirname( __FILE__ ) . '/../../../../autoload.php';
require_once dirname( __FILE__ ) . '/../../classes/runnable/commands/php_site_spec.php';

// The code is in extension/explayouts_core/classes/runnable/commands/php_site_spec.php; this file is the entry point.
\Exponential\Command\Extension\ExplayoutsCore\LayoutsSiteSpec::main( __FILE__ );
