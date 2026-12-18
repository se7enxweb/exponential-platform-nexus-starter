<?php
/**
 * File containing the expCodeAi class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The optional AI panel, through expai (Exponential Intelligence): off unless code.ini [AiSettings] Ai=enabled and
 * expai itself is enabled and configured. Nothing is sent unless the user asks: a question, with the selection or the
 * open file only when the user ticks it. What is sent is what the browser has: secret values masked; files with
 * secrets are never sent. The answer is shown; inserting it is the user's choice.
 */
class expCodeAi
{
    const MAX_CONTEXT = 60000;

    /** @return string "" when available, else why not */
    public static function unavailable()
    {
        $ini = eZINI::instance( 'code.ini' );
        if ( !$ini->hasVariable( 'AiSettings', 'Ai' ) || $ini->variable( 'AiSettings', 'Ai' ) !== 'enabled' )
            return 'The AI panel is switched off (code.ini [AiSettings] Ai).';
        if ( !class_exists( 'expAiConfig' ) || !class_exists( 'expAiProviderRegistry' ) )
            return 'The AI panel needs the extension expai.';
        if ( !expAiConfig::instance()->isEnabled() )
            return 'Exponential Intelligence is switched off.';
        return '';
    }

    /**
     * @param string $question
     * @param string $context the selection or file the user chose to send ("" for none)
     * @param string $path
     * @param string $language
     * @return array text, model
     */
    public static function ask( $question, $context, $path, $language )
    {
        $why = self::unavailable();
        if ( $why !== '' )
            throw new expCodeException( 503, $why );
        $question = trim( (string)$question );
        if ( $question === '' )
            throw new expCodeException( 400, 'Ask a question.' );
        $context = (string)$context;
        if ( strlen( $context ) > self::MAX_CONTEXT )
            $context = substr( $context, 0, self::MAX_CONTEXT );
        $system = 'You help an administrator of an Exponential CMS installation with its templates (.tpl, the Exponential '
                . 'template language), settings (.ini), stylesheets, scripts and PHP. Answer briefly; give code in fenced blocks.';
        $user = $question;
        if ( $context !== '' )
            $user .= "\n\nFile: " . $path . ' (' . $language . ")\n```\n" . $context . "\n```";
        try
        {
            $provider = expAiProviderRegistry::instance()->providerFor( '' );
            $answer = $provider->send( array( 'system' => $system, 'messages' => array( array( 'role' => 'user', 'content' => $user ) ), 'max_tokens' => 2000 ) );
        }
        catch ( Exception $e )
        {
            throw new expCodeException( 502, 'The AI did not answer: %error', array( 'error' => substr( $e->getMessage(), 0, 300 ) ) );
        }
        $text = '';
        foreach ( isset( $answer['content'] ) ? (array)$answer['content'] : array() as $block )
            if ( is_array( $block ) && ( $block['type'] ?? '' ) === 'text' )
                $text .= (string)$block['text'];
        if ( class_exists( 'expAuditHook' ) )
            expAuditHook::emit( 'system.code.ai.ask', array( 'object' => array( 'type' => 'file', 'id' => (string)$path ), 'verb' => 'read', 'source' => 'exp_code',
                                                             'context_bytes' => strlen( $context ) ) );
        return array( 'text' => $text, 'model' => method_exists( $provider, 'modelName' ) ? $provider->modelName() : '' );
    }
}
