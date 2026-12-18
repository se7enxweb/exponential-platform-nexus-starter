<?php
/**
 * File containing the expCodeDraft class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * A user's draft of one file (table exp_code_draft): kept until it is published or discarded. base_hash is the
 * SHA-256 of the file the draft started from; a draft whose file changed since is "outdated" and opens as a compare.
 * Secret values are stored masked (expCodeSecrets), as the browser had them.
 */
class expCodeDraft extends eZPersistentObject
{
    public static function definition()
    {
        return array(
            'fields' => array(
                'id' => array( 'name' => 'ID', 'datatype' => 'integer', 'default' => 0, 'required' => true ),
                'user_id' => array( 'name' => 'UserID', 'datatype' => 'integer', 'default' => 0, 'required' => true ),
                'path' => array( 'name' => 'Path', 'datatype' => 'string', 'default' => '', 'required' => true ),
                'path_hash' => array( 'name' => 'PathHash', 'datatype' => 'string', 'default' => '', 'required' => true ),
                'content' => array( 'name' => 'Content', 'datatype' => 'text', 'default' => '', 'required' => false ),
                'base_hash' => array( 'name' => 'BaseHash', 'datatype' => 'string', 'default' => '', 'required' => true ),
                'created' => array( 'name' => 'Created', 'datatype' => 'integer', 'default' => 0, 'required' => true ),
                'modified' => array( 'name' => 'Modified', 'datatype' => 'integer', 'default' => 0, 'required' => true ),
            ),
            'keys' => array( 'id' ),
            'increment_key' => 'id',
            'class_name' => 'expCodeDraft',
            'sort' => array( 'modified' => 'desc' ),
            'name' => 'exp_code_draft',
        );
    }

    /** @return string */
    public static function hashOf( $path )
    {
        return hash( 'sha256', (string)$path );
    }

    /**
     * @param int $userID
     * @param string $path
     * @return expCodeDraft|null
     */
    public static function fetchFor( $userID, $path )
    {
        return eZPersistentObject::fetchObject( self::definition(), null,
                                                array( 'user_id' => (int)$userID, 'path_hash' => self::hashOf( $path ) ), true );
    }

    /**
     * The drafts of a user, newest first, without their content.
     *
     * @param int $userID
     * @return array[] path, base_hash, modified
     */
    public static function listFor( $userID )
    {
        $rows = eZPersistentObject::fetchObjectList( self::definition(), array( 'path', 'base_hash', 'created', 'modified' ),
                                                     array( 'user_id' => (int)$userID ), array( 'modified' => 'desc' ), null, false );
        $list = array();
        foreach ( (array)$rows as $row )
            $list[] = array( 'path' => (string)$row['path'], 'base_hash' => (string)$row['base_hash'],
                             'created' => (int)$row['created'], 'modified' => (int)$row['modified'] );
        return $list;
    }

    /**
     * Creates or updates the user's draft of a file.
     *
     * @param int $userID
     * @param string $path
     * @param string $content
     * @param string $baseHash
     * @return expCodeDraft
     */
    public static function saveFor( $userID, $path, $content, $baseHash )
    {
        $now = time();
        $draft = self::fetchFor( $userID, $path );
        if ( !$draft )
        {
            $draft = new expCodeDraft( array( 'user_id' => (int)$userID, 'path' => (string)$path, 'path_hash' => self::hashOf( $path ),
                                              'created' => $now ) );
        }
        $draft->setAttribute( 'content', (string)$content );
        $draft->setAttribute( 'base_hash', (string)$baseHash );
        $draft->setAttribute( 'modified', $now );
        $draft->store();
        return $draft;
    }

    /**
     * @param int $userID
     * @param string $path
     * @return bool whether there was one
     */
    public static function discardFor( $userID, $path )
    {
        $draft = self::fetchFor( $userID, $path );
        if ( !$draft )
            return false;
        $draft->remove();
        return true;
    }

    /**
     * @param int $userID
     * @return int how many drafts the user has
     */
    public static function countFor( $userID )
    {
        return (int)eZPersistentObject::count( self::definition(), array( 'user_id' => (int)$userID ) );
    }

    /** @return int every draft of every user */
    public static function countAll()
    {
        return (int)eZPersistentObject::count( self::definition() );
    }
}
