#!/usr/bin/env php
<?php
/**
 * Checks a layout spec against the block types of this installation; changes nothing
 *
 * Usage: ./console exp:layouts:validate --help (or ./console ext:explayouts_core:layouts_validate, php extension/explayouts_core/bin/php/layouts_validate.php).
 *
 * @alias exp:layouts:validate
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package explayouts_core
 */

require_once dirname( __FILE__ ) . '/../../../../autoload.php';
require_once dirname( __FILE__ ) . '/../../classes/runnable/commands/php_layouts_spec.php';

// The code is in extension/explayouts_core/classes/runnable/commands/php_layouts_spec.php; this file is the entry point.
\Exponential\Command\Extension\ExplayoutsCore\LayoutsValidate::main( __FILE__ );
