<?php
/**
 * bin/php/sevenx2fasortkeys.php (sevenxAuthentication2faSortKeys::rewrite()): every version and language of every
 * 2FA field gets the key of sortKeyFor(), across batch boundaries; a dry run changes nothing; a second run changes
 * nothing; rows of other datatypes are never touched. Runs on a database of synthetic rows held in memory.
 */

use PHPUnit\Framework\TestCase;

/** The few statements rewrite() sends, answered from an array of rows */
class SortKeyRewriteFakeDb
{
    public $rows = array();
    public $updates = 0;

    public function escapeString( $s )
    {
        return str_replace( "'", "''", (string)$s );
    }

    public function arrayQuery( $sql, $params = array() )
    {
        if ( !preg_match( "/data_type_string = '([^']+)' AND id (>|=) (\d+)/", $sql, $m ) )
            return false;
        $out = array();
        foreach ( $this->rows as $row )
        {
            if ( $row['data_type_string'] === $m[1] && ( $m[2] === '>' ? $row['id'] > (int)$m[3] : $row['id'] === (int)$m[3] ) )
                $out[] = $row;
        }
        usort( $out, function ( $a, $b ) {
            return array( $a['id'], $a['version'], $a['language_code'] ) <=> array( $b['id'], $b['version'], $b['language_code'] );
        } );
        return isset( $params['limit'] ) ? array_slice( $out, 0, $params['limit'] ) : $out;
    }

    public function query( $sql )
    {
        if ( !preg_match( "/SET sort_key_string = '([^']*)' WHERE id = (\d+) AND version = (\d+) AND language_code = '([^']+)' AND data_type_string = '([^']+)'/", $sql, $m ) )
            return false;
        foreach ( $this->rows as $i => $row )
        {
            if ( $row['id'] === (int)$m[2] && $row['version'] === (int)$m[3] && $row['language_code'] === $m[4] && $row['data_type_string'] === $m[5] )
            {
                $this->rows[$i]['sort_key_string'] = $m[1];
                $this->updates++;
            }
        }
        return true;
    }
}

class SortKeyRewriteTest extends TestCase
{
    /** @return SortKeyRewriteFakeDb 2FA rows stored as up to 1.0.22 did (the value as the key), plus other rows */
    protected function database()
    {
        $db = new SortKeyRewriteFakeDb();
        for ( $id = 1; $id <= 61; $id++ )
        {
            foreach ( range( 1, $id % 3 === 0 ? 1 : 3 ) as $version )
            {
                foreach ( $id % 5 === 0 ? array( 'eng-GB', 'ger-DE' ) : array( 'eng-GB' ) as $language )
                {
                    switch ( ( $id + $version ) % 4 )
                    {
                        case 0: $json = '{"method":"totp","secret":"SYNTHETIC' . $id . '","verified":true,"recovery":{"salt":"s","hashes":["h"]}}'; break;
                        case 1: $json = '{"method":"email","secret":"","verified":false}'; break;
                        case 2: $json = '{"method":"totp","secret":"SYNTHETIC' . $id . '","verified":false}'; break;
                        default: $json = '';
                    }
                    $db->rows[] = array( 'id' => $id, 'version' => $version, 'language_code' => $language,
                                         'data_type_string' => 'sevenxauthentication2fa', 'data_text' => $json, 'sort_key_string' => $json );
                }
            }
            $db->rows[] = array( 'id' => 1000 + $id, 'version' => 1, 'language_code' => 'eng-GB',
                                 'data_type_string' => 'ezstring', 'data_text' => 'other', 'sort_key_string' => 'other' );
        }
        return $db;
    }

    public function testDryRunCountsAndChangesNothing()
    {
        $db = $this->database();
        $before = $db->rows;
        $counts = sevenxAuthentication2faSortKeys::rewrite( $db, true, 7 );
        $this->assertSame( $before, $db->rows );
        $this->assertSame( 0, $db->updates );
        $this->assertGreaterThan( 0, $counts['changed'] );
        $this->assertSame( count( array_filter( $before, function ( $r ) { return $r['data_type_string'] === 'sevenxauthentication2fa'; } ) ), $counts['rows'] );
    }

    public function testEveryRowGetsItsKeyAcrossBatchesAndASecondRunChangesNothing()
    {
        foreach ( array( 1, 2, 7, 500 ) as $batch )
        {
            $db = $this->database();
            $dry = sevenxAuthentication2faSortKeys::rewrite( $db, true, $batch );
            $counts = sevenxAuthentication2faSortKeys::rewrite( $db, false, $batch );
            $this->assertSame( $dry, $counts, "batch $batch: the dry run counted what the run changed" );
            foreach ( $db->rows as $row )
            {
                if ( $row['data_type_string'] !== 'sevenxauthentication2fa' )
                {
                    $this->assertSame( 'other', $row['sort_key_string'] );
                    continue;
                }
                $this->assertSame( sevenxAuthentication2fa::sortKeyFor( $row['data_text'] ), $row['sort_key_string'], "batch $batch, id {$row['id']}" );
                $this->assertStringNotContainsString( 'SYNTHETIC', $row['sort_key_string'] );
            }
            $again = sevenxAuthentication2faSortKeys::rewrite( $db, false, $batch );
            $this->assertSame( 0, $again['changed'], "batch $batch: idempotent" );
            $this->assertSame( $counts['rows'], $again['rows'] );
        }
    }

    public function testUnreadableRowsAreAFailure()
    {
        $db = $this->createStub( SortKeyRewriteFakeDb::class );
        $db->method( 'arrayQuery' )->willReturn( false );
        $this->assertFalse( sevenxAuthentication2faSortKeys::rewrite( $db, false ) );
    }
}
