#!/usr/bin/env php
<?php
/**
 * Applies a layout spec to a layout's draft, or creates a layout as a draft; never publishes
 *
 * Usage: ./console exp:layouts:apply --help (or ./console ext:explayouts_core:layouts_apply, php extension/explayouts_core/bin/php/layouts_apply.php).
 *
 * @alias exp:layouts:apply
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package explayouts_core
 */

require_once dirname( __FILE__ ) . '/../../../../autoload.php';
require_once dirname( __FILE__ ) . '/../../classes/runnable/commands/php_layouts_spec.php';

// The code is in extension/explayouts_core/classes/runnable/commands/php_layouts_spec.php; this file is the entry point.
\Exponential\Command\Extension\ExplayoutsCore\LayoutsApply::main( __FILE__ );
