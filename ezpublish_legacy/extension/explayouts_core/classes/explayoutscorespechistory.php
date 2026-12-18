<?php
/**
 * One change the layout spec service made: a row of explayouts_spec_history.
 *
 * revision counts per layout identifier from 1; the unique key (layout_identifier, revision) is what lets only one
 * of two changes made at the same time on one draft be written. before_data is the draft as it was (the layout
 * document of the transfer format as JSON, '' when there was no draft), before_hash and after_hash the fingerprints
 * of the draft before and after (expLayoutsCoreSpecFormat::fingerprint()). summary is JSON: what was changed.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreSpecHistory extends eZPersistentObject
{
    public static function definition()
    {
        return array(
            'fields' => array(
                'id' => array( 'name' => 'ID', 'datatype' => 'integer', 'default' => 0, 'required' => true ),
                'layout_identifier' => array( 'name' => 'LayoutIdentifier', 'datatype' => 'string', 'default' => '', 'required' => true ),
                'layout_id' => array( 'name' => 'LayoutID', 'datatype' => 'integer', 'default' => 0, 'required' => false ),
                'revision' => array( 'name' => 'Revision', 'datatype' => 'integer', 'default' => 0, 'required' => true ),
                'operation' => array( 'name' => 'Operation', 'datatype' => 'string', 'default' => '', 'required' => true ),
                'channel' => array( 'name' => 'Channel', 'datatype' => 'string', 'default' => '', 'required' => false ),
                'user_id' => array( 'name' => 'UserID', 'datatype' => 'integer', 'default' => 0, 'required' => false ),
                'created' => array( 'name' => 'Created', 'datatype' => 'integer', 'default' => 0, 'required' => false ),
                'idempotency_key' => array( 'name' => 'IdempotencyKey', 'datatype' => 'string', 'default' => '', 'required' => false ),
                'request_hash' => array( 'name' => 'RequestHash', 'datatype' => 'string', 'default' => '', 'required' => false ),
                'before_hash' => array( 'name' => 'BeforeHash', 'datatype' => 'string', 'default' => '', 'required' => false ),
                'after_hash' => array( 'name' => 'AfterHash', 'datatype' => 'string', 'default' => '', 'required' => false ),
                'before_data' => array( 'name' => 'BeforeData', 'datatype' => 'string', 'default' => '', 'required' => false ),
                'summary' => array( 'name' => 'Summary', 'datatype' => 'string', 'default' => '', 'required' => false ),
                'reverted_by' => array( 'name' => 'RevertedBy', 'datatype' => 'integer', 'default' => 0, 'required' => false ),
            ),
            'keys' => array( 'id' ),
            'increment_key' => 'id',
            'class_name' => 'expLayoutsCoreSpecHistory',
            'sort' => array( 'revision' => 'desc' ),
            'name' => 'explayouts_spec_history',
        );
    }

    public static function fetch( $id )
    {
        return eZPersistentObject::fetchObject( self::definition(), null, array( 'id' => (int)$id ), true );
    }

    /**
     * The changes of a layout, newest first.
     */
    public static function fetchByIdentifier( $identifier, $limit = 50, $offset = 0 )
    {
        $list = eZPersistentObject::fetchObjectList( self::definition(), null, array( 'layout_identifier' => (string)$identifier ),
            array( 'revision' => 'desc' ), array( 'offset' => (int)$offset, 'length' => (int)$limit ), true );
        return is_array( $list ) ? $list : array();
    }

    public static function fetchByKey( $identifier, $key )
    {
        if ( (string)$key === '' )
            return null;
        return eZPersistentObject::fetchObject( self::definition(), null,
            array( 'layout_identifier' => (string)$identifier, 'idempotency_key' => (string)$key ), true );
    }

    /**
     * The highest revision of a layout, 0 when it has none.
     */
    public static function lastRevision( $identifier )
    {
        $list = eZPersistentObject::fetchObjectList( self::definition(), array( 'revision' ), array( 'layout_identifier' => (string)$identifier ),
            array( 'revision' => 'desc' ), array( 'offset' => 0, 'length' => 1 ), false );
        return is_array( $list ) && isset( $list[0]['revision'] ) ? (int)$list[0]['revision'] : 0;
    }

    /**
     * Removes the oldest rows of a layout beyond the newest $keep.
     *
     * @return int rows removed
     */
    public static function prune( $identifier, $keep )
    {
        $keep = max( 1, (int)$keep );
        $last = self::lastRevision( $identifier );
        if ( $last <= $keep )
            return 0;
        $old = eZPersistentObject::fetchObjectList( self::definition(), null,
            array( 'layout_identifier' => (string)$identifier, 'revision' => array( '<=', $last - $keep ) ), null, null, true );
        $count = 0;
        foreach ( is_array( $old ) ? $old : array() as $row )
        {
            $row->remove();
            $count++;
        }
        return $count;
    }

    public function summaryData()
    {
        $data = json_decode( (string)$this->attribute( 'summary' ), true );
        return is_array( $data ) ? $data : array();
    }

    public function beforeDocument()
    {
        $data = (string)$this->attribute( 'before_data' );
        if ( $data === '' )
            return null;
        $decoded = json_decode( $data, true );
        return is_array( $decoded ) ? $decoded : null;
    }

    /**
     * The row for a client: without the snapshot.
     */
    public function toArray()
    {
        return array(
            'id' => (int)$this->attribute( 'id' ),
            'layout' => (string)$this->attribute( 'layout_identifier' ),
            'layout_id' => (int)$this->attribute( 'layout_id' ),
            'revision' => (int)$this->attribute( 'revision' ),
            'operation' => (string)$this->attribute( 'operation' ),
            'channel' => (string)$this->attribute( 'channel' ),
            'user_id' => (int)$this->attribute( 'user_id' ),
            'created' => (int)$this->attribute( 'created' ),
            'before' => (string)$this->attribute( 'before_hash' ),
            'after' => (string)$this->attribute( 'after_hash' ),
            'reverted_by' => (int)$this->attribute( 'reverted_by' ),
            'summary' => $this->summaryData(),
        );
    }
}
