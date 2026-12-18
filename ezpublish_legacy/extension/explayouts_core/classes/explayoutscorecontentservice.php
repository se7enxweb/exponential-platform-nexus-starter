<?php
/**
 * Content for layouts, draft first: creates and updates content objects as DRAFTS, publishes them in a separate,
 * explicit step, and reads them back in the same form. One service for the console (exp:layouts:site), the tron
 * program "layouts", the site builder and your own code; none of them needs an AI provider.
 *
 * What it guarantees:
 *
 * - Drafts first. put() writes a draft version (a new object: version 1 under its parent, not yet a node); nothing is
 *   published unless publish() is called (or put() is given publish). publish() runs the kernel's content/publish
 *   operation, so an approval workflow holds the version (status "pending") like any publish in the editor.
 * - Policies, as the user the service runs as: creating needs content/create in the parent for the class and
 *   language, changing and publishing content/edit of the object, reading content/read. The console without --login
 *   trusts the shell account, as every console command does.
 * - Idempotent by remote id. Every object is addressed by its remote id; put() with values the object holds already
 *   (its open draft by this user, else its published version) writes nothing ("unchanged"). An open draft by the same
 *   user is changed in place, not stacked.
 * - Checked input. Only the datatypes of expLayoutsCoreContentFields are written; values are checked against the
 *   class (unknown and required fields, lengths, options, plain text without markup, safe links); rich text
 *   (ezxmltext) is HTML cleaned through an allowlist and converted by expLayoutsCoreSiteSpecXmlText.
 * - Dry runs. Every change can be a dry run: the same checks, the diff, and nothing written (no URL registered).
 * - All or nothing. A draft is written in one transaction.
 * - Audited: data.explayouts_core.content.change with the operation, the channel and the remote id.
 *
 * Every method returns an array with 'ok'; a failure has 'error' (code, message) and, for input, 'errors'. Codes:
 * access_denied, invalid_item, parent_not_found, parent_not_published, class_not_found, invalid_field, unknown_field,
 * required_field, markup_not_allowed, unsafe_url, not_found, conflict, write_failed, publish_failed.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreContentService
{
    const AUDIT_CHANGE = 'data.explayouts_core.content.change';

    /** @var eZUser|null */
    protected $user;
    protected $channel;
    protected $trusted;
    protected $classes = array();

    /**
     * @param array $options user (eZUser, default the current user), channel (recorded with every change), trusted
     *                       (no policy check; for the console's shell account only)
     */
    public function __construct( array $options = array() )
    {
        $this->user = isset( $options['user'] ) ? $options['user'] : null;
        $this->channel = isset( $options['channel'] ) ? substr( preg_replace( '/[^a-z0-9_.\-]/', '', strtolower( (string)$options['channel'] ) ), 0, 32 ) : 'api';
        $this->trusted = !empty( $options['trusted'] );
    }

    protected static function fail( $code, $message, array $extra = array() )
    {
        return array( 'ok' => false, 'error' => array( 'code' => $code, 'message' => $message ) ) + $extra;
    }

    protected function user()
    {
        return $this->user ? $this->user : eZUser::currentUser();
    }

    protected function userId()
    {
        $user = $this->user();
        return $user ? (int)$user->attribute( 'contentobject_id' ) : 0;
    }

    /**
     * Runs $fn with the service's user as the current user of the request (the kernel's operations and checks ask
     * the current user); only in the user instance cache, never in the session, and put back afterwards.
     */
    protected function asUser( $fn )
    {
        if ( !$this->user )
            return $fn();
        $had = array_key_exists( 'eZUserGlobalInstance_', $GLOBALS );
        $before = $had ? $GLOBALS['eZUserGlobalInstance_'] : null;
        $GLOBALS['eZUserGlobalInstance_'] = $this->user;
        try
        {
            return $fn();
        }
        finally
        {
            if ( $had )
                $GLOBALS['eZUserGlobalInstance_'] = $before;
            else
                unset( $GLOBALS['eZUserGlobalInstance_'] );
        }
    }

    protected function record( array $data )
    {
        if ( !class_exists( 'expAudit' ) )
            return;
        try
        {
            expAudit::event( self::AUDIT_CHANGE, array_filter( $data, function ( $v ) { return $v !== null; } ) );
        }
        catch ( Exception $e )
        {
            eZDebug::writeError( 'Audit event not written: ' . $e->getMessage(), __METHOD__ );
        }
    }

    // ------------------------------------------------------------------ classes

    /**
     * The classes and their fields, as expLayoutsCoreContentFields checks them.
     *
     * @param string[] $identifiers
     * @return array ok, classes (identifier => { identifier, name, container, fields }), unknown
     */
    public function classCatalog( array $identifiers )
    {
        $classes = array();
        $unknown = array();
        foreach ( $identifiers as $identifier )
        {
            $class = $this->classInfo( (string)$identifier );
            if ( $class )
                $classes[(string)$identifier] = $class;
            else
                $unknown[] = (string)$identifier;
        }
        return array( 'ok' => true, 'classes' => $classes, 'unknown' => $unknown );
    }

    protected function classInfo( $identifier )
    {
        if ( array_key_exists( $identifier, $this->classes ) )
            return $this->classes[$identifier];
        $class = eZContentClass::fetchByIdentifier( $identifier );
        if ( !$class instanceof eZContentClass )
            return $this->classes[$identifier] = null;
        $fields = array();
        foreach ( $class->fetchAttributes() as $attribute )
        {
            $datatype = (string)$attribute->attribute( 'data_type_string' );
            $options = array();
            $multiple = false;
            if ( $datatype === 'ezselection' )
            {
                $content = $attribute->content();
                foreach ( isset( $content['options'] ) ? $content['options'] : array() as $option )
                    $options[] = (string)$option['name'];
                $multiple = !empty( $content['is_multiselect'] );
            }
            $fields[(string)$attribute->attribute( 'identifier' )] = array(
                'datatype' => $datatype,
                'name' => (string)$attribute->attribute( 'name' ),
                'required' => (bool)$attribute->attribute( 'is_required' ),
                'max_length' => $datatype === 'ezstring' ? (int)$attribute->attribute( 'data_int1' ) : 0,
                'options' => $options,
                'multiple' => $multiple,
                'translatable' => (bool)$attribute->attribute( 'can_translate' ),
                'supported' => expLayoutsCoreContentFields::supported( $datatype ),
            );
        }
        return $this->classes[$identifier] = array(
            'identifier' => $identifier,
            'id' => (int)$class->attribute( 'id' ),
            'name' => (string)$class->attribute( 'name' ),
            'container' => (bool)$class->attribute( 'is_container' ),
            'fields' => $fields,
        );
    }

    // ------------------------------------------------------------------ reading

    /**
     * @param int|array $ref a node id, an object id as array( 'object_id' => ), or array( 'remote_id' => )
     * @return eZContentObject|null
     */
    protected function objectOf( $ref )
    {
        if ( is_array( $ref ) && isset( $ref['remote_id'] ) )
            return eZContentObject::fetchByRemoteID( (string)$ref['remote_id'] );
        if ( is_array( $ref ) && isset( $ref['object_id'] ) )
            return eZContentObject::fetch( (int)$ref['object_id'] );
        if ( is_int( $ref ) || ( is_string( $ref ) && ctype_digit( $ref ) ) )
        {
            $node = eZContentObjectTreeNode::fetch( (int)$ref );
            return $node instanceof eZContentObjectTreeNode ? $node->object() : null;
        }
        return null;
    }

    protected function can( eZContentObject $object, $function, $language = false )
    {
        if ( $this->trusted )
            return true;
        $userId = $this->userId();
        return $this->asUser( function () use ( $object, $function, $language, $userId ) {
            $r = $object->checkAccess( $function, false, false, false, $language, $userId );
            return !is_array( $r ) && (int)$r === 1;
        } );
    }

    /**
     * The newest open draft of the object by the service's user, or null.
     *
     * @return eZContentObjectVersion|null
     */
    protected function openDraft( eZContentObject $object )
    {
        $versions = eZPersistentObject::fetchObjectList( eZContentObjectVersion::definition(), null,
            array( 'contentobject_id' => (int)$object->attribute( 'id' ), 'creator_id' => $this->userId(),
                   'status' => array( array( eZContentObjectVersion::STATUS_DRAFT, eZContentObjectVersion::STATUS_INTERNAL_DRAFT ) ) ),
            array( 'version' => 'desc' ), array( 'offset' => 0, 'length' => 1 ), true );
        return $versions ? $versions[0] : null;
    }

    /**
     * The values of a version's supported fields in one language, as text (ezxmltext as HTML when $html).
     */
    protected function values( eZContentObject $object, $version, $language, array $class, $html, array &$skipped = null )
    {
        $values = array();
        $skipped = array();
        foreach ( (array)$object->fetchDataMap( (int)$version, $language ) as $identifier => $attribute )
        {
            $datatype = (string)$attribute->attribute( 'data_type_string' );
            if ( !expLayoutsCoreContentFields::supported( $datatype ) || ( $datatype === 'ezxmltext' && !class_exists( 'expLayoutsCoreSiteSpecXmlText' ) ) )
            {
                $skipped[] = (string)$identifier;
                continue;
            }
            $text = (string)$attribute->toString();
            if ( $datatype === 'ezxmltext' && $html )
            {
                $warnings = array();
                $text = expLayoutsCoreSiteSpecXmlText::toHtml( $text, array( 'eZURL', 'url' ), $warnings );
            }
            $values[(string)$identifier] = $text;
        }
        ksort( $values );
        return $values;
    }

    /**
     * Reads an object in the form put() takes: class, remote id, parent, language and fields (ezxmltext as HTML;
     * datatypes put() does not write are left out and listed in skipped).
     *
     * @param int|array $ref a node id, array( 'remote_id' => ) or array( 'object_id' => )
     * @param array $options version: current (the open draft of this user when there is one, else published), draft,
     *                       published; language
     */
    public function read( $ref, array $options = array() )
    {
        $object = $this->objectOf( $ref );
        if ( !$object instanceof eZContentObject )
            return self::fail( 'not_found', 'There is no such content.' );
        $published = (int)$object->attribute( 'status' ) === eZContentObject::STATUS_PUBLISHED;
        if ( !$this->can( $object, $published ? 'read' : 'edit' ) )
            return self::fail( 'not_found', 'There is no such content.' );   // not readable answers like missing
        $which = isset( $options['version'] ) ? (string)$options['version'] : 'current';
        $draft = $this->openDraft( $object );
        if ( $which === 'draft' && !$draft )
            return self::fail( 'not_found', 'There is no open draft of yours.' );
        if ( $which === 'published' && !$published )
            return self::fail( 'not_found', 'The content is not published.' );
        $version = ( $which === 'draft' || ( $which === 'current' && $draft ) ) ? (int)$draft->attribute( 'version' ) : (int)$object->attribute( 'current_version' );
        $language = isset( $options['language'] ) ? (string)$options['language'] : self::languageOf( $object );
        $class = $this->classInfo( (string)$object->attribute( 'class_identifier' ) );
        $skipped = array();
        $values = $this->values( $object, $version, $language, $class, true, $skipped );
        $node = $object->mainNode();
        return array( 'ok' => true, 'remote_id' => (string)$object->attribute( 'remote_id' ), 'object_id' => (int)$object->attribute( 'id' ),
                      'node_id' => $node ? (int)$node->attribute( 'node_id' ) : null,
                      'parent_node_id' => $node ? (int)$node->attribute( 'parent_node_id' ) : self::assignedParent( $object, $version ),
                      'class' => (string)$object->attribute( 'class_identifier' ), 'language' => $language,
                      'version' => $version, 'published' => $published, 'fields' => $values, 'skipped' => $skipped );
    }

    protected static function languageOf( eZContentObject $object )
    {
        $language = eZContentLanguage::fetch( (int)$object->attribute( 'initial_language_id' ) );
        return $language ? (string)$language->attribute( 'locale' ) : eZContentObject::defaultLanguage();
    }

    protected static function assignedParent( eZContentObject $object, $version )
    {
        $assignments = eZNodeAssignment::fetchForObject( (int)$object->attribute( 'id' ), (int)$version );
        foreach ( (array)$assignments as $assignment )
            if ( $assignment->attribute( 'is_main' ) )
                return (int)$assignment->attribute( 'parent_node' );
        return $assignments ? (int)$assignments[0]->attribute( 'parent_node' ) : null;
    }

    // ------------------------------------------------------------------ writing

    /**
     * Creates or changes the draft of an object, addressed by its remote id.
     *
     * @param array $item remote_id; class; parent_node_id or parent_remote_id (a new object); fields (identifier =>
     *                    value; ezxmltext as HTML); language (default: the object's, for a new one the site's)
     * @param array $options dry_run, publish (publish the draft afterwards)
     * @return array ok, action (created, updated, unchanged), dry_run, remote_id, object_id, node_id, version,
     *               published, status (draft, published, pending), diff (list of field, from, to), warnings
     */
    public function put( array $item, array $options = array() )
    {
        $dry = !empty( $options['dry_run'] );
        $errors = array();
        $remoteId = isset( $item['remote_id'] ) && is_string( $item['remote_id'] ) ? $item['remote_id'] : '';
        if ( !preg_match( expLayoutsCoreContentFields::REMOTE_ID_PATTERN, $remoteId ) )
            $errors[] = expLayoutsCoreContentFields::error( 'invalid_item', '/remote_id', 'remote_id is 1-100 letters, digits, "_", ".", ":" or "-".' );
        foreach ( array_keys( $item ) as $key )
            if ( !in_array( $key, array( 'remote_id', 'class', 'parent_node_id', 'parent_remote_id', 'fields', 'language' ), true ) )
                $errors[] = expLayoutsCoreContentFields::error( 'invalid_item', '/' . $key, 'Unknown property "' . $key . '".' );
        if ( $errors )
            return self::fail( 'invalid_item', 'The item has ' . count( $errors ) . ' error(s); nothing was changed.', array( 'errors' => $errors ) );

        $object = eZContentObject::fetchByRemoteID( $remoteId );
        $creating = !$object instanceof eZContentObject;
        $classIdentifier = isset( $item['class'] ) ? (string)$item['class'] : '';
        if ( !$creating )
        {
            if ( $classIdentifier !== '' && $classIdentifier !== (string)$object->attribute( 'class_identifier' ) )
                return self::fail( 'invalid_item', 'The object "' . $remoteId . '" is of the class ' . $object->attribute( 'class_identifier' ) . ', not ' . $classIdentifier . '.',
                                   array( 'errors' => array( expLayoutsCoreContentFields::error( 'invalid_item', '/class', 'The class of an object does not change.' ) ) ) );
            $classIdentifier = (string)$object->attribute( 'class_identifier' );
        }
        $class = $classIdentifier !== '' ? $this->classInfo( $classIdentifier ) : null;
        if ( !$class )
            return self::fail( 'class_not_found', 'There is no class "' . $classIdentifier . '".',
                               array( 'errors' => array( expLayoutsCoreContentFields::error( 'class_not_found', '/class', 'Unknown class.' ) ) ) );

        $language = isset( $item['language'] ) && is_string( $item['language'] ) && $item['language'] !== '' ? $item['language']
                  : ( $creating ? eZContentObject::defaultLanguage() : self::languageOf( $object ) );
        if ( !eZContentLanguage::fetchByLocale( $language ) )
            return self::fail( 'invalid_item', 'The language "' . $language . '" is not set up.', array( 'errors' => array( expLayoutsCoreContentFields::error( 'invalid_item', '/language', 'Unknown language.' ) ) ) );

        $checked = expLayoutsCoreContentFields::check( $class, isset( $item['fields'] ) ? $item['fields'] : array(), $creating );
        if ( $checked['errors'] )
            return self::fail( $checked['errors'][0]['code'], 'The fields have ' . count( $checked['errors'] ) . ' error(s); nothing was changed.', array( 'errors' => $checked['errors'] ) );
        $values = $checked['values'];

        // rich text: HTML through the allowlist into the internal XML (a dry run registers no URL)
        $warnings = array();
        foreach ( $values as $identifier => $value )
        {
            if ( $class['fields'][$identifier]['datatype'] !== 'ezxmltext' )
                continue;
            if ( !class_exists( 'expLayoutsCoreSiteSpecXmlText' ) )
                return self::fail( 'invalid_field', 'Rich text needs expLayoutsCoreSiteSpecXmlText, which this explayouts_core does not have yet.',
                                   array( 'errors' => array( expLayoutsCoreContentFields::error( 'invalid_field', '/fields/' . $identifier, 'Rich text is not supported here yet.' ) ) ) );
            $fieldWarnings = array();
            $values[$identifier] = expLayoutsCoreSiteSpecXmlText::fromHtml( $value, $dry ? array( __CLASS__, 'lookupUrl' ) : array( 'eZURL', 'registerURL' ), $fieldWarnings );
            foreach ( (array)$fieldWarnings as $w )
                $warnings[] = array( 'code' => $w['code'], 'path' => '/fields/' . $identifier, 'message' => $w['message'] );
        }

        $parentNode = null;
        if ( $creating )
        {
            if ( isset( $item['parent_node_id'] ) )
                $parentNode = eZContentObjectTreeNode::fetch( (int)$item['parent_node_id'] );
            elseif ( isset( $item['parent_remote_id'] ) )
            {
                $parentObject = eZContentObject::fetchByRemoteID( (string)$item['parent_remote_id'] );
                if ( $parentObject instanceof eZContentObject && !$parentObject->mainNode() )
                    return self::fail( 'parent_not_published', 'The parent "' . $item['parent_remote_id'] . '" is not published yet; publish it first.',
                                       array( 'errors' => array( expLayoutsCoreContentFields::error( 'parent_not_published', '/parent_remote_id', 'Not published yet.' ) ) ) );
                $parentNode = $parentObject instanceof eZContentObject ? $parentObject->mainNode() : null;
            }
            if ( !$parentNode instanceof eZContentObjectTreeNode )
                return self::fail( 'parent_not_found', 'A new object needs a parent: parent_node_id or parent_remote_id of a node you may read.',
                                   array( 'errors' => array( expLayoutsCoreContentFields::error( 'parent_not_found', '/parent_node_id', 'No such parent.' ) ) ) );
            if ( !$this->canCreateIn( $parentNode, $class, $language ) )
                return self::fail( 'access_denied', 'You may not create ' . $classIdentifier . ' in node ' . (int)$parentNode->attribute( 'node_id' ) . ' (content/create).' );
            $diff = expLayoutsCoreContentFields::diff( null, $values, $class );
            if ( $dry )
                return array( 'ok' => true, 'dry_run' => true, 'action' => 'created', 'remote_id' => $remoteId, 'object_id' => null, 'node_id' => null,
                              'parent_node_id' => (int)$parentNode->attribute( 'node_id' ), 'class' => $classIdentifier, 'language' => $language,
                              'version' => null, 'published' => false, 'status' => 'draft', 'diff' => $diff, 'warnings' => $warnings );
            $result = $this->createDraft( $remoteId, $parentNode, $class, $language, $values );
            if ( empty( $result['ok'] ) )
                return $result;
            $result += array( 'diff' => $diff, 'warnings' => $warnings );
        }
        else
        {
            if ( !$this->can( $object, 'edit', $language ) )
                return self::fail( 'access_denied', 'You may not edit "' . $remoteId . '" (content/edit).' );
            $draft = $this->openDraft( $object );
            $published = (int)$object->attribute( 'status' ) === eZContentObject::STATUS_PUBLISHED;
            $baseVersion = $draft ? (int)$draft->attribute( 'version' ) : (int)$object->attribute( 'current_version' );
            $stored = $this->values( $object, $baseVersion, $language, $class, false );
            $same = function ( $datatype, $a, $b ) {
                return $datatype === 'ezxmltext' && expLayoutsCoreSiteSpecXmlText::same( $a, $b );
            };
            $diff = expLayoutsCoreContentFields::diff( $stored, $values, $class, $same );
            $node = $object->mainNode();
            $base = array( 'ok' => true, 'remote_id' => $remoteId, 'object_id' => (int)$object->attribute( 'id' ), 'node_id' => $node ? (int)$node->attribute( 'node_id' ) : null,
                           'class' => $classIdentifier, 'language' => $language, 'diff' => $diff, 'warnings' => $warnings );
            if ( !$diff )
            {
                $result = $base + array( 'action' => 'unchanged', 'version' => $baseVersion, 'published' => $published && !$draft,
                                         'status' => $draft ? 'draft' : ( $published ? 'published' : 'draft' ) );
                if ( $dry || empty( $options['publish'] ) || !$draft )
                    return $result + ( $dry ? array( 'dry_run' => true ) : array() );
            }
            elseif ( $dry )
                return $base + array( 'dry_run' => true, 'action' => 'updated', 'version' => $draft ? $baseVersion : null, 'published' => false, 'status' => 'draft' );
            else
            {
                $result = $this->writeDraft( $object, $draft, $language, $values, $class );
                if ( empty( $result['ok'] ) )
                    return $result;
                $result = $base + $result + array( 'action' => 'updated' );
            }
        }

        if ( $result['action'] !== 'unchanged' )
            $this->record( array(
            'object' => array( 'type' => 'contentobject', 'id' => $result['object_id'], 'name' => $remoteId ),
            'after' => array( 'operation' => $result['action'] === 'created' ? 'content.create' : 'content.update', 'channel' => $this->channel,
                              'version' => $result['version'], 'fields' => array_map( function ( $c ) { return $c['field']; }, $result['diff'] ) ),
            'result' => 'success',
        ) );
        if ( !empty( $options['publish'] ) )
        {
            $published = $this->publish( array( 'object_id' => $result['object_id'] ), array( 'version' => $result['version'] ) );
            if ( empty( $published['ok'] ) )
                return $published + array( 'draft' => $result );
            $result['version'] = $published['version'];
            $result['node_id'] = $published['node_id'];
            $result['status'] = $published['status'];
            $result['published'] = $published['status'] === 'published';
        }
        return $result;
    }

    /** A lookup that registers nothing: the id of a URL known already, else 0 (dry runs) */
    public static function lookupUrl( $url )
    {
        $found = eZURL::urlByURL( (string)$url );
        return $found ? (int)$found->attribute( 'id' ) : 0;
    }

    protected function canCreateIn( eZContentObjectTreeNode $parent, array $class, $language )
    {
        if ( $this->trusted )
            return true;
        $userId = $this->userId();
        return $this->asUser( function () use ( $parent, $class, $language, $userId ) {
            if ( !$parent->canRead() )
                return false;
            // the class of the parent's object (a node has no contentclass_id of its own)
            $parentObject = $parent->object();
            $parentClassId = $parentObject instanceof eZContentObject ? (int)$parentObject->attribute( 'contentclass_id' ) : 0;
            $r = $parent->checkAccess( 'create', (int)$class['id'], $parentClassId, false, $language, $userId );
            return !is_array( $r ) && (int)$r === 1;
        } );
    }

    protected function createDraft( $remoteId, eZContentObjectTreeNode $parent, array $class, $language, array $values )
    {
        $userId = $this->userId();
        $db = eZDB::instance();
        $db->begin();
        try
        {
            $contentClass = eZContentClass::fetch( (int)$class['id'] );
            $object = $contentClass->instantiate( $userId ?: false, (int)$parent->object()->attribute( 'section_id' ), false, $language );
            $object->setAttribute( 'remote_id', $remoteId );
            $object->store();
            $assignment = eZNodeAssignment::create( array(
                'contentobject_id' => $object->attribute( 'id' ), 'contentobject_version' => $object->attribute( 'current_version' ),
                'parent_node' => (int)$parent->attribute( 'node_id' ), 'is_main' => 1,
                'sort_field' => $contentClass->attribute( 'sort_field' ), 'sort_order' => $contentClass->attribute( 'sort_order' ) ) );
            $assignment->store();
            $version = $object->version( 1 );
            $version->setAttribute( 'modified', time() );
            $version->setAttribute( 'status', eZContentObjectVersion::STATUS_DRAFT );
            $version->store();
            $this->setValues( $object, 1, $language, $values );
            $db->commit();
        }
        catch ( Exception $e )
        {
            if ( $db->transactionCounter() > 0 )
                $db->rollback();
            return self::fail( 'write_failed', 'The draft could not be written; nothing was changed: ' . $e->getMessage() );
        }
        return array( 'ok' => true, 'action' => 'created', 'remote_id' => $remoteId, 'object_id' => (int)$object->attribute( 'id' ), 'node_id' => null,
                      'parent_node_id' => (int)$parent->attribute( 'node_id' ), 'class' => $class['identifier'], 'language' => $language,
                      'version' => 1, 'published' => false, 'status' => 'draft' );
    }

    protected function writeDraft( eZContentObject $object, $draft, $language, array $values, array $class )
    {
        $db = eZDB::instance();
        $db->begin();
        try
        {
            if ( !$draft )
            {
                $draft = $this->asUser( function () use ( $object, $language ) {
                    return $object->createNewVersion( false, true, $language );
                } );
                if ( !$draft instanceof eZContentObjectVersion )
                    throw new RuntimeException( 'No new version could be made (the version limit?).' );
            }
            $draft->setAttribute( 'modified', time() );
            $draft->store();
            $this->setValues( $object, (int)$draft->attribute( 'version' ), $language, $values );
            $db->commit();
        }
        catch ( Exception $e )
        {
            if ( $db->transactionCounter() > 0 )
                $db->rollback();
            return self::fail( 'write_failed', 'The draft could not be written; nothing was changed: ' . $e->getMessage() );
        }
        return array( 'ok' => true, 'version' => (int)$draft->attribute( 'version' ), 'published' => false, 'status' => 'draft' );
    }

    protected function setValues( eZContentObject $object, $version, $language, array $values )
    {
        $map = $object->fetchDataMap( (int)$version, $language );
        foreach ( $values as $identifier => $value )
        {
            if ( !isset( $map[$identifier] ) )
                throw new RuntimeException( 'The version has no field "' . $identifier . '" in ' . $language . '.' );
            if ( $map[$identifier]->fromString( $value ) === false )
                throw new RuntimeException( 'The value of "' . $identifier . '" was refused by its datatype.' );
            $map[$identifier]->store();
        }
        // the name is computed from the class's name pattern
        $object->setName( $object->contentClass()->contentObjectName( $object, (int)$version, $language ), (int)$version, $language );
    }

    /**
     * Publishes a draft of an object through the kernel's content/publish operation, as the service's user: an
     * approval workflow holds it (status pending) as it holds any publish.
     *
     * @param int|array $ref an object id, array( 'object_id' => ) or array( 'remote_id' => )
     * @param array $options version (default: the newest open draft of this user), dry_run
     * @return array ok, object_id, version, node_id, status (published, pending), or unchanged
     */
    public function publish( $ref, array $options = array() )
    {
        $object = is_int( $ref ) ? eZContentObject::fetch( $ref ) : $this->objectOf( $ref );
        if ( !$object instanceof eZContentObject )
            return self::fail( 'not_found', 'There is no such content.' );
        $remoteId = (string)$object->attribute( 'remote_id' );
        if ( !$this->can( $object, 'edit' ) )
            return self::fail( 'access_denied', 'You may not publish "' . $remoteId . '" (content/edit).' );
        $draft = isset( $options['version'] ) && $options['version'] ? $object->version( (int)$options['version'] ) : $this->openDraft( $object );
        if ( !$draft instanceof eZContentObjectVersion || !in_array( (int)$draft->attribute( 'status' ), array( eZContentObjectVersion::STATUS_DRAFT, eZContentObjectVersion::STATUS_INTERNAL_DRAFT ), true ) )
        {
            if ( (int)$object->attribute( 'status' ) === eZContentObject::STATUS_PUBLISHED && empty( $options['version'] ) )
            {
                $node = $object->mainNode();
                return array( 'ok' => true, 'unchanged' => true, 'object_id' => (int)$object->attribute( 'id' ), 'remote_id' => $remoteId,
                              'version' => (int)$object->attribute( 'current_version' ), 'node_id' => $node ? (int)$node->attribute( 'node_id' ) : null, 'status' => 'published' );
            }
            return self::fail( 'not_found', 'There is no draft of "' . $remoteId . '" to publish.' );
        }
        if ( !$this->trusted && (int)$draft->attribute( 'creator_id' ) !== $this->userId() )
            return self::fail( 'access_denied', 'The version ' . (int)$draft->attribute( 'version' ) . ' is somebody else\'s draft.' );
        $versionNo = (int)$draft->attribute( 'version' );
        if ( !empty( $options['dry_run'] ) )
            return array( 'ok' => true, 'dry_run' => true, 'object_id' => (int)$object->attribute( 'id' ), 'remote_id' => $remoteId, 'version' => $versionNo,
                          'effects' => array( 'version ' . $versionNo . ' goes live (an approval workflow may hold it)', 'the URL alias and the search index follow, the view caches are cleared' ) );

        $objectId = (int)$object->attribute( 'id' );
        $result = $this->asUser( function () use ( $objectId, $versionNo ) {
            return eZOperationHandler::execute( 'content', 'publish', array( 'object_id' => $objectId, 'version' => $versionNo ) );
        } );
        eZContentObject::clearCache( array( $objectId ) );
        $object = eZContentObject::fetch( $objectId );
        $status = isset( $result['status'] ) ? (int)$result['status'] : 0;
        if ( $object && (int)$object->attribute( 'current_version' ) === $versionNo && (int)$object->attribute( 'status' ) === eZContentObject::STATUS_PUBLISHED )
            $state = 'published';
        elseif ( in_array( $status, array( eZModuleOperationInfo::STATUS_HALTED, eZModuleOperationInfo::STATUS_REPEAT ), true ) )
            $state = 'pending';
        else
        {
            $this->record( array( 'object' => array( 'type' => 'contentobject', 'id' => $objectId, 'name' => $remoteId ),
                                  'after' => array( 'operation' => 'content.publish', 'channel' => $this->channel, 'version' => $versionNo ), 'result' => 'failed' ) );
            return self::fail( 'publish_failed', 'Version ' . $versionNo . ' of "' . $remoteId . '" was not published (operation status ' . $status . ').' );
        }
        $node = $object ? $object->mainNode() : null;
        $this->record( array( 'object' => array( 'type' => 'contentobject', 'id' => $objectId, 'name' => $remoteId ),
                              'after' => array( 'operation' => 'content.publish', 'channel' => $this->channel, 'version' => $versionNo, 'status' => $state ), 'result' => 'success' ) );
        return array( 'ok' => true, 'object_id' => $objectId, 'remote_id' => $remoteId, 'version' => $versionNo,
                      'node_id' => $node ? (int)$node->attribute( 'node_id' ) : null, 'status' => $state );
    }
}
