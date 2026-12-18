<?php
/**
 * File containing the expCodeUserSettings class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * A user's settings.json and keybindings.json, kept as user preferences (exp_code_settings, exp_code_keybindings),
 * over the installation defaults of code.ini. Both must be JSON (comments allowed, as in the editor): settings an
 * object, keybindings an array of { "key": "ctrl+shift+p", "command": "workbench.commandPalette" }.
 */
class expCodeUserSettings
{
    const SETTINGS = 'exp_code_settings';
    const KEYBINDINGS = 'exp_code_keybindings';
    const MAX = 65536;

    /** @return array the installation defaults */
    public static function defaults()
    {
        $ini = eZINI::instance( 'code.ini' );
        return array(
            'workbench.colorTheme' => (string)$ini->variable( 'CodeSettings', 'DefaultTheme' ),
            'editor.fontSize' => (int)$ini->variable( 'CodeSettings', 'DefaultFontSize' ),
            'editor.tabSize' => (int)$ini->variable( 'CodeSettings', 'DefaultTabSize' ),
            'editor.wordWrap' => (string)$ini->variable( 'CodeSettings', 'DefaultWordWrap' ),
            'editor.minimap.enabled' => $ini->variable( 'CodeSettings', 'DefaultMinimap' ) === 'enabled',
            'editor.insertSpaces' => true,
            'files.autoSaveDraft' => 'afterDelay',
        );
    }

    /**
     * JSON with // and /* comments and trailing commas, as an editor writes it.
     *
     * @param string $text
     * @return mixed
     * @throws expCodeException 422
     */
    public static function parse( $text )
    {
        $text = (string)$text;
        if ( strlen( $text ) > self::MAX )
            throw new expCodeException( 422, 'The file is too large.' );
        // strings are kept, comments outside strings removed
        $clean = preg_replace_callback( '~("(?:\\\\.|[^"\\\\])*")|//[^\n]*|/\*.*?\*/~s', function ( $m ) {
            return isset( $m[1] ) && $m[1] !== '' ? $m[1] : '';
        }, $text );
        $clean = preg_replace( '/,(\s*[}\]])/', '$1', $clean );
        if ( trim( $clean ) === '' )
            return null;
        $value = json_decode( $clean, true );
        if ( json_last_error() !== JSON_ERROR_NONE )
            throw new expCodeException( 422, 'The file is not valid JSON: %error', array( 'error' => json_last_error_msg() ) );
        return $value;
    }

    /**
     * @param string $which settings|keybindings
     * @return string the user's text ("" when none)
     */
    public static function text( $which )
    {
        $value = eZPreferences::value( $which === 'keybindings' ? self::KEYBINDINGS : self::SETTINGS );
        return is_string( $value ) ? $value : '';
    }

    /**
     * The effective settings: defaults, then the user's.
     *
     * @return array
     */
    public static function effective()
    {
        $user = array();
        try
        {
            $user = self::parse( self::text( 'settings' ) );
        }
        catch ( expCodeException $e )
        {
            $user = array();
        }
        return array_merge( self::defaults(), is_array( $user ) ? $user : array() );
    }

    /**
     * Checks and stores.
     *
     * @param string $which settings|keybindings
     * @param string $text
     * @throws expCodeException 422
     */
    public static function store( $which, $text )
    {
        $value = self::parse( $text );
        if ( $which === 'keybindings' )
        {
            if ( $value !== null && ( !is_array( $value ) || ( $value && array_keys( $value ) !== range( 0, count( $value ) - 1 ) ) ) )
                throw new expCodeException( 422, 'keybindings.json must be an array of { "key": ..., "command": ... }.' );
            foreach ( (array)$value as $i => $binding )
                if ( !is_array( $binding ) || !isset( $binding['key'], $binding['command'] ) || !is_string( $binding['key'] ) || !is_string( $binding['command'] ) )
                    throw new expCodeException( 422, 'Entry %n of keybindings.json needs "key" and "command".', array( 'n' => $i + 1 ) );
        }
        else if ( $value !== null && ( !is_array( $value ) || ( $value && array_keys( $value ) === range( 0, count( $value ) - 1 ) ) ) )
            throw new expCodeException( 422, 'settings.json must be an object.' );
        eZPreferences::setValue( $which === 'keybindings' ? self::KEYBINDINGS : self::SETTINGS, (string)$text );
    }
}
