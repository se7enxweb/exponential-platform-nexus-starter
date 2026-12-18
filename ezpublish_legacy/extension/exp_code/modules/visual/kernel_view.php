<?php
/**
 * Runs a kernel view of the visual module unchanged (toolbar, toolbarlist, menuconfig, templateview,
 * templatecreate, ...): the view's file in kernel/visual, with this view's variables.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

$expCodeKernelView = isset( $Params['FunctionName'] ) ? (string)$Params['FunctionName'] : '';
$expCodeKernelFile = eZSys::rootDir() . '/kernel/visual/' . $expCodeKernelView . '.php';
if ( !preg_match( '/^[a-z0-9_]+$/', $expCodeKernelView ) || !is_file( $expCodeKernelFile ) )
    return $Module->handleError( eZError::KERNEL_MODULE_VIEW_NOT_FOUND, 'kernel' );
unset( $expCodeKernelView );
return include $expCodeKernelFile;
