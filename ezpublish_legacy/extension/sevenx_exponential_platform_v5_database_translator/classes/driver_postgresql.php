<?php
/**
 * QueryTranslatorDriverPostgreSQLDB
 *
 * PostgreSQL DB handler override for Ibexa DXP 5.0+.
 *
 * Subclasses eZPostgreSQLDB and intercepts every SQL query via query() and every
 * result array via arrayQuery(), delegating all translation work to
 * QueryTranslatorSQLRewriter.
 *
 * Why both methods are overridden:
 *   query()      — rewrites SQL for INSERT, UPDATE, DELETE, and SELECT.
 *   arrayQuery() — eZPostgreSQLDB::arrayQuery() calls $this->query() internally
 *                  (same pattern as MySQL) so SQL is already rewritten; arrayQuery()
 *                  is overridden here solely to remap Ibexa 5.0 column names in
 *                  result rows back to the legacy names the kernel expects.
 *
 * Activated via:
 *   DatabaseSettings.ImplementationAlias[ezpostgresql]=QueryTranslatorDriverPostgreSQLDB
 *   (and aliases: postgres, postgresql, pgsql)
 *
 * @see classes/sql_rewriter.php  QueryTranslatorSQLRewriter
 * @see doc/THEORY.md
 */

require_once __DIR__ . '/sql_rewriter.php';

class QueryTranslatorDriverPostgreSQLDB extends eZPostgreSQLDB
{
    /**
     * {@inheritdoc}
     *
     * Rewrites legacy eZ table and column names before executing any statement.
     */
    function query( $sql, $server = false )
    {
        $sql = QueryTranslatorSQLRewriter::rewriteSQL( $sql, false );
        return parent::query( $sql, $server );
    }

    /**
     * {@inheritdoc}
     *
     * eZPostgreSQLDB::arrayQuery() calls $this->query() internally so SQL
     * rewriting is handled there; this override adds result-row remapping so
     * Ibexa 5.0 column names are aliased back to the legacy names.
     */
    function arrayQuery( $sql, $params = array(), $server = false )
    {
        $sql    = QueryTranslatorSQLRewriter::rewriteSQL( $sql, false );
        $result = parent::arrayQuery( $sql, $params, $server );

        if ( is_array( $result ) )
        {
            return array_map(
                function ( $row ) {
                    return is_array( $row )
                        ? QueryTranslatorSQLRewriter::remapResultRow( $row )
                        : $row;
                },
                $result
            );
        }

        return $result;
    }

    /**
     * {@inheritdoc}
     *
     * The legacy kernel asks for the id of the row it just inserted with currval() on the
     * sequence "<legacy table>_<column>_seq". The row went to the Platform table, whose
     * column is fed by the Platform's own sequence, so the sequence is looked up on the
     * Platform table (pg_get_serial_sequence). Falls back to the legacy name when the
     * Platform column has no owned sequence.
     */
    function lastSerialID( $table = false, $column = 'id' )
    {
        if ( $table !== false && $this->isConnected() )
        {
            $platformTable = QueryTranslatorSQLRewriter::platformTableName( $table );
            if ( $platformTable !== $table )
            {
                $result = @pg_query_params( $this->DBConnection,
                                            'SELECT currval( pg_get_serial_sequence( $1, $2 ) )',
                                            array( $platformTable, $column ) );
                if ( $result )
                {
                    $row = pg_fetch_row( $result, 0 );
                    if ( $row !== false && $row[0] !== null )
                        return (int)$row[0];
                }
            }
        }
        return parent::lastSerialID( $table, $column );
    }

    /**
     * {@inheritdoc}
     *
     * PostgreSQL's built-in md5() (hexadecimal, like the legacy driver's
     * encode(digest(..., 'md5'), 'hex')), so the Platform database needs no pgcrypto.
     */
    function md5( $str )
    {
        return " md5( $str ) ";
    }
}
