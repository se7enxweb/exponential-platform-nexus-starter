<?php
/**
 * File containing the expLayoutsCoreUpgradeStepSpecHistoryTable class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package explayouts_core
 */

/**
 * The history table of the layout spec service (explayouts_spec_history), on every engine, through
 * expLayoutsCoreSpecTables::install(). Listed in extension/explayouts_core/settings/upgrade.ini.append.php, so
 * ./console exp:upgrade --apply creates it.
 */
class expLayoutsCoreUpgradeStepSpecHistoryTable extends expUpgradeBaseStep
{
    public function id()
    {
        return '6.0.15-explayouts-spec-history-table';
    }

    public function stage()
    {
        return 'database';
    }

    public function description()
    {
        return 'The change history of layout drafts made through layout specs (table explayouts_spec_history)';
    }

    public function detect( expUpgradeContext $context )
    {
        $exists = expLayoutsCoreSpecTables::exists( $context->db() );
        if ( $exists === null )
            return self::effect( self::UNKNOWN, 'cannot tell whether explayouts_spec_history exists' );
        return $exists ? self::effect( self::PRESENT, 'explayouts_spec_history exists' ) : self::effect( self::MISSING, 'explayouts_spec_history is missing' );
    }

    public function plan( expUpgradeContext $context )
    {
        return expLayoutsCoreSpecTables::exists( $context->db() ) === true ? array() : array( 'create the table explayouts_spec_history' );
    }

    public function apply( expUpgradeContext $context )
    {
        $messages = array();
        if ( !expLayoutsCoreSpecTables::install( $context->db(), $messages ) )
            throw new RuntimeException( implode( '; ', $messages ) );
        return $messages;
    }
}
