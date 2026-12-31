<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Storage;

use Netgen\Layouts\Persistence\Handler\CollectionHandlerInterface;
use Netgen\Layouts\Persistence\Values\Block\Block;
use Netgen\Layouts\Persistence\Values\Block\CollectionReference;
use Netgen\Layouts\Persistence\Values\Collection\Collection;
use Netgen\Layouts\Persistence\Values\Collection\CollectionCreateStruct;
use Netgen\Layouts\Persistence\Values\Collection\CollectionUpdateStruct;
use Netgen\Layouts\Persistence\Values\Collection\Item;
use Netgen\Layouts\Persistence\Values\Collection\ItemCreateStruct;
use Netgen\Layouts\Persistence\Values\Collection\ItemUpdateStruct;
use Netgen\Layouts\Persistence\Values\Collection\Query;
use Netgen\Layouts\Persistence\Values\Collection\QueryCreateStruct;
use Netgen\Layouts\Persistence\Values\Collection\QueryTranslationUpdateStruct;
use Netgen\Layouts\Persistence\Values\Collection\Slot;
use Netgen\Layouts\Persistence\Values\Collection\SlotCreateStruct;
use Netgen\Layouts\Persistence\Values\Collection\SlotUpdateStruct;
use Netgen\Layouts\Persistence\Values\Status;
use Symfony\Component\Uid\Uuid;

/**
 * Passes every call to the handler of the tables which hold the collections of the site.
 */
final class CollectionHandler implements CollectionHandlerInterface
{
    public function __construct(
        private CollectionHandlerInterface $platformHandler,
        private CollectionHandlerInterface $exponentialHandler,
        private StorageSelector $storageSelector,
    ) {}

    public function loadCollection(int|string|Uuid $collectionId, Status $status): Collection
    {
        return $this->handler()->loadCollection($collectionId, $status);
    }

    public function loadCollections(Block $block): array
    {
        return $this->handler()->loadCollections($block);
    }

    public function loadCollectionReference(Block $block, string $identifier): CollectionReference
    {
        return $this->handler()->loadCollectionReference($block, $identifier);
    }

    public function loadCollectionReferences(Block $block): array
    {
        return $this->handler()->loadCollectionReferences($block);
    }

    public function loadItem(int|string|Uuid $itemId, Status $status): Item
    {
        return $this->handler()->loadItem($itemId, $status);
    }

    public function loadItemWithPosition(Collection $collection, int $position): Item
    {
        return $this->handler()->loadItemWithPosition($collection, $position);
    }

    public function loadCollectionItems(Collection $collection): array
    {
        return $this->handler()->loadCollectionItems($collection);
    }

    public function loadQuery(int|string|Uuid $queryId, Status $status): Query
    {
        return $this->handler()->loadQuery($queryId, $status);
    }

    public function loadCollectionQuery(Collection $collection): Query
    {
        return $this->handler()->loadCollectionQuery($collection);
    }

    public function loadSlot(int|string|Uuid $slotId, Status $status): Slot
    {
        return $this->handler()->loadSlot($slotId, $status);
    }

    public function loadCollectionSlots(Collection $collection): array
    {
        return $this->handler()->loadCollectionSlots($collection);
    }

    public function collectionExists(int|string|Uuid $collectionId, Status $status): bool
    {
        return $this->handler()->collectionExists($collectionId, $status);
    }

    public function createCollection(CollectionCreateStruct $collectionCreateStruct, Block $block, string $collectionIdentifier): Collection
    {
        return $this->handler()->createCollection($collectionCreateStruct, $block, $collectionIdentifier);
    }

    public function createCollectionTranslation(Collection $collection, string $locale, string $sourceLocale): Collection
    {
        return $this->handler()->createCollectionTranslation($collection, $locale, $sourceLocale);
    }

    public function createCollectionReference(Collection $collection, Block $block, string $collectionIdentifier): CollectionReference
    {
        return $this->handler()->createCollectionReference($collection, $block, $collectionIdentifier);
    }

    public function setMainTranslation(Collection $collection, string $mainLocale): Collection
    {
        return $this->handler()->setMainTranslation($collection, $mainLocale);
    }

    public function updateCollection(Collection $collection, CollectionUpdateStruct $collectionUpdateStruct): Collection
    {
        return $this->handler()->updateCollection($collection, $collectionUpdateStruct);
    }

    public function copyCollection(Collection $collection, Block $block, string $collectionIdentifier): Collection
    {
        return $this->handler()->copyCollection($collection, $block, $collectionIdentifier);
    }

    public function createCollectionStatus(Collection $collection, Status $newStatus): Collection
    {
        return $this->handler()->createCollectionStatus($collection, $newStatus);
    }

    public function deleteCollection(int $collectionId, ?Status $status = null): void
    {
        $this->handler()->deleteCollection($collectionId, $status);
    }

    public function deleteBlockCollections(array $blockIds, ?Status $status = null): void
    {
        $this->handler()->deleteBlockCollections($blockIds, $status);
    }

    public function deleteCollectionTranslation(Collection $collection, string $locale): Collection
    {
        return $this->handler()->deleteCollectionTranslation($collection, $locale);
    }

    public function addItem(Collection $collection, ItemCreateStruct $itemCreateStruct): Item
    {
        return $this->handler()->addItem($collection, $itemCreateStruct);
    }

    public function updateItem(Item $item, ItemUpdateStruct $itemUpdateStruct): Item
    {
        return $this->handler()->updateItem($item, $itemUpdateStruct);
    }

    public function moveItem(Item $item, int $position): Item
    {
        return $this->handler()->moveItem($item, $position);
    }

    public function switchItemPositions(Item $item1, Item $item2): void
    {
        $this->handler()->switchItemPositions($item1, $item2);
    }

    public function deleteItem(Item $item): void
    {
        $this->handler()->deleteItem($item);
    }

    public function deleteItems(Collection $collection): Collection
    {
        return $this->handler()->deleteItems($collection);
    }

    public function slotWithPositionExists(Collection $collection, int $position): bool
    {
        return $this->handler()->slotWithPositionExists($collection, $position);
    }

    public function addSlot(Collection $collection, SlotCreateStruct $slotCreateStruct): Slot
    {
        return $this->handler()->addSlot($collection, $slotCreateStruct);
    }

    public function updateSlot(Slot $slot, SlotUpdateStruct $slotUpdateStruct): Slot
    {
        return $this->handler()->updateSlot($slot, $slotUpdateStruct);
    }

    public function deleteSlot(Slot $slot): void
    {
        $this->handler()->deleteSlot($slot);
    }

    public function deleteSlots(Collection $collection): Collection
    {
        return $this->handler()->deleteSlots($collection);
    }

    public function createQuery(Collection $collection, QueryCreateStruct $queryCreateStruct): Query
    {
        return $this->handler()->createQuery($collection, $queryCreateStruct);
    }

    public function updateQueryTranslation(Query $query, string $locale, QueryTranslationUpdateStruct $translationUpdateStruct): Query
    {
        return $this->handler()->updateQueryTranslation($query, $locale, $translationUpdateStruct);
    }

    public function deleteCollectionQuery(Collection $collection): void
    {
        $this->handler()->deleteCollectionQuery($collection);
    }

    private function handler(): CollectionHandlerInterface
    {
        return $this->storageSelector->useExponential() ? $this->exponentialHandler : $this->platformHandler;
    }
}
