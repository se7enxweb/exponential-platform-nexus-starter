<?php
/**
 * File containing the expCodeUpgradeStepDraftTable class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The drafts table of Exponential Code (exp_code_draft), on every engine, through expCodeSchema::install().
 * Listed in extension/exp_code/settings/upgrade.ini.append.php, so ./console exp:upgrade --apply creates it.
 */
class expCodeUpgradeStepDraftTable extends expUpgradeBaseStep
{
    public function id()
    {
        return '6.0.15-exp-code-draft-table';
    }

    public function stage()
    {
        return 'database';
    }

    public function description()
    {
        return 'The drafts of Exponential Code (table exp_code_draft)';
    }

    public function detect( expUpgradeContext $context )
    {
        $exists = expCodeSchema::exists( $context->db() );
        if ( $exists === null )
            return self::effect( self::UNKNOWN, 'cannot tell whether exp_code_draft exists' );
        return $exists ? self::effect( self::PRESENT, 'exp_code_draft exists' ) : self::effect( self::MISSING, 'exp_code_draft is missing' );
    }

    public function plan( expUpgradeContext $context )
    {
        return expCodeSchema::exists( $context->db() ) === true ? array() : array( 'create the table exp_code_draft' );
    }

    public function apply( expUpgradeContext $context )
    {
        $messages = array();
        if ( !expCodeSchema::install( $context->db(), $messages ) )
            throw new RuntimeException( implode( '; ', $messages ) );
        return $messages;
    }
}
