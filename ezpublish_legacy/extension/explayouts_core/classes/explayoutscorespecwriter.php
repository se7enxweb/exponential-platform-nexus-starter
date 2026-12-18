<?php
/**
 * Writes the content of a layout draft for expLayoutsCoreSpecService, through the writers of the layouts transfer
 * import (the one tested way zones, blocks, parameters, collections and queries are written): replaces the content of
 * some zones of a draft, or restores a whole draft from a snapshot.
 *
 * It writes rows of status 1 (draft) only and refuses anything else; the caller holds the transaction. Ids in the
 * documents are ids of this installation and are kept as they are.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreSpecWriter extends expLayoutsCoreTransferImporter
{
    public function __construct()
    {
        parent::__construct( new expLayoutsCoreTransferReferences( array() ) );
        $this->unmappedPolicy = 'keep';
        $this->mapped = array();
        $this->report = array( 'warnings' => array() );
    }

    public function warnings()
    {
        return isset( $this->report['warnings'] ) ? $this->report['warnings'] : array();
    }

    protected function assertDraft( expLayoutsLayout $layout )
    {
        $this->check( (int)$layout->attribute( 'status' ) === 1, 'Only a draft is written; the layout "' . $layout->attribute( 'identifier' ) . '" is not one.' );
    }

    /**
     * Replaces what the listed zones hold. A zone the draft does not have yet is made; a zone listed twice in the
     * draft (the damage an early layout copy left) becomes one.
     *
     * @param expLayoutsLayout $draft
     * @param array $zones zone documents (expLayoutsCoreSpecFormat::zoneToDocument())
     */
    public function replaceZones( expLayoutsLayout $draft, array $zones )
    {
        $this->assertDraft( $draft );
        $layoutId = (int)$draft->attribute( 'id' );
        $rows = array();
        foreach ( expLayoutsZone::fetchByLayout( $layoutId, 1 ) as $zone )
            $rows[(string)$zone->attribute( 'identifier' )][] = $zone;

        foreach ( $zones as $zoneData )
        {
            $identifier = (string)$zoneData['identifier'];
            $keep = null;
            foreach ( isset( $rows[$identifier] ) ? $rows[$identifier] : array() as $zone )
            {
                foreach ( expLayoutsBlock::fetchByZone( (int)$zone->attribute( 'id' ), 1 ) as $block )
                {
                    $this->clearBlockData( (int)$block->attribute( 'id' ) );
                    $block->remove();
                }
                if ( $keep === null )
                    $keep = $zone;
                else
                    $zone->remove();
            }
            if ( $keep === null )
            {
                $keep = expLayoutsZone::create( $layoutId, $identifier, 1 );
                $keep->setAttribute( 'position', isset( $zoneData['position'] ) ? (int)$zoneData['position'] : 0 );
            }
            $wasLinked = $keep->isLinked();
            $this->writeZoneLink( $keep, $zoneData, (string)$draft->attribute( 'identifier' ) );
            $keep->store();
            // store() leaves null fields out of the UPDATE: a removed link is cleared in the database itself
            if ( empty( $zoneData['link'] ) && $wasLinked )
                expLayoutsCoreZoneService::clearLink( $keep );
            foreach ( $zoneData['blocks'] as $blockData )
                $this->writeBlock( $blockData, $keep, $layoutId, 1, 0, isset( $blockData['placeholder'] ) ? (string)$blockData['placeholder'] : '' );
        }
    }

    protected function writeZoneLink( expLayoutsZone $zone, array $zoneData, $layoutIdentifier )
    {
        if ( empty( $zoneData['link'] ) )
        {
            $zone->setAttribute( 'linked_layout_id', null );
            $zone->setAttribute( 'linked_zone_identifier', null );
            return;
        }
        $target = expLayoutsLayout::fetchByIdentifier( (string)$zoneData['link']['layout'], 2 );
        $this->check( $target && $target->isShared(), 'The zone "' . $zoneData['identifier'] . '" links to "' . $zoneData['link']['layout'] . '", which is not a published shared layout.' );
        $this->check( (string)$target->attribute( 'identifier' ) !== (string)$layoutIdentifier, 'A layout cannot link to itself.' );
        $zone->setAttribute( 'linked_layout_id', (int)$target->attribute( 'id' ) );
        $zone->setAttribute( 'linked_zone_identifier', (string)$zoneData['link']['zone'] );
        $this->check( (bool)expLayoutsZone::resolveLinkedSource( $zone ),
            'The zone "' . $zoneData['identifier'] . '" links to the zone "' . $zoneData['link']['zone'] . '" of "' . $zoneData['link']['layout'] . '", which does not exist.' );
    }

    /**
     * Sets the name and the type of a draft. With a new type the zones it defines are added; zones it does not define
     * are removed when they hold nothing (the caller refuses a change that would drop blocks).
     */
    public function setAttributes( expLayoutsLayout $draft, $name, $type )
    {
        $this->assertDraft( $draft );
        $typeChanged = (string)$draft->attribute( 'layout_type' ) !== (string)$type;
        $draft->setAttribute( 'name', (string)$name );
        $draft->setAttribute( 'layout_type', (string)$type );
        $draft->setAttribute( 'modified', time() );
        $draft->store();
        if ( !$typeChanged )
            return;
        $typeZones = expLayoutsLayoutType::getZones( (string)$type );
        foreach ( expLayoutsZone::fetchByLayout( (int)$draft->attribute( 'id' ), 1 ) as $zone )
        {
            if ( in_array( (string)$zone->attribute( 'identifier' ), $typeZones, true ) )
                continue;
            $this->check( !$zone->isLinked() && !expLayoutsBlock::fetchByZone( (int)$zone->attribute( 'id' ), 1 ),
                'The zone "' . $zone->attribute( 'identifier' ) . '" is not part of the type "' . $type . '" and is not empty.' );
            $zone->remove();
        }
        $this->addMissingTypeZones( $draft );
    }

    /**
     * Makes a draft hold exactly what a snapshot holds (expLayoutsCoreTransferExporter::exportLayout() of a draft).
     */
    public function restore( expLayoutsLayout $draft, array $document )
    {
        $this->assertDraft( $draft );
        $this->clearLayoutContent( $draft );
        $draft->setAttribute( 'name', (string)$document['name'] );
        $draft->setAttribute( 'layout_type', (string)$document['layout_type'] );
        $draft->setAttribute( 'shared', !empty( $document['shared'] ) ? 1 : 0 );
        $draft->setAttribute( 'modified', time() );
        $draft->store();
        $this->writeZones( $draft, $document );
    }

    /**
     * Touches the draft's modified time (the editor shows it).
     */
    public function touch( expLayoutsLayout $draft )
    {
        $this->assertDraft( $draft );
        $draft->setAttribute( 'modified', time() );
        $draft->store();
    }
}
