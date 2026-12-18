#!/usr/bin/env php
<?php
/**
 * The layout types, their zones and the published shared layouts (layout spec service)
 *
 * Usage: ./console exp:layouts:types --help (or ./console ext:explayouts_core:layouts_types, php extension/explayouts_core/bin/php/layouts_types.php).
 *
 * @alias exp:layouts:types
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package explayouts_core
 */

require_once dirname( __FILE__ ) . '/../../../../autoload.php';
require_once dirname( __FILE__ ) . '/../../classes/runnable/commands/php_layouts_spec.php';

// The code is in extension/explayouts_core/classes/runnable/commands/php_layouts_spec.php; this file is the entry point.
\Exponential\Command\Extension\ExplayoutsCore\LayoutsTypes::main( __FILE__ );
