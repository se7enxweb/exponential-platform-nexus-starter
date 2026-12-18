<?php
/**
 * sevenx_authentication_2fa - 7x Two-Factor and Social Authentication extension
 * Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 */

/**
 * Rewrites the sort keys of the 2FA fields stored before 1.0.23, which held the whole stored value (the secret, the
 * recovery hashes, the app passwords), to the key of sevenxAuthentication2fa::sortKeyFor(): '1' or ''. Every version
 * and language of every 2FA field; a row that already has the right key is left alone, so it can run any number of
 * times. Reads nothing but the 2FA rows and returns counts only (bin/php/sevenx2fasortkeys.php).
 */
class sevenxAuthentication2faSortKeys
{
    const DATA_TYPE_STRING = 'sevenxauthentication2fa';

    /**
     * @param object $db eZDB (arrayQuery(), query(), escapeString())
     * @param bool $dryRun count the rows that would change, change nothing
     * @param int $batch rows read at a time
     * @return array|false rows, active (second step on), changed (or would change); false when the rows cannot be read
     */
    public static function rewrite( $db, $dryRun, $batch = 500 )
    {
        $type = $db->escapeString( self::DATA_TYPE_STRING );
        $select = "SELECT id, version, language_code, data_text, sort_key_string FROM ezcontentobject_attribute WHERE data_type_string = '$type'";
        $counts = array( 'rows' => 0, 'active' => 0, 'changed' => 0 );
        $lastId = 0;
        do
        {
            $rows = $db->arrayQuery( "$select AND id > " . (int)$lastId . ' ORDER BY id, version, language_code', array( 'limit' => (int)$batch ) );
            if ( !is_array( $rows ) )
                return false;
            $more = count( $rows ) === (int)$batch;
            if ( $more )
            {
                // The batch ends at an id boundary: every version and language of the last id is read now, so the
                // next "id > last" skips none of them
                $boundary = (int)$rows[count( $rows ) - 1]['id'];
                $tail = $db->arrayQuery( "$select AND id = $boundary" );
                if ( !is_array( $tail ) )
                    return false;
                $rows = array_merge( array_values( array_filter( $rows, function ( $row ) use ( $boundary ) {
                    return (int)$row['id'] !== $boundary;
                } ) ), $tail );
            }
            foreach ( $rows as $row )
            {
                $counts['rows']++;
                $lastId = max( $lastId, (int)$row['id'] );
                $key = sevenxAuthentication2fa::sortKeyFor( $row['data_text'] );
                if ( $key === '1' )
                    $counts['active']++;
                if ( (string)$row['sort_key_string'] === $key )
                    continue;
                $counts['changed']++;
                if ( !$dryRun )
                {
                    $db->query( "UPDATE ezcontentobject_attribute SET sort_key_string = '" . $db->escapeString( $key ) . "'"
                              . ' WHERE id = ' . (int)$row['id'] . ' AND version = ' . (int)$row['version']
                              . " AND language_code = '" . $db->escapeString( (string)$row['language_code'] ) . "'"
                              . " AND data_type_string = '$type'" );
                }
            }
        }
        while ( $more );
        return $counts;
    }
}
