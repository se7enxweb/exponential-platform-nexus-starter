#!/usr/bin/env php
<?php
/**
 * Lists the rules of a layout, or creates or changes one (disabled unless --live)
 *
 * Usage: ./console exp:layouts:rule --help (or ./console ext:explayouts_core:layouts_rule, php extension/explayouts_core/bin/php/layouts_rule.php).
 *
 * @alias exp:layouts:rule
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package explayouts_core
 */

require_once dirname( __FILE__ ) . '/../../../../autoload.php';
require_once dirname( __FILE__ ) . '/../../classes/runnable/commands/php_layouts_spec.php';

// The code is in extension/explayouts_core/classes/runnable/commands/php_layouts_spec.php; this file is the entry point.
\Exponential\Command\Extension\ExplayoutsCore\LayoutsRule::main( __FILE__ );
