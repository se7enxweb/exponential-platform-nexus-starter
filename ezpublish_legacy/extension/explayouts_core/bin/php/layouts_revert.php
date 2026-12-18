#!/usr/bin/env php
<?php
/**
 * Undoes or redoes a change of a layout's draft made through a layout spec
 *
 * Usage: ./console exp:layouts:revert --help (or ./console ext:explayouts_core:layouts_revert, php extension/explayouts_core/bin/php/layouts_revert.php).
 *
 * @alias exp:layouts:revert
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package explayouts_core
 */

require_once dirname( __FILE__ ) . '/../../../../autoload.php';
require_once dirname( __FILE__ ) . '/../../classes/runnable/commands/php_layouts_spec.php';

// The code is in extension/explayouts_core/classes/runnable/commands/php_layouts_spec.php; this file is the entry point.
\Exponential\Command\Extension\ExplayoutsCore\LayoutsRevert::main( __FILE__ );
