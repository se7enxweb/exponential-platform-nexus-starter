<?php
/**
 * The visual module of Exponential Code. It takes the kernel's module definition (kernel/visual/module.php) as it is,
 * so every kernel view keeps working through kernel_view.php, and replaces templatelist and templateedit with views of
 * the workbench; code (the workbench), codeapi (its JSON interface) and codereauth ("Verify it's you") are added.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

$Module = array();
$ViewList = array();
include eZSys::rootDir() . '/kernel/visual/module.php';
$Module['variable_params'] = true;

foreach ( $ViewList as $expCodeView => $expCodeDefinition )
    $ViewList[$expCodeView]['script'] = 'kernel_view.php';

// The workbench; visual/code/<path> opens that file
// The workbench; visual/code/<path>[/(line)/<n>] opens that file at that line, visual/code/(node)/<id> the template
// that renders the node in full view (the entry points of the debug bar, the logs, the node in the administration)
$ViewList['code'] = array(
    'script' => 'code.php',
    'functions' => array( 'read' ),
    'default_navigation_part' => 'ezvisualnavigationpart',
    'params' => array(),
    'unordered_params' => array( 'siteaccess' => 'SiteAccess', 'line' => 'Line', 'node' => 'Node' ) );

// The template list: the workbench with the Overrides view
$ViewList['templatelist'] = array(
    'script' => 'code.php',
    'functions' => array( 'read' ),
    'default_navigation_part' => 'ezvisualnavigationpart',
    'params' => array(),
    'unordered_params' => array( 'offset' => 'Offset', 'filter' => 'Filter' ) );

// One template file: the workbench with that file open (the old address, visual/templateedit/<path>)
$ViewList['templateedit'] = array(
    'script' => 'code.php',
    'functions' => array( 'read' ),
    'default_navigation_part' => 'ezvisualnavigationpart',
    'params' => array(),
    'unordered_params' => array( 'siteAccess' => 'SiteAccess', 'line' => 'Line' ) );

// The JSON interface of the workbench (POST only)
$ViewList['codeapi'] = array(
    'script' => 'codeapi.php',
    'functions' => array( 'read' ),
    'params' => array() );

// "Verify it's you" for a publish or a secret, then back to the workbench
$ViewList['codereauth'] = array(
    'script' => 'codereauth.php',
    'functions' => array( 'read' ),
    'default_navigation_part' => 'ezvisualnavigationpart',
    'params' => array() );

// A draft preview on any siteaccess: the signed, short-lived token is the permission (site.ini PolicyOmitList[])
$ViewList['codepreviewrender'] = array(
    'script' => 'codepreviewrender.php',
    'params' => array( 'Token' ) );

$expCodeScope = array(
    'Scope' => array(
        'name' => 'Scope',
        'values' => array(
            array( 'Name' => 'Design files', 'value' => 'design' ),
            array( 'Name' => 'Whole installation', 'value' => 'all' ),
        ),
    ),
);

$FunctionList = isset( $FunctionList ) && is_array( $FunctionList ) ? $FunctionList : array();
// See files and their override rules
$FunctionList['read'] = $expCodeScope;
// Keep drafts of files
$FunctionList['edit'] = $expCodeScope;
// Publish drafts to the files (with a backup and a git commit)
$FunctionList['publish'] = $expCodeScope;
// Choose the commit message and author, the Source Control view, the forge panel (pull requests, reviews, proposals)
$FunctionList['git'] = array();
// The terminal and code-server (only with code.ini [ShellSettings] Shell=enabled; administrators only)
$FunctionList['shell'] = array();
// Open secret files and reveal secret values
$FunctionList['secrets'] = array();

unset( $expCodeView, $expCodeDefinition, $expCodeScope );
