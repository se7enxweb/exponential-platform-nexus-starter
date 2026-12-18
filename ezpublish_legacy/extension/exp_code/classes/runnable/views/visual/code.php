<?php
/**
 * The workbench of Exponential Code: visual/code[/<path>], visual/templatelist (the Overrides view) and
 * visual/templateedit/<path> (that file). The page is the admin frame with the workbench filling its content area;
 * everything else happens in workbench.js through visual/codeapi.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

namespace Exponential\View\Extension\ExpCode\Visual
{

class Code extends \Exponential\Runnable\ModuleView
{
    public function run( array $scope )
    {
        $Params = isset( $scope['Params'] ) ? $scope['Params'] : array();
        $view = isset( $Params['FunctionName'] ) ? (string)$Params['FunctionName'] : 'code';
        $parts = isset( $Params['Parameters'] ) ? (array)$Params['Parameters'] : array();
        $open = '';
        try
        {
            $open = \expCodeWorkspace::normalize( implode( '/', array_map( 'strval', $parts ) ) );
        }
        catch ( \expCodeException $e )
        {
            $open = '';
        }
        $siteAccess = isset( $Params['SiteAccess'] ) ? (string)$Params['SiteAccess'] : '';
        $http = \eZHTTPTool::instance();
        // the old template pages remembered the chosen siteaccess in the session; the workbench reads the same
        if ( $siteAccess !== '' && in_array( $siteAccess, \expCodeOverrides::siteAccesses(), true ) )
            $http->setSessionVariable( 'eZTemplateAdminCurrentSiteAccess', $siteAccess );
        else
            $siteAccess = (string)$http->sessionVariable( 'eZTemplateAdminCurrentSiteAccess', '' );

        // the template that renders a node (full view) on the chosen siteaccess
        if ( $open === '' && isset( $Params['Node'] ) && ctype_digit( (string)$Params['Node'] ) )
        {
            $node = \eZContentObjectTreeNode::fetch( (int)$Params['Node'] );
            if ( $node && $node->canRead() )
            {
                $o = new \expCodeOverrides( $siteAccess !== '' ? $siteAccess : false );
                $win = $o->winning( \expCodeOverrides::keysOfNode( $node, 'full' ), 'full' );
                if ( $win['file'] )
                    $open = \expCodeWorkspace::normalize( preg_replace( '#^\./#', '', $win['file'] ) );
            }
        }
        $assets = self::assetsBase();
        $config = array(
            'api' => self::url( '/visual/codeapi' ),
            'base' => self::url( '/visual/code' ),
            'token' => \expCodeApi::token(),
            'monaco' => $assets['monaco'],
            'monacoWorkers' => self::monacoWorkers( $assets['monaco'] ),
            'codicons' => $assets['codicons'],
            'collab' => $assets['collab'],
            'xterm' => $assets['xterm'],
            'fit' => $assets['fit'],
            'cm6' => $assets['cm6'],
            'open' => $open,
            'line' => isset( $Params['Line'] ) && ctype_digit( (string)$Params['Line'] ) ? (int)$Params['Line'] : 0,
            'view' => $view === 'templatelist' ? 'overrides' : 'explorer',
            'filter' => isset( $Params['Filter'] ) ? (string)$Params['Filter'] : '',
            'siteAccess' => $siteAccess,
            'locale' => \eZLocale::instance()->localeCode(),
            'strings' => \expCodeStrings::all(),
            'tableMissing' => \expCodeSchema::exists() !== true,
        );
        $tpl = \eZTemplate::factory();
        $tpl->setVariable( 'code_config', json_encode( $config, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) );
        $tpl->setVariable( 'codicons_css', $assets['codicons'] !== '' ? $assets['codicons'] . '/codicon.css' : '' );
        $tpl->setVariable( 'monaco_loader', $assets['monaco'] !== '' ? $assets['monaco'] . '/loader.js' : '' );
        $tpl->setVariable( 'table_missing', $config['tableMissing'] );
        $Result = array();
        $Result['content'] = $tpl->fetch( 'design:visual/code_workbench.tpl' );
        $Result['path'] = array( array( 'url' => '/visual/templatelist', 'text' => \ezpI18n::tr( 'kernel/design', 'Template list' ) ),
                                 array( 'url' => false, 'text' => \ezpI18n::tr( 'extension/exp_code', 'Exponential Code' ) ) );
        $Result['title'] = \ezpI18n::tr( 'extension/exp_code', 'Exponential Code' );
        return $this->viewResult( $Result, null );
    }

    /** @return string an address inside the site, as the browser needs it */
    protected static function url( $path )
    {
        \eZURI::transformURI( $path );
        return $path;
    }

    /**
     * Where the browser finds the libraries of exponential_editor_assets: the folder of Monaco's "vs" and of codicons.
     *
     * @return array monaco, codicons ("" when missing)
     */
    /**
     * The same-origin addresses of Monaco's worker scripts (min/vs/assets/<kind>.worker-<hash>.js), so the workers start
     * from the site itself: Monaco's own way wraps them in a blob: address, which a Content Security Policy with
     * worker-src 'self' refuses.
     *
     * @param string $monacoUrl the address of min/vs
     * @return array kind (editor, css, html, json, ts) => address
     */
    public static function monacoWorkers( $monacoUrl )
    {
        $out = array();
        if ( $monacoUrl === '' )
            return $out;
        $wwwDir = \eZSys::wwwDir();
        $dir = \eZSys::rootDir() . '/' . ltrim( $wwwDir !== '' && strpos( $monacoUrl, $wwwDir ) === 0 ? substr( $monacoUrl, strlen( $wwwDir ) ) : $monacoUrl, '/' ) . '/assets';
        foreach ( (array)glob( $dir . '/*.worker-*.js' ) as $file )
            if ( preg_match( '/^(editor|css|html|json|ts)\.worker-[A-Za-z0-9_\-]+\.js$/', basename( $file ), $m ) )
                $out[$m[1]] = $monacoUrl . '/assets/' . basename( $file );
        return $out;
    }

    public static function assetsBase()
    {
        $found = array( 'monaco' => '', 'codicons' => '', 'collab' => '', 'xterm' => '', 'fit' => '', 'cm6' => '' );
        $root = \eZSys::rootDir();
        $wwwDir = \eZSys::wwwDir();
        foreach ( \eZExtension::activeExtensions() as $ext )
        {
            $lib = \eZExtension::baseDirectory() . '/' . $ext . '/design/standard/lib';
            if ( !is_dir( $root . '/' . $lib ) )
                continue;
            foreach ( array( 'monaco' => 'monaco-editor', 'codicons' => 'codicons', 'collab' => 'exp-collab', 'xterm' => 'xterm', 'fit' => 'addon-fit', 'cm6' => 'exp-cm6' ) as $key => $name )
            {
                if ( $found[$key] !== '' || !is_dir( $root . '/' . $lib . '/' . $name ) )
                    continue;
                $versions = array_values( array_filter( (array)scandir( $root . '/' . $lib . '/' . $name ), function ( $v ) { return preg_match( '/^\d+(\.\d+)*$/', $v ); } ) );
                usort( $versions, 'version_compare' );
                $version = end( $versions );
                if ( !$version )
                    continue;
                $sub = array( 'monaco' => '/min/vs', 'codicons' => '/dist', 'collab' => '', 'xterm' => '', 'fit' => '/lib', 'cm6' => '' );
                $dir = $lib . '/' . $name . '/' . $version . $sub[$key];
                if ( is_dir( $root . '/' . $dir ) )
                    $found[$key] = $wwwDir . '/' . $dir;
            }
        }
        return $found;
    }
}

}
