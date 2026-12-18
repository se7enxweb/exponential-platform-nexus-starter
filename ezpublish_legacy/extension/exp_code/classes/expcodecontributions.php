<?php
/**
 * File containing the expCodeContributions class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * Contribution points: an extension adds to the workbench through its own code.ini.append.php:
 *
 *   [ContributionSettings]
 *   Scripts[]=extension/<ext>/design/standard/javascript/<ext>/code.js      a script using window.ExpCode.register()
 *   SnippetFiles[]=extension/<ext>/settings/code-snippets.json              [{ "language", "label", "body", "detail" }]
 *
 * A script may register commands (with keys), languages (Monarch), snippets, panels (side bar views) and file actions
 * (commands offered for matching files); see doc/eng-US/extending.md. Only files of active extensions below their
 * design/<design>/javascript folder are loaded as scripts, and only JSON files below the extension as snippets.
 */
class expCodeContributions
{
    /**
     * @param string $root
     * @param array|null $lists for tests: scripts, snippetFiles
     * @return array scripts (addresses), snippets (list), problems
     */
    public static function collect( $root = null, array $lists = null, $wwwDir = null )
    {
        $root = $root === null ? eZSys::rootDir() : rtrim( $root, '/' );
        $wwwDir = $wwwDir === null ? eZSys::wwwDir() : $wwwDir;
        if ( $lists === null )
        {
            $ini = eZINI::instance( 'code.ini' );
            $lists = array( 'scripts' => $ini->hasVariable( 'ContributionSettings', 'Scripts' ) ? (array)$ini->variable( 'ContributionSettings', 'Scripts' ) : array(),
                            'snippetFiles' => $ini->hasVariable( 'ContributionSettings', 'SnippetFiles' ) ? (array)$ini->variable( 'ContributionSettings', 'SnippetFiles' ) : array() );
        }
        $active = class_exists( 'eZExtension' ) ? eZExtension::activeExtensions() : array();
        $out = array( 'scripts' => array(), 'snippets' => array(), 'problems' => array() );
        foreach ( array_filter( $lists['scripts'], 'strlen' ) as $s )
        {
            if ( !preg_match( '#^extension/([A-Za-z0-9_\-]+)/design/[A-Za-z0-9_\-]+/javascript/[A-Za-z0-9_\-/.]+\.js$#', $s, $m ) || strpos( $s, '..' ) !== false )
            {
                $out['problems'][] = 'script refused: ' . $s;
                continue;
            }
            if ( $active && !in_array( $m[1], $active, true ) )
                continue;
            if ( !is_file( $root . '/' . $s ) )
            {
                $out['problems'][] = 'script missing: ' . $s;
                continue;
            }
            $out['scripts'][] = $wwwDir . '/' . $s;
        }
        foreach ( array_filter( $lists['snippetFiles'], 'strlen' ) as $f )
        {
            if ( !preg_match( '#^extension/([A-Za-z0-9_\-]+)/[A-Za-z0-9_\-/.]+\.json$#', $f, $m ) || strpos( $f, '..' ) !== false || !is_file( $root . '/' . $f ) )
            {
                $out['problems'][] = 'snippets refused: ' . $f;
                continue;
            }
            if ( $active && !in_array( $m[1], $active, true ) )
                continue;
            $list = json_decode( (string)file_get_contents( $root . '/' . $f ), true );
            foreach ( is_array( $list ) ? $list : array() as $sn )
                if ( is_array( $sn ) && isset( $sn['language'], $sn['label'], $sn['body'] ) && is_string( $sn['body'] ) )
                    $out['snippets'][] = array( 'language' => (string)$sn['language'], 'label' => (string)$sn['label'], 'body' => (string)$sn['body'],
                                                'detail' => isset( $sn['detail'] ) ? (string)$sn['detail'] : $m[1] );
        }
        return $out;
    }
}
