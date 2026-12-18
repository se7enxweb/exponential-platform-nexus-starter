<?php
/**
 * File containing the expCodeAccess class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * What the signed-in user may do in Exponential Code, from the policies of the visual module:
 * read, edit, publish (each with the limitation Scope: design files or the whole installation), git, shell, secrets.
 * A policy without a Scope limitation (and visual/* or * / *) means the whole installation.
 */
class expCodeAccess
{
    const FUNCTIONS = array( 'read', 'edit', 'publish', 'git', 'shell', 'secrets' );
    const SCOPE_ALL = 'all';
    const SCOPE_DESIGN = 'design';

    /** @var array function => string[] scopes ([] = none) */
    protected $scopes = array();
    /** @var expCodeWorkspace */
    protected $workspace;

    /**
     * @param expCodeWorkspace $workspace
     * @param array|null $scopes function => scopes, for tests; default: the current user's policies
     */
    public function __construct( expCodeWorkspace $workspace, array $scopes = null )
    {
        $this->workspace = $workspace;
        if ( $scopes === null )
        {
            $user = eZUser::currentUser();
            foreach ( self::FUNCTIONS as $function )
                $this->scopes[$function] = self::scopesOf( $user->hasAccessTo( 'visual', $function ) );
        }
        else
        {
            foreach ( self::FUNCTIONS as $function )
                $this->scopes[$function] = isset( $scopes[$function] ) ? array_values( (array)$scopes[$function] ) : array();
        }
        // read-only (code.ini [CodeSettings] ReadOnly, or demo mode): reading only, whatever the policies say
        if ( self::readOnlyReason() !== '' )
        {
            foreach ( self::FUNCTIONS as $function )
                if ( $function !== 'read' )
                    $this->scopes[$function] = array();
        }
    }

    /**
     * Why Exponential Code is read-only on this installation: 'demo' in the kernel's demo mode (EXP_DEMO_MODE, a
     * public demo whose administrator password everybody knows), 'setting' with code.ini [CodeSettings]
     * ReadOnly=enabled, '' when it is not. Read-only means files are shown and searched, never saved, published,
     * committed, reverted or restored, secret files stay closed, and the terminal and code-server are off.
     *
     * @return string
     */
    public static function readOnlyReason()
    {
        if ( class_exists( 'expDemoMode' ) && method_exists( 'expDemoMode', 'enabled' ) && expDemoMode::enabled() )
            return 'demo';
        $ini = eZINI::instance( 'code.ini' );
        if ( $ini->hasVariable( 'CodeSettings', 'ReadOnly' ) && $ini->variable( 'CodeSettings', 'ReadOnly' ) === 'enabled' )
            return 'setting';
        return '';
    }

    /**
     * The scopes an eZUser::hasAccessTo() result grants.
     *
     * @param array $result
     * @return string[]
     */
    public static function scopesOf( array $result )
    {
        $word = isset( $result['accessWord'] ) ? $result['accessWord'] : 'no';
        if ( $word === 'yes' )
            return array( self::SCOPE_ALL );
        if ( $word !== 'limited' )
            return array();
        $scopes = array();
        foreach ( (array)( isset( $result['policies'] ) ? $result['policies'] : array() ) as $limitations )
        {
            if ( !is_array( $limitations ) || !isset( $limitations['Scope'] ) )
                return array( self::SCOPE_ALL );
            foreach ( (array)$limitations['Scope'] as $value )
                if ( in_array( $value, array( self::SCOPE_ALL, self::SCOPE_DESIGN ), true ) )
                    $scopes[$value] = true;
        }
        return isset( $scopes[self::SCOPE_ALL] ) ? array( self::SCOPE_ALL ) : array_keys( $scopes );
    }

    /**
     * @param string $function
     * @return bool whether the user has the function at all
     */
    public function has( $function )
    {
        return !empty( $this->scopes[$function] );
    }

    /**
     * Whether the user may do $function on $path (normalized).
     *
     * @param string $function
     * @param string $path
     * @return bool
     */
    public function allows( $function, $path )
    {
        $scopes = isset( $this->scopes[$function] ) ? $this->scopes[$function] : array();
        if ( in_array( self::SCOPE_ALL, $scopes, true ) )
            return true;
        if ( in_array( self::SCOPE_DESIGN, $scopes, true ) )
            return $this->workspace->isDesignFile( $path );
        return false;
    }

    /**
     * @param string $function
     * @param string $path
     * @throws expCodeException 403
     */
    public function check( $function, $path )
    {
        if ( !$this->allows( $function, $path ) )
            throw new expCodeException( 403, 'You do not have access to this file.' );
    }

    /** @return array function => scopes, for the browser */
    public function summary()
    {
        return $this->scopes;
    }
}
