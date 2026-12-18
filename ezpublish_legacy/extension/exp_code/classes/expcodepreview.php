<?php
/**
 * File containing the expCodePreview class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The draft preview: a signed, short-lived token (HMAC-SHA256 with the installation's preview key, below
 * var/<site>/exp_code, 0600) names the user, the siteaccess, the language, the node and the expiry, and is bound to
 * the browser it was made for (its User-Agent). The view
 * visual/codepreviewrender/<token> (in PolicyOmitList: the token is the permission) renders the node on that
 * siteaccess as content/view/full does, with:
 * - the user's template drafts read first (expCodePreviewDesignResource), written to the preview's own folder;
 * - template caching and compiling, the content view cache and the cache blocks off for the request;
 * - debug comments naming each template's file (inspect-to-source), without the visible file names.
 */
class expCodePreview
{
    const TTL = 900;

    /** @return string the installation's preview key */
    public static function key()
    {
        $dir = eZSys::varDirectory() . '/exp_code';
        $file = $dir . '/preview.key';
        if ( !is_file( $file ) )
        {
            if ( !is_dir( $dir ) )
                eZDir::mkdir( $dir, false, true );
            file_put_contents( $file, bin2hex( random_bytes( 32 ) ), LOCK_EX );
            @chmod( $file, 0600 );
        }
        return trim( (string)file_get_contents( $file ) );
    }

    /**
     * @param int $userID
     * @param string $siteAccess
     * @param string $language '' for the siteaccess's
     * @param int $nodeID
     * @param int|null $now
     * @return string
     */
    public static function token( $userID, $siteAccess, $language, $nodeID, $now = null, $key = null, $agent = null )
    {
        $payload = implode( '.', array( (int)$userID, self::b64( (string)$siteAccess ), self::b64( (string)$language ), (int)$nodeID,
                                        ( $now === null ? time() : (int)$now ) + self::TTL ) );
        return $payload . '.' . self::b64( hash_hmac( 'sha256', $payload . '|' . self::agentHash( $agent ), $key === null ? self::key() : $key, true ) );
    }

    /**
     * The browser a token is bound to: a hash of its User-Agent (the token works only in the browser it was made
     * for; a leaked address alone is not enough).
     */
    public static function agentHash( $agent = null )
    {
        if ( $agent === null )
            $agent = isset( $_SERVER['HTTP_USER_AGENT'] ) ? (string)$_SERVER['HTTP_USER_AGENT'] : '';
        return hash( 'sha256', (string)$agent );
    }

    /**
     * @param string $token
     * @param int|null $now
     * @return array|null user, siteAccess, language, node, expires
     */
    public static function verify( $token, $now = null, $key = null, $agent = null )
    {
        $parts = explode( '.', (string)$token );
        if ( count( $parts ) !== 6 )
            return null;
        $payload = implode( '.', array_slice( $parts, 0, 5 ) );
        $want = self::b64( hash_hmac( 'sha256', $payload . '|' . self::agentHash( $agent ), $key === null ? self::key() : $key, true ) );
        if ( !hash_equals( $want, $parts[5] ) )
            return null;
        if ( (int)$parts[4] < ( $now === null ? time() : (int)$now ) )
            return null;
        return array( 'user' => (int)$parts[0], 'siteAccess' => self::unb64( $parts[1] ), 'language' => self::unb64( $parts[2] ),
                      'node' => (int)$parts[3], 'expires' => (int)$parts[4] );
    }

    protected static function b64( $s )
    {
        return rtrim( strtr( base64_encode( $s ), '+/', '-_' ), '=' );
    }

    protected static function unb64( $s )
    {
        return (string)base64_decode( strtr( $s, '-_', '+/' ) );
    }

    /**
     * The overlay files of a user's template drafts: written below var/<site>/cache/exp_code/preview/<user>/.
     * Secret values are never in drafts of templates (only .tpl/.stpl drafts are used).
     *
     * @param int $userID
     * @return array path => overlay file
     */
    public static function overlay( $userID )
    {
        if ( expCodeSchema::exists() !== true )
            return array();
        $dir = eZSys::cacheDirectory() . '/exp_code/preview/' . (int)$userID;
        if ( !is_dir( $dir ) )
            eZDir::mkdir( $dir, false, true );
        $map = array();
        foreach ( expCodeDraft::listFor( $userID ) as $row )
        {
            $path = $row['path'];
            if ( !preg_match( '/\.s?tpl$/', $path ) )
                continue;
            $draft = expCodeDraft::fetchFor( $userID, $path );
            if ( !$draft )
                continue;
            $content = (string)$draft->attribute( 'content' );
            $file = $dir . '/' . hash( 'sha256', $path . "\0" . $content ) . ( substr( $path, -5 ) === '.stpl' ? '.stpl' : '.tpl' );
            if ( !is_file( $file ) )
                file_put_contents( $file, $content, LOCK_EX );
            $map[$path] = $file;
        }
        return $map;
    }

    /**
     * Sets up the current request for a preview.
     *
     * @param array $overlay
     */
    public static function install( array $overlay )
    {
        // nothing cached, nothing compiled, nothing served from a view cache
        $site = eZINI::instance();
        $site->setVariable( 'ContentSettings', 'ViewCaching', 'disabled' );
        $site->setVariable( 'TemplateSettings', 'TemplateCache', 'disabled' );
        $site->setVariable( 'TemplateSettings', 'TemplateCompile', 'disabled' );
        $site->setVariable( 'TemplateSettings', 'ShowXHTMLCode', 'disabled' );
        $GLOBALS['eZTemplateDebugXHTMLCodeEnabled'] = false;
        eZTemplate::setIsDebugEnabled( true );
        $resource = new expCodePreviewDesignResource();
        $resource->setOverlay( $overlay );
        $GLOBALS['eZTemplateDesignResourceInstance'] = $resource;
        $tpl = eZTemplate::factory();
        $tpl->registerResource( $resource );
        $tpl->setIsCachingAllowed( false );
        header( 'Cache-Control: no-store, private' );
        header( 'X-Robots-Tag: noindex' );
        if ( class_exists( 'ezpRequestRuleKernel' ) && method_exists( 'ezpRequestRuleKernel', 'keepOutOfSharedCaches' ) )
            ezpRequestRuleKernel::keepOutOfSharedCaches();
    }

    /**
     * The address of a preview on a siteaccess: the URI-matched siteaccess prefix, or the siteaccess's SiteURL.
     *
     * @param string $siteAccess
     * @param string $token
     * @return string
     */
    public static function url( $siteAccess, $token )
    {
        $path = '/visual/codepreviewrender/' . $token;
        $ini = eZINI::instance();
        $order = (array)$ini->variable( 'SiteAccessSettings', 'MatchOrder' );
        $order = is_string( $order ) ? explode( ';', $order ) : $order;
        $flat = array();
        foreach ( $order as $o )
            $flat = array_merge( $flat, explode( ';', (string)$o ) );
        if ( in_array( 'uri', $flat, true ) )
            return eZSys::wwwDir() . '/' . $siteAccess . $path;
        $saIni = eZSiteAccess::getIni( $siteAccess, 'site.ini' );
        $siteURL = $saIni ? trim( (string)$saIni->variable( 'SiteSettings', 'SiteURL' ), '/' ) : '';
        return $siteURL !== '' ? '//' . preg_replace( '#^https?://#', '', $siteURL ) . $path : $path;
    }
}
