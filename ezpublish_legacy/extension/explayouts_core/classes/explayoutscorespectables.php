<?php
/**
 * File containing the expLayoutsCoreSpecTables class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package explayouts_core
 */

/**
 * The history table of the layout spec service on any engine (MySQL/MariaDB, PostgreSQL, SQLite, Oracle with ezoracle, MongoDB):
 * whether they exist, and creating them from extension/explayouts_core/share/db_schema.dba through the engine's schema
 * handler, as the kernel creates its own feature tables (expPasskeySchema).
 */
class expLayoutsCoreSpecTables
{
    const TABLE = 'explayouts_spec_history';

    /** @return array table name => definition */
    public static function definition()
    {
        $file = dirname( __DIR__ ) . '/share/db_schema.dba';
        $schema = is_readable( $file ) ? eZDbSchema::read( $file, true ) : array();
        if ( isset( $schema['schema'] ) )
            $schema = $schema['schema'];
        return isset( $schema[self::TABLE] ) ? array( self::TABLE => $schema[self::TABLE] ) : array();
    }

    /**
     * @param eZDBInterface|null $db
     * @return bool|null null when it cannot be told
     */
    public static function exists( $db = null )
    {
        $db = $db ?: eZDB::instance();
        // the engine helpers of the kernel's audit index (Exponential 6.0.15 and later)
        if ( !class_exists( 'expAuditIndexSchema' ) )
            return null;
        $type = expAuditIndexSchema::type( $db );
        $t = self::TABLE;
        switch ( $type )
        {
            case 'sqlite':
                $rows = expAuditIndexSchema::tryArrayQuery( $db, "SELECT name FROM sqlite_master WHERE type = 'table' AND name = '$t'" );
                break;
            case 'mysql':
                $rows = expAuditIndexSchema::tryArrayQuery( $db, "SELECT table_name AS name FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = '$t'" );
                break;
            case 'postgresql':
                $rows = expAuditIndexSchema::tryArrayQuery( $db, "SELECT relname AS name FROM pg_class WHERE relkind = 'r' AND relname = '$t'" );
                break;
            case 'oracle':
                $rows = expAuditIndexSchema::tryArrayQuery( $db, "SELECT table_name AS name FROM user_tables WHERE table_name = '" . strtoupper( $t ) . "'" );
                break;
            case 'mongodb':
                $rows = null;
                if ( method_exists( $db, 'listCollectionNames' ) )
                {
                    try
                    {
                        $rows = in_array( $t, (array)$db->listCollectionNames(), true ) ? array( 1 ) : array();
                    }
                    catch ( Throwable $e )
                    {
                        $rows = null;
                    }
                }
                break;
            default:
                $rows = null;
        }
        return $rows === null ? null : count( $rows ) > 0;
    }

    /**
     * Creates the table when it is missing.
     *
     * @param eZDBInterface|null $db
     * @param string[] $messages
     * @return bool whether the table exists afterwards
     */
    public static function install( $db = null, &$messages = array() )
    {
        $db = $db ?: eZDB::instance();
        $exists = self::exists( $db );
        if ( $exists === true )
        {
            $messages[] = 'the table ' . self::TABLE . ' exists already';
            return true;
        }
        if ( $exists === null )
        {
            $messages[] = 'cannot tell whether the table ' . self::TABLE . ' exists on this database';
            return false;
        }
        $schema = self::definition();
        if ( !$schema )
        {
            $messages[] = 'extension/explayouts_core/share/db_schema.dba has no ' . self::TABLE . ' table';
            return false;
        }
        $type = expAuditIndexSchema::type( $db );
        $handler = eZDbSchema::instance( array( 'type' => $type === 'mongodb' ? $db->databaseName() : $type,
                                                'instance' => $db, 'schema' => $schema ) );
        if ( !$handler )
        {
            $messages[] = "no schema handler for $type";
            return false;
        }
        $wrap = $type === 'sqlite';
        if ( $wrap )
            $db->begin();
        $ok = $handler->insertSchema( array( 'schema' => true, 'data' => false, 'table_type' => $type === 'mysql' ? 'innodb' : '' ) );
        if ( $wrap )
            $ok = $db->commit() && $ok;
        $messages[] = $ok ? 'created ' . self::TABLE : 'could not create ' . self::TABLE;
        return $ok && self::exists( $db ) === true;
    }

    /**
     * The SQL that would create the table on an engine, without a database (for the dry run and the engine tests).
     *
     * @param string $type mysql, postgresql, sqlite, oracle
     * @return string
     */
    public static function sql( $type )
    {
        $handler = eZDbSchema::instance( array( 'type' => $type, 'instance' => null, 'schema' => self::definition() ) );
        if ( !$handler )
            return '';
        return (string)$handler->generateSchemaFile( self::definition(), array( 'schema' => true, 'data' => false,
                                                                                    'table_type' => $type === 'mysql' ? 'innodb' : '' ) );
    }
}
