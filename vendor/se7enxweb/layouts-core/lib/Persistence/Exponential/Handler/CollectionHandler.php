<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential\Handler;

use Closure;
use Netgen\Layouts\Exception\BadStateException;
use Netgen\Layouts\Exception\NotFoundException;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Persistence\Exponential\BlockSettings;
use Netgen\Layouts\Persistence\Exponential\Definitions;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\IdentifierMap;
use Netgen\Layouts\Persistence\Exponential\LayoutLoader;
use Netgen\Layouts\Persistence\Exponential\LayoutWriter;
use Netgen\Layouts\Persistence\Exponential\ParameterNormalizer;
use Netgen\Layouts\Persistence\Exponential\ReferenceResolver;
use Netgen\Layouts\Persistence\Exponential\UuidFactory;
use Netgen\Layouts\Persistence\Handler\BlockHandlerInterface;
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
use Netgen\Layouts\Persistence\Values\Value;
use Symfony\Component\Uid\Uuid;

use function abs;
use function array_filter;
use function array_flip;
use function array_key_exists;
use function array_keys;
use function array_map;
use function array_splice;
use function array_values;
use function count;
use function explode;
use function implode;
use function in_array;
use function is_array;
use function is_bool;
use function is_int;
use function is_numeric;
use function json_decode;
use function max;
use function mb_trim;
use function preg_split;
use function sprintf;

use const ARRAY_FILTER_USE_BOTH;
use const PREG_SPLIT_NO_EMPTY;

/**
 * Reads the collections of blocks made in Exponential Layouts from its own tables.
 *
 * A block has one collection in Exponential. Its items come from the query of the collection, from the query set in
 * the parameters of the block or from the items picked by hand, in the same order of precedence as in Exponential.
 *
 * A collection (or a query) which only exists in the parameters of the block has the negative ID of the block.
 *
 * The items, the query, the offset and the limit of blocks in drafts can be changed. What Exponential cannot hold is
 * refused with the reason.
 */
final class CollectionHandler implements CollectionHandlerInterface
{
    /**
     * The only type of items which Exponential has in lists.
     */
    public const string ITEM_VALUE_TYPE = 'ibexa_location';

    private const string COLLECTION_IDENTIFIER = 'default';

    /**
     * Value type which Exponential gives to picked items.
     */
    private const string STORED_VALUE_TYPE = 'ez_location';

    /**
     * Value types whose value is the ID of the location.
     */
    private const array LOCATION_VALUE_TYPES = ['ez_content', 'ez_location'];

    /**
     * Queries set in the parameters of the block which have a counterpart in the content search query, with the
     * value of its "query_type" parameter.
     */
    private const array BLOCK_QUERY_TYPES = [
        'children' => 'list',
        'latest' => 'list',
        'subtree' => 'tree',
    ];

    private const int BLOCK_QUERY_LIMIT = 10;

    private const string TOPIC_QUERY_TYPE = 'content_by_topic';

    /**
     * The location below which Exponential searches by topic if none is selected.
     */
    private const int CONTENT_ROOT_LOCATION_ID = 2;

    private BlockSettings $blockSettings;

    public function __construct(
        private Gateway $gateway,
        private BlockHandlerInterface $blockHandler,
        private IdentifierMap $identifierMap,
        private Definitions $definitions,
        private ParameterNormalizer $parameterNormalizer,
        private ReferenceResolver $referenceResolver,
        private ?LayoutWriter $layoutWriter = null,
        ?BlockSettings $blockSettings = null,
    ) {
        $this->blockSettings = $blockSettings ?? new BlockSettings($gateway);
    }

    public function loadCollection(int|string|Uuid $collectionId, Status $status): Collection
    {
        $collectionId = $collectionId instanceof Uuid ? $collectionId->toString() : $collectionId;
        $collection = $this->findCollection($collectionId, $status);

        if ($collection === null) {
            throw new NotFoundException('collection', $collectionId);
        }

        return $collection;
    }

    public function loadCollections(Block $block): array
    {
        $definition = $this->definitions->getBlockDefinition($block->definitionIdentifier);

        return $definition !== null && $definition->hasCollection(self::COLLECTION_IDENTIFIER) ?
            [self::COLLECTION_IDENTIFIER => $this->mapCollection($block, $this->gateway->loadBlockCollection($block->id))] :
            [];
    }

    public function loadCollectionReference(Block $block, string $identifier): CollectionReference
    {
        foreach ($this->loadCollectionReferences($block) as $collectionReference) {
            if ($collectionReference->identifier === $identifier) {
                return $collectionReference;
            }
        }

        throw new NotFoundException('collection reference', $identifier);
    }

    public function loadCollectionReferences(Block $block): array
    {
        $collectionReferences = [];

        foreach ($this->loadCollections($block) as $identifier => $collection) {
            $collectionReferences[] = CollectionReference::fromArray(
                [
                    'blockId' => $block->id,
                    'blockStatus' => $block->status,
                    'collectionId' => $collection->id,
                    'collectionStatus' => $collection->status,
                    'identifier' => $identifier,
                ],
            );
        }

        return $collectionReferences;
    }

    public function loadItem(int|string|Uuid $itemId, Status $status): Item
    {
        $itemId = $itemId instanceof Uuid ? $itemId->toString() : $itemId;
        $numericId = is_int($itemId) ? $itemId : UuidFactory::getId(UuidFactory::TYPE_ITEM, $itemId);

        $row = $numericId !== null ? $this->gateway->loadItem($numericId) : null;
        $collection = $row !== null ? $this->findCollection((int) $row['collection_id'], $status) : null;

        foreach ($collection !== null ? $this->loadCollectionItems($collection) : [] as $item) {
            if ($item->id === $numericId) {
                return $item;
            }
        }

        throw new NotFoundException('item', $itemId);
    }

    public function loadItemWithPosition(Collection $collection, int $position): Item
    {
        foreach ($this->loadCollectionItems($collection) as $item) {
            if ($item->position === $position) {
                return $item;
            }
        }

        throw new NotFoundException(
            sprintf(
                'item in collection with ID "%s" at position %d',
                $collection->id,
                $position,
            ),
        );
    }

    public function loadCollectionItems(Collection $collection): array
    {
        $collectionRow = $collection->id > 0 ? $this->gateway->loadCollection($collection->id) : null;
        if ($collectionRow === null) {
            return [];
        }

        $source = $this->getSource($collection->blockId, $collectionRow);
        if (!$source['items']) {
            return [];
        }

        $itemRows = $this->gateway->loadCollectionItems($collection->id);
        $itemSettings = $this->blockSettings->getItemSettings(
            $itemRows,
            $this->gateway->loadBlockParameters([$collection->blockId])[$collection->blockId] ?? [],
        );

        $items = [];
        foreach ($itemRows as $row) {
            if (!$this->isItemRow($row)) {
                continue;
            }

            $uuid = UuidFactory::create(UuidFactory::TYPE_ITEM, (int) $row['id']);
            $settings = $itemSettings[(int) $row['id']];
            $this->blockSettings->remember($uuid, $collection->status, $settings);

            $items[] = Item::fromArray(
                [
                    'id' => (int) $row['id'],
                    'uuid' => $uuid,
                    'collectionId' => $collection->id,
                    'collectionUuid' => $collection->uuid,
                    // Items of a query stay at their position between the results of the query
                    'position' => $source['query_type'] !== null ? (int) $row['position'] : count($items),
                    'value' => (int) $row['value_id'],
                    'valueType' => self::ITEM_VALUE_TYPE,
                    'viewType' => $this->getItemViewType($collection->blockId, LayoutLoader::getExponentialStatus($collection->status), $settings['view_type']),
                    'status' => $collection->status,
                    'config' => $settings['config'],
                ],
            );
        }

        return $items;
    }

    public function loadQuery(int|string|Uuid $queryId, Status $status): Query
    {
        $queryId = $queryId instanceof Uuid ? $queryId->toString() : $queryId;

        $blockId = is_int($queryId) ?
            ($queryId < 0 ? -$queryId : null) :
            UuidFactory::getId(UuidFactory::TYPE_BLOCK_QUERY, $queryId);

        if ($blockId !== null) {
            $collectionRow = $this->gateway->loadBlockCollection($blockId);
            $collectionId = $collectionRow !== null ? (int) $collectionRow['id'] : -$blockId;
        } else {
            $numericId = is_int($queryId) ? $queryId : UuidFactory::getId(UuidFactory::TYPE_QUERY, $queryId);
            $queryRow = $numericId !== null ? $this->gateway->loadQuery($numericId) : null;
            $collectionId = $queryRow !== null ? (int) $queryRow['collection_id'] : null;
        }

        $collection = $collectionId !== null ? $this->findCollection($collectionId, $status) : null;
        $query = $collection !== null ? $this->findQuery($collection) : null;

        if ($query === null || !in_array($queryId, [$query->id, $query->uuid], true)) {
            throw new NotFoundException('query', $queryId);
        }

        return $query;
    }

    public function loadCollectionQuery(Collection $collection): Query
    {
        $query = $this->findQuery($collection);

        if ($query === null) {
            throw new NotFoundException('query for collection', $collection->id);
        }

        return $query;
    }

    public function loadSlot(int|string|Uuid $slotId, Status $status): Slot
    {
        throw new NotFoundException('slot', $slotId instanceof Uuid ? $slotId->toString() : $slotId);
    }

    public function loadCollectionSlots(Collection $collection): array
    {
        return [];
    }

    public function collectionExists(int|string|Uuid $collectionId, Status $status): bool
    {
        $collectionId = $collectionId instanceof Uuid ? $collectionId->toString() : $collectionId;

        return $this->findCollection($collectionId, $status) !== null;
    }

    public function slotWithPositionExists(Collection $collection, int $position): bool
    {
        return false;
    }

    public function createCollection(CollectionCreateStruct $collectionCreateStruct, Block $block, string $collectionIdentifier): Collection
    {
        if ($this->layoutWriter === null || $block->id <= 0 || $block->status !== Status::Draft) {
            throw ReadOnlyStorageException::cannotWrite('createCollection');
        }

        if ($collectionIdentifier !== self::COLLECTION_IDENTIFIER) {
            throw ReadOnlyStorageException::cannotStore('a block has a single collection there');
        }

        if ($this->gateway->loadBlockCollection($block->id) !== null) {
            throw new BadStateException('block', 'Block already has a collection.');
        }

        $layoutWriter = $this->layoutWriter;
        $collectionId = 0;
        $layoutWriter->changeBlocks(
            $block->layoutId,
            static function () use ($layoutWriter, $block, $collectionCreateStruct, &$collectionId): void {
                $collectionId = $layoutWriter->createCollection($block->id, $collectionCreateStruct->offset, (int) $collectionCreateStruct->limit);
            },
        );

        return $this->loadCollection($collectionId, $block->status);
    }

    public function createCollectionTranslation(Collection $collection, string $locale, string $sourceLocale): Collection
    {
        // Exponential shows the same items in all languages
        if (!isset($collection->id) || $sourceLocale !== $collection->mainLocale) {
            throw ReadOnlyStorageException::cannotWrite('createCollectionTranslation');
        }

        return $collection;
    }

    public function createCollectionReference(Collection $collection, Block $block, string $collectionIdentifier): CollectionReference
    {
        throw ReadOnlyStorageException::cannotWrite('createCollectionReference');
    }

    public function setMainTranslation(Collection $collection, string $mainLocale): Collection
    {
        throw ReadOnlyStorageException::cannotWrite('setMainTranslation');
    }

    public function updateCollection(Collection $collection, CollectionUpdateStruct $collectionUpdateStruct): Collection
    {
        if (
            ($collectionUpdateStruct->isTranslatable ?? $collection->isTranslatable) !== $collection->isTranslatable
            || ($collectionUpdateStruct->isAlwaysAvailable ?? $collection->isAlwaysAvailable) !== $collection->isAlwaysAvailable
        ) {
            throw ReadOnlyStorageException::cannotStore('the items of a block are the same in all languages there');
        }

        $this->change(
            $collection,
            function (array $blockRow) use ($collection, $collectionUpdateStruct): void {
                $storedCollection = $this->loadBlockCollection($collection->blockId, $collection->status);
                $offset = $collectionUpdateStruct->offset ?? $storedCollection->offset;
                $limit = $collectionUpdateStruct->limit ?? (int) $storedCollection->limit;

                if ($offset === $storedCollection->offset && $limit === (int) $storedCollection->limit) {
                    return;
                }

                $this->refuseBlockQuery($collection->blockId);

                $collectionId = $this->loadOrCreateRow($blockRow);
                $this->getLayoutWriter()->updateCollection($collectionId, ['offset_value' => $offset, 'limit_value' => $limit]);

                // Without a limit of the collection Exponential uses the one which the query may have
                $queryRow = $this->gateway->loadCollectionQuery($collectionId);
                $parameters = $queryRow !== null ? json_decode((string) $queryRow['parameters'], true) : null;
                if ($queryRow !== null && $limit === 0 && $storedCollection->limit !== null && isset($parameters['limit']) && $this->findQuery($storedCollection) !== null) {
                    unset($parameters['limit']);
                    $this->getLayoutWriter()->storeQuery($collectionId, (string) $queryRow['query_type'], $parameters);
                }
            },
        );

        return $this->loadBlockCollection($collection->blockId, $collection->status);
    }

    public function copyCollection(Collection $collection, Block $block, string $collectionIdentifier): Collection
    {
        throw ReadOnlyStorageException::cannotWrite('copyCollection');
    }

    public function createCollectionStatus(Collection $collection, Status $newStatus): Collection
    {
        throw ReadOnlyStorageException::cannotWrite('createCollectionStatus');
    }

    public function deleteCollection(int $collectionId, ?Status $status = null): void
    {
        throw ReadOnlyStorageException::cannotWrite('deleteCollection');
    }

    public function deleteBlockCollections(array $blockIds, ?Status $status = null): void
    {
        throw ReadOnlyStorageException::cannotWrite('deleteBlockCollections');
    }

    public function deleteCollectionTranslation(Collection $collection, string $locale): Collection
    {
        throw ReadOnlyStorageException::cannotWrite('deleteCollectionTranslation');
    }

    public function addItem(Collection $collection, ItemCreateStruct $itemCreateStruct): Item
    {
        if ($itemCreateStruct->valueType !== self::ITEM_VALUE_TYPE || !is_numeric($itemCreateStruct->value) || (int) $itemCreateStruct->value <= 0) {
            throw ReadOnlyStorageException::cannotStore(sprintf('items of the "%s" type cannot be picked there', $itemCreateStruct->valueType));
        }

        if (!$this->gateway->hasBlockSettings()) {
            $this->refuseItemSettings($itemCreateStruct->viewType, $itemCreateStruct->config);
        }

        $itemId = 0;
        $this->change(
            $collection,
            function (array $blockRow) use ($collection, $itemCreateStruct, &$itemId): void {
                $this->refuseBlockQuery($collection->blockId);

                $collectionId = $this->loadOrCreateRow($blockRow);
                $itemId = $this->getLayoutWriter()->createItem($collectionId, self::STORED_VALUE_TYPE, (int) $itemCreateStruct->value);
                $this->putInOrder($collectionId, $itemId, $itemCreateStruct->position);

                $source = $this->getSource($collection->blockId, $this->gateway->loadCollection($collectionId));
                if (!$source['items']) {
                    throw ReadOnlyStorageException::cannotStore(
                        $source['query_type'] !== null ?
                            'items are only put between the results of a query when the list starts with the first one' :
                            'the parameters of the block set which content it shows',
                    );
                }

                if ((string) $itemCreateStruct->viewType !== '' || count($itemCreateStruct->config) > 0) {
                    $this->updateItem(
                        $this->loadItem($itemId, $collection->status),
                        ItemUpdateStruct::fromArray(['viewType' => $itemCreateStruct->viewType, 'config' => $itemCreateStruct->config]),
                    );
                }
            },
        );

        return $this->loadItem($itemId, $collection->status);
    }

    public function updateItem(Item $item, ItemUpdateStruct $itemUpdateStruct): Item
    {
        $blockRow = $this->loadWritableRow($this->loadCollection($item->collectionId, $item->status));
        if (!BlockSettings::isSupported($blockRow)) {
            $this->refuseItemSettings($itemUpdateStruct->viewType, $itemUpdateStruct->config ?? []);

            return $this->loadItem($item->id, $item->status);
        }

        $this->getLayoutWriter()->changeBlocks(
            (int) $blockRow['layout_id'],
            function () use ($item, $itemUpdateStruct): void {
                $storedItem = $this->loadItem($item->id, $item->status);
                $blockRow = $this->loadWritableRow($this->loadCollection($storedItem->collectionId, $item->status));
                [$blockSettings, $itemSettings] = $this->loadSettings($blockRow);
                $settings = $itemSettings[$item->id];

                // A stored view type which cannot be used here is not shown, and must not be lost because of that
                if ($itemUpdateStruct->viewType !== null && $itemUpdateStruct->viewType !== (string) $storedItem->viewType) {
                    $settings['view_type'] = mb_trim($itemUpdateStruct->viewType);
                }

                foreach ($itemUpdateStruct->config ?? [] as $configKey => $values) {
                    $storedValues = $settings['config'][$configKey] ?? null;
                    $settings['config'][$configKey] = $values + (is_array($storedValues) ? $storedValues : []);
                }

                if ($settings !== $itemSettings[$item->id]) {
                    $itemSettings[$item->id] = $settings;
                    $this->storeSettings($blockRow, $blockSettings, $itemSettings, [$item->id => $this->blockSettings->getItemColumns($settings)]);
                }
            },
        );

        return $this->loadItem($item->id, $item->status);
    }

    public function moveItem(Item $item, int $position): Item
    {
        $this->change(
            $this->loadCollection($item->collectionId, $item->status),
            function () use ($item, $position): void {
                $storedItem = $this->loadItem($item->id, $item->status);
                $collection = $this->loadCollection($item->collectionId, $item->status);

                if ($storedItem->position !== $position) {
                    $this->putInOrder($collection->id, $item->id, $position, $storedItem->position);
                }
            },
        );

        return $this->loadItem($item->id, $item->status);
    }

    public function switchItemPositions(Item $item1, Item $item2): void
    {
        throw ReadOnlyStorageException::cannotWrite('switchItemPositions');
    }

    public function deleteItem(Item $item): void
    {
        $this->change(
            $this->loadCollection($item->collectionId, $item->status),
            function () use ($item): void {
                $collectionId = $this->loadItem($item->id, $item->status)->collectionId;
                $this->getLayoutWriter()->deleteItems([$item->id]);

                if (!$this->isDynamic($collectionId)) {
                    $itemIds = array_map(static fn (array $row): int => (int) $row['id'], $this->gateway->loadCollectionItems($collectionId));
                    $this->getLayoutWriter()->updateItemPositions(array_flip($itemIds));
                }
            },
        );
    }

    public function deleteItems(Collection $collection): Collection
    {
        $this->change(
            $collection,
            function () use ($collection): void {
                $collectionRow = $this->gateway->loadBlockCollection($collection->blockId);
                if ($collectionRow !== null) {
                    $itemRows = $this->gateway->loadCollectionItems((int) $collectionRow['id']);
                    $this->getLayoutWriter()->deleteItems(array_map(static fn (array $row): int => (int) $row['id'], $itemRows));
                }
            },
        );

        return $this->loadBlockCollection($collection->blockId, $collection->status);
    }

    public function addSlot(Collection $collection, SlotCreateStruct $slotCreateStruct): Slot
    {
        throw ReadOnlyStorageException::cannotWrite('addSlot');
    }

    public function updateSlot(Slot $slot, SlotUpdateStruct $slotUpdateStruct): Slot
    {
        throw ReadOnlyStorageException::cannotWrite('updateSlot');
    }

    public function deleteSlot(Slot $slot): void
    {
        throw ReadOnlyStorageException::cannotWrite('deleteSlot');
    }

    public function deleteSlots(Collection $collection): Collection
    {
        throw ReadOnlyStorageException::cannotWrite('deleteSlots');
    }

    public function createQuery(Collection $collection, QueryCreateStruct $queryCreateStruct): Query
    {
        $storedType = IdentifierMap::getCollectionQueryType($queryCreateStruct->type);
        if ($storedType === null) {
            throw ReadOnlyStorageException::cannotStore(sprintf('lists cannot be filled by the "%s" query', $queryCreateStruct->type));
        }

        $this->change(
            $collection,
            function (array $blockRow) use ($collection, $queryCreateStruct, $storedType): void {
                if ($this->findQuery($this->loadBlockCollection($collection->blockId, $collection->status)) !== null) {
                    throw new BadStateException('collection', 'Provided collection already has a query.');
                }

                $values = $this->getNewQueryValues($queryCreateStruct->type, $queryCreateStruct->parameters);

                $this->getLayoutWriter()->storeQuery(
                    $this->loadOrCreateRow($blockRow),
                    $storedType,
                    $this->getQueryParameters($queryCreateStruct->type, $values, []),
                );
                $this->refuseOtherQuery($collection, $queryCreateStruct->type, $values);
            },
        );

        return $this->loadCollectionQuery($this->loadBlockCollection($collection->blockId, $collection->status));
    }

    public function updateQueryTranslation(Query $query, string $locale, QueryTranslationUpdateStruct $translationUpdateStruct): Query
    {
        $newValues = $translationUpdateStruct->parameters ?? [];
        if ($query->type === self::TOPIC_QUERY_TYPE) {
            $newValues = $this->withoutEmptyLocation($this->withoutUnusedTopic($newValues));
        }

        if ($locale !== $query->mainLocale) {
            throw ReadOnlyStorageException::cannotStore('the items of a block are the same in all languages there');
        }

        $this->change(
            $this->loadCollection($query->collectionId, $query->status),
            function () use ($query, $locale, $newValues): void {
                $storedQuery = $this->loadQuery($query->id, $query->status);
                $changedValues = array_filter(
                    $newValues,
                    fn ($value, string $name): bool => !$this->isSame($value, $storedQuery->parameters[$locale][$name] ?? null),
                    ARRAY_FILTER_USE_BOTH,
                );

                if (count($changedValues) === 0) {
                    return;
                }

                $collection = $this->loadCollection($storedQuery->collectionId, $query->status);
                $this->refuseBlockQuery($collection->blockId);

                $queryRow = $this->gateway->loadCollectionQuery($collection->id);
                if ($queryRow === null || IdentifierMap::getCollectionQueryType($storedQuery->type) !== $queryRow['query_type']) {
                    throw ReadOnlyStorageException::cannotStore(sprintf('the "%s" query of a list cannot be changed here', $storedQuery->type));
                }

                $parameters = json_decode((string) $queryRow['parameters'], true);
                $this->getLayoutWriter()->storeQuery(
                    $collection->id,
                    (string) $queryRow['query_type'],
                    $this->getQueryParameters($storedQuery->type, $changedValues, is_array($parameters) ? $parameters : []),
                );
                $this->refuseOtherQuery($collection, $storedQuery->type, $newValues);
            },
        );

        return $this->loadQuery($query->id, $query->status);
    }

    public function deleteCollectionQuery(Collection $collection): void
    {
        $this->change(
            $collection,
            function (array $blockRow) use ($collection): void {
                $blockId = $collection->blockId;
                if ($this->findQuery($this->loadBlockCollection($blockId, $collection->status)) === null) {
                    return;
                }

                $collectionId = $this->loadOrCreateRow($blockRow);
                if ($this->isDynamic($collectionId)) {
                    $this->getLayoutWriter()->deleteQuery($collectionId);
                }

                // Now the parameters of the block tell which content it shows. They must not bring another query.
                $source = $this->getSource($blockId, $this->gateway->loadCollection($collectionId));
                if ($source['query_type'] !== null || (!$source['items'] && count($this->gateway->loadCollectionItems($collectionId)) > 0)) {
                    $this->getLayoutWriter()->updateBlockParameters($blockRow, ['query_type' => 'manual']);
                }
            },
        );
    }

    /**
     * Makes the changes while nobody else can change the layout. The closure gets the row of the block.
     *
     * @param \Closure(array<string, mixed>): void $changes
     */
    private function change(Collection $collection, Closure $changes): void
    {
        $blockRow = $this->loadWritableRow($collection);

        $this->getLayoutWriter()->changeBlocks(
            (int) $blockRow['layout_id'],
            function () use ($collection, $changes): void {
                $blockRow = $this->loadWritableRow($collection);

                // A gallery always shows the content of the location, if there is one, and nothing else
                $identifier = $this->blockHandler->loadBlock($collection->blockId, $collection->status)->definitionIdentifier;
                $parameters = $this->gateway->loadBlockParameters([$collection->blockId])[$collection->blockId] ?? [];
                if ($identifier === 'gallery' && (int) ($parameters['parent_node_id'] ?? 0) > 0) {
                    throw ReadOnlyStorageException::cannotStore('the parameters of the block set which content it shows');
                }

                [$blockSettings, $itemSettings] = $this->loadSettings($blockRow);

                $changes($blockRow);
                $this->gateway->reset();

                // The copy for older servers has the items in their order, so it has to follow every change of the list
                $blockRow = $this->loadWritableRow($collection);
                if (BlockSettings::isSupported($blockRow)) {
                    [, $newItemSettings] = $this->loadSettings($blockRow, []);
                    $this->storeSettings($blockRow, $blockSettings, $itemSettings + $newItemSettings);
                }
            },
        );
    }

    /**
     * Returns the settings of the block and of all of its items, by the ID of the item.
     *
     * @param array<string, mixed> $blockRow
     * @param array<string, string|null>|null $parameters
     *
     * @return array{
     *     array{config: array<string, mixed>, always_available: bool, translatable: bool},
     *     array<int, array{view_type: string, config: array<string, mixed>}>,
     * }
     */
    private function loadSettings(array $blockRow, ?array $parameters = null): array
    {
        $blockId = (int) $blockRow['id'];
        $parameters ??= $this->gateway->loadBlockParameters([$blockId])[$blockId] ?? [];

        return [
            $this->blockSettings->getBlockSettings($blockRow, $parameters),
            $this->blockSettings->getItemSettings($this->gateway->loadBlockItems($blockId), $parameters),
        ];
    }

    /**
     * Stores the changed settings of items, and the copy of all settings of the block if it is another one now.
     *
     * @param array<string, mixed> $blockRow
     * @param array{config: array<string, mixed>, always_available: bool, translatable: bool} $blockSettings
     * @param array<int, array{view_type: string, config: array<string, mixed>}> $itemSettings
     * @param array<int, array<string, string>> $itemColumns
     */
    private function storeSettings(array $blockRow, array $blockSettings, array $itemSettings, array $itemColumns = []): void
    {
        $blockId = (int) $blockRow['id'];
        $itemRows = $this->gateway->loadBlockItems($blockId);

        $copy = $this->blockSettings->createCopy($blockSettings, $itemRows, $itemSettings);
        $storedCopy = $this->gateway->loadBlockParameters([$blockId])[$blockId][BlockSettings::PARAMETER] ?? null;
        if (count($itemColumns) === 0 && $copy === $storedCopy) {
            return;
        }

        $this->getLayoutWriter()->updateBlockSettings(
            $blockRow,
            $blockRow['config'] === null ? $this->blockSettings->getBlockColumns($blockSettings) : [],
            $itemColumns + $this->blockSettings->getMissingItemColumns($itemRows, $itemSettings),
            $copy,
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function loadWritableRow(Collection $collection): array
    {
        $blockRow = $collection->status === Status::Draft ? $this->gateway->loadBlock($collection->blockId, Gateway::STATUS_DRAFT) : null;
        if ($blockRow === null) {
            throw ReadOnlyStorageException::cannotStore('only blocks which belong to the draft can be changed');
        }

        return $blockRow;
    }

    private function getLayoutWriter(): LayoutWriter
    {
        if ($this->layoutWriter === null) {
            throw ReadOnlyStorageException::cannotStore('the application was updated and its cache is not cleared yet');
        }

        return $this->layoutWriter;
    }

    private function loadBlockCollection(int $blockId, Status $status): Collection
    {
        $collection = $this->loadCollections($this->blockHandler->loadBlock($blockId, $status))[self::COLLECTION_IDENTIFIER] ?? null;
        if ($collection === null) {
            throw new NotFoundException('collection of block', $blockId);
        }

        return $collection;
    }

    /**
     * Returns the ID of the collection of the block, which is created if the block does not have one yet.
     *
     * @param array<string, mixed> $blockRow
     */
    private function loadOrCreateRow(array $blockRow): int
    {
        $collectionRow = $this->gateway->loadBlockCollection((int) $blockRow['id']);
        if ($collectionRow !== null) {
            return (int) $collectionRow['id'];
        }

        $collectionId = $this->getLayoutWriter()->createCollection((int) $blockRow['id'], 0, 0);
        $this->gateway->reset();

        return $collectionId;
    }

    private function isDynamic(int $collectionId): bool
    {
        return ($this->gateway->loadCollection($collectionId)['collection_type'] ?? '') === 'dynamic';
    }

    /**
     * The offset, the limit and the parameters of such query are spread over the parameters of the block.
     */
    private function refuseBlockQuery(int $blockId): void
    {
        $source = $this->getSource($blockId, $this->gateway->loadBlockCollection($blockId));
        if ($source['query_type'] !== null && $source['query_id'] <= 0) {
            throw ReadOnlyStorageException::cannotStore('the parameters of the block set which content it shows');
        }
    }

    /**
     * @param array<string, array<string, mixed>> $config
     */
    private function refuseItemSettings(?string $viewType, array $config): void
    {
        if ($viewType !== null && $viewType !== '') {
            throw ReadOnlyStorageException::cannotStore('items do not have a view type of their own there');
        }

        foreach ($config as $configKey => $values) {
            foreach ($values as $value) {
                if (!in_array($value, [null, '', false, [], 'visible'], true)) {
                    throw ReadOnlyStorageException::cannotStore(sprintf('items do not have the "%s" configuration there', $configKey));
                }
            }
        }
    }

    /**
     * Puts the item at the position, or at the end if there is none, in the same way as Exponential.
     *
     * The items of a manual collection are numbered without gaps. In a dynamic one the position is a place between the
     * results of the query. An item which is already there moves down, with those directly behind it.
     */
    private function putInOrder(int $collectionId, int $itemId, ?int $position, ?int $previousPosition = null): void
    {
        if ($position !== null && $position < 0) {
            throw new BadStateException('position', 'Position cannot be negative.');
        }

        $otherRows = array_values(
            array_filter(
                $this->gateway->loadCollectionItems($collectionId),
                static fn (array $row): bool => (int) $row['id'] !== $itemId,
            ),
        );

        $this->getLayoutWriter()->updateItemPositions(
            $this->isDynamic($collectionId) ?
                $this->getPinnedPositions($otherRows, $itemId, $position, $previousPosition) :
                $this->getListPositions($otherRows, $itemId, $position),
        );
    }

    /**
     * @param array<int, array<string, mixed>> $otherRows
     *
     * @return array<int, int>
     */
    private function getListPositions(array $otherRows, int $itemId, ?int $position): array
    {
        // The rows of content without a location are not shown, so they do not count
        $shownIndexes = array_keys(array_filter($otherRows, fn (array $row): bool => $this->isItemRow($row)));
        if ($position !== null && $position > count($shownIndexes)) {
            throw new BadStateException('position', 'Position is out of range.');
        }

        $itemIds = array_map(static fn (array $row): int => (int) $row['id'], $otherRows);
        array_splice($itemIds, $position !== null ? $shownIndexes[$position] ?? count($itemIds) : count($itemIds), 0, [$itemId]);

        return array_flip($itemIds);
    }

    /**
     * @param array<int, array<string, mixed>> $otherRows
     *
     * @return array<int, int>
     */
    private function getPinnedPositions(array $otherRows, int $itemId, ?int $position, ?int $previousPosition): array
    {
        $itemIds = [];
        $nextPosition = 0;
        foreach ($otherRows as $row) {
            $otherPosition = max((int) $row['position'], $nextPosition);
            $itemIds[$otherPosition] = (int) $row['id'];
            $nextPosition = $otherPosition + 1;
        }

        $position ??= $nextPosition;

        if ($previousPosition !== null && isset($itemIds[$position]) && !isset($itemIds[$previousPosition]) && abs($position - $previousPosition) === 1) {
            // Items next to each other change places
            $itemIds[$previousPosition] = $itemIds[$position];
        } else {
            $movedId = $itemIds[$position] ?? null;
            for ($nextPosition = $position + 1; $movedId !== null; ++$nextPosition) {
                [$movedId, $itemIds[$nextPosition]] = [$itemIds[$nextPosition] ?? null, $movedId];
            }
        }

        $itemIds[$position] = $itemId;

        return array_flip($itemIds);
    }

    /**
     * Returns the parameters for a new query. A default value which Exponential does not know for the query is replaced
     * by the one which it uses.
     *
     * @param array<string, mixed> $values
     *
     * @return array<string, mixed>
     */
    private function getNewQueryValues(string $type, array $values): array
    {
        $queryType = $this->definitions->getQueryType($type);
        $defaultValues = $queryType !== null ? $this->parameterNormalizer->normalize($queryType, []) : [];

        foreach (IdentifierMap::getCollectionQueryValues($type) as $name => $knownValues) {
            $value = $values[$name] ?? null;
            if (
                array_key_exists($name, $defaultValues)
                && !in_array($value, $knownValues, true)
                && ($value === null || $this->isSame($value, $defaultValues[$name]))
            ) {
                $values[$name] = $knownValues[0];
            }
        }

        if ($type !== self::TOPIC_QUERY_TYPE) {
            return $values;
        }

        // Without a selected topic Exponential uses the one of the page
        if (($values['topic_content_id'] ?? null) === null) {
            $values['use_topic_from_current_content'] = true;
        }

        return $this->withoutEmptyLocation($this->withoutUnusedTopic($values + ['parent_location_id' => null]));
    }

    /**
     * Returns the parameters with which Exponential runs a stored query by topic. It does not look at some of them,
     * and searches everywhere if no location is selected.
     *
     * @param array<string, mixed> $parameters
     *
     * @return array<string, mixed>
     */
    private function getUsedTopicValues(array $parameters): array
    {
        foreach (IdentifierMap::getCollectionQueryValues(self::TOPIC_QUERY_TYPE) as $name => $knownValues) {
            if (!in_array($parameters[$name] ?? null, $knownValues, true)) {
                $parameters[$name] = $knownValues[0];
            }
        }

        $parameters['use_topic_from_current_content'] = (int) ($parameters['topic_content_id'] ?? 0) <= 0;

        return $this->withoutEmptyLocation($parameters + ['parent_location_id' => null]);
    }

    /**
     * @param array<string, mixed> $values
     *
     * @return array<string, mixed>
     */
    private function withoutEmptyLocation(array $values): array
    {
        if (array_key_exists('parent_location_id', $values) && (int) $values['parent_location_id'] <= 0) {
            $values['parent_location_id'] = self::CONTENT_ROOT_LOCATION_ID;
        }

        return $values;
    }

    /**
     * Exponential uses a selected topic even if the topic of the page is asked for, so only one of them is stored.
     *
     * @param array<string, mixed> $values
     *
     * @return array<string, mixed>
     */
    private function withoutUnusedTopic(array $values): array
    {
        if (($values['use_topic_from_current_content'] ?? false) === true) {
            $values['topic_content_id'] = null;
        }

        return $values;
    }

    /**
     * Returns all parameters to store: the stored ones, also those which are not known here, with the new values.
     *
     * @param array<string, mixed> $values
     * @param array<string, mixed> $storedParameters
     *
     * @return array<string, mixed>
     */
    private function getQueryParameters(string $type, array $values, array $storedParameters): array
    {
        $queryType = $this->definitions->getQueryType($type);
        $defaultValues = $queryType !== null ? $this->parameterNormalizer->normalize($queryType, []) : [];

        $knownValues = IdentifierMap::getCollectionQueryValues($type);

        foreach ($values as $name => $value) {
            if (isset($knownValues[$name]) && !in_array($value, $knownValues[$name], true)) {
                throw ReadOnlyStorageException::cannotStore(
                    sprintf(
                        'the query only works there when "%s" is %s',
                        $name,
                        implode(' or ', array_map('json_encode', $knownValues[$name])),
                    ),
                );
            }

            if (IdentifierMap::isCollectionQueryParameter($type, $name)) {
                $storedParameters[$name] = is_array($value) ? array_values($value) : $value;
            } elseif (!$this->isSame($value, $defaultValues[$name] ?? null)) {
                throw ReadOnlyStorageException::cannotStore(sprintf('the query does not have the "%s" parameter there', $name));
            }
        }

        return $storedParameters;
    }

    /**
     * What was stored has to be read as what was asked for, e.g. the ID of a location can stand for another location.
     *
     * @param array<string, mixed> $values
     */
    private function refuseOtherQuery(Collection $collection, string $type, array $values): void
    {
        $query = $this->findQuery($this->loadBlockCollection($collection->blockId, $collection->status));
        if ($query === null || $query->type !== $type) {
            throw ReadOnlyStorageException::cannotStore(sprintf('lists cannot be filled by the "%s" query', $type));
        }

        foreach ($values as $name => $value) {
            if (!$this->isSame($value, $query->parameters[$query->mainLocale][$name] ?? null)) {
                throw ReadOnlyStorageException::cannotStore(sprintf('the value of "%s" cannot be stored without changing it', $name));
            }
        }
    }

    /**
     * Returns if Exponential does not make a difference between the values.
     */
    private function isSame(mixed $value1, mixed $value2): bool
    {
        $normalize = static function ($value) {
            if ($value === null || $value === '' || $value === [] || $value === false) {
                return null;
            }

            return is_array($value) ? array_map('strval', array_values($value)) : (is_bool($value) ? $value : (string) $value);
        };

        return $normalize($value1) === $normalize($value2);
    }

    /**
     * Returns if the row is an item. Other values are placeholders for content which does not have a location yet.
     *
     * @param array<string, mixed> $row
     */
    private function isItemRow(array $row): bool
    {
        return (int) $row['value_id'] > 0 && in_array($row['value_type'], self::LOCATION_VALUE_TYPES, true);
    }

    private function findCollection(int|string $collectionId, Status $status): ?Collection
    {
        $blockId = is_int($collectionId) ?
            ($collectionId < 0 ? -$collectionId : null) :
            UuidFactory::getId(UuidFactory::TYPE_BLOCK_COLLECTION, $collectionId);

        // The collection can have got a row of its own since the ID was given out
        $isBlockCollection = $blockId !== null;

        if ($blockId === null) {
            $numericId = is_int($collectionId) ? $collectionId : UuidFactory::getId(UuidFactory::TYPE_COLLECTION, $collectionId);
            $collectionRow = $numericId !== null ? $this->gateway->loadCollection($numericId) : null;
            if ($collectionRow === null) {
                return null;
            }

            $blockId = (int) $collectionRow['block_id'];
        }

        try {
            $collections = $this->loadCollections($this->blockHandler->loadBlock($blockId, $status));
        } catch (NotFoundException) {
            return null;
        }

        foreach ($collections as $collection) {
            if ($isBlockCollection || in_array($collectionId, [$collection->id, $collection->uuid], true)) {
                return $collection;
            }
        }

        return null;
    }

    /**
     * Returns the view type of a single item, or null if it has none which can be used here.
     */
    private function getItemViewType(int $blockId, int $status, string $viewType): ?string
    {
        $blockRow = $viewType !== '' ? $this->gateway->loadBlock($blockId, $status) : null;
        if ($blockRow === null) {
            return null;
        }

        [, , $itemViewType] = $this->identifierMap->getBlockDefinition(
            (string) $blockRow['definition_identifier'],
            (string) $blockRow['view_type'],
            $viewType,
        );

        // Another view type is returned if the block does not have this one here
        return $itemViewType === $viewType ? $viewType : null;
    }

    private function findQuery(Collection $collection): ?Query
    {
        $source = $this->getSource(
            $collection->blockId,
            $collection->id > 0 ? $this->gateway->loadCollection($collection->id) : null,
        );

        if ($source['query_type'] === null) {
            return null;
        }

        $type = $this->identifierMap->getQueryType($source['query_type']);
        $queryType = $this->definitions->getQueryType($type);

        return Query::fromArray(
            [
                'id' => $source['query_id'],
                'uuid' => $source['query_id'] > 0 ?
                    UuidFactory::create(UuidFactory::TYPE_QUERY, $source['query_id']) :
                    UuidFactory::create(UuidFactory::TYPE_BLOCK_QUERY, $source['query_id']),
                'collectionId' => $collection->id,
                'collectionUuid' => $collection->uuid,
                'type' => $type,
                'status' => $collection->status,
                'isTranslatable' => $collection->isTranslatable,
                'mainLocale' => $collection->mainLocale,
                'isAlwaysAvailable' => $collection->isAlwaysAvailable,
                'availableLocales' => $collection->availableLocales,
                'parameters' => [
                    $collection->mainLocale => $queryType !== null ?
                        $this->parameterNormalizer->normalize($queryType, $source['parameters']) :
                        $source['parameters'],
                ],
            ],
        );
    }

    /**
     * @param array<string, mixed>|null $collectionRow
     */
    private function mapCollection(Block $block, ?array $collectionRow): Collection
    {
        $collectionId = $collectionRow !== null ? (int) $collectionRow['id'] : -$block->id;
        $source = $this->getSource($block->id, $collectionRow);

        return Collection::fromArray(
            [
                'id' => $collectionId,
                'uuid' => $collectionId > 0 ?
                    UuidFactory::create(UuidFactory::TYPE_COLLECTION, $collectionId) :
                    UuidFactory::create(UuidFactory::TYPE_BLOCK_COLLECTION, $collectionId),
                'blockId' => $block->id,
                'blockUuid' => $block->uuid,
                // Exponential does not use the status of the collection, only the one of the block
                'status' => $block->status,
                'offset' => $source['offset'],
                'limit' => $source['limit'] > 0 ? $source['limit'] : null,
                'isTranslatable' => false,
                'mainLocale' => $block->mainLocale,
                'isAlwaysAvailable' => true,
                'availableLocales' => [$block->mainLocale],
            ],
        );
    }

    /**
     * Returns where the items of the block come from.
     *
     * @param array<string, mixed>|null $collectionRow
     *
     * @return array{items: bool, query_type: string|null, query_id: int, parameters: array<string, mixed>, offset: int, limit: int}
     */
    private function getSource(int $blockId, ?array $collectionRow): array
    {
        $isDynamic = $collectionRow !== null && $collectionRow['collection_type'] === 'dynamic';
        $offset = (int) ($collectionRow['offset_value'] ?? 0);
        $limit = (int) ($collectionRow['limit_value'] ?? 0);

        $queryRow = $isDynamic ? $this->gateway->loadCollectionQuery((int) $collectionRow['id']) : null;
        if ($queryRow !== null) {
            $parameters = json_decode((string) $queryRow['parameters'], true);
            $parameters = is_array($parameters) ? $parameters : [];

            if (is_numeric($parameters['parent_location_id'] ?? null)) {
                $parameters['parent_location_id'] = $this->referenceResolver->resolveLocationId((int) $parameters['parent_location_id']);
            }

            if ($queryRow['query_type'] === self::TOPIC_QUERY_TYPE) {
                $parameters = $this->getUsedTopicValues($parameters);
            }

            return [
                // Exponential only puts the picked items between the results when the results start with the first one
                'items' => $offset === 0,
                'query_type' => (string) $queryRow['query_type'],
                'query_id' => (int) $queryRow['id'],
                'parameters' => $parameters,
                'offset' => $offset,
                'limit' => $limit > 0 ? $limit : (int) ($parameters['limit'] ?? 0),
            ];
        }

        $blockParameters = $this->gateway->loadBlockParameters([$blockId])[$blockId] ?? [];
        unset($blockParameters[BlockSettings::PARAMETER]);
        $parentId = (int) ($blockParameters['parent_node_id'] ?? 0);
        $queryType = mb_trim($blockParameters['query_type'] ?? '');

        if ($queryType === '') {
            $usesItems = $collectionRow !== null
                && !$isDynamic
                && $parentId <= 0
                && (int) ($blockParameters['node_id'] ?? 0) <= 0
                && count($this->gateway->loadCollectionItems((int) $collectionRow['id'])) > 0;

            $queryType = $usesItems ? 'manual' : 'children';
        }

        if ($queryType === 'manual' || (isset(self::BLOCK_QUERY_TYPES[$queryType]) && $parentId <= 0)) {
            return [
                'items' => $queryType === 'manual',
                'query_type' => null,
                'query_id' => 0,
                'parameters' => [],
                'offset' => $offset,
                'limit' => $limit,
            ];
        }

        $isSearch = isset(self::BLOCK_QUERY_TYPES[$queryType]);

        return [
            'items' => false,
            'query_type' => $isSearch ? 'exponential_content_search' : $queryType,
            'query_id' => -$blockId,
            'parameters' => $isSearch ? $this->getSearchParameters($queryType, $parentId, $blockParameters) : $blockParameters,
            'offset' => (int) ($blockParameters['offset'] ?? 0),
            'limit' => (int) ($blockParameters['limit'] ?? self::BLOCK_QUERY_LIMIT),
        ];
    }

    /**
     * Returns the parameters of the content search query which finds the same content as the query set in the
     * parameters of the block.
     *
     * @param array<string, string|null> $blockParameters
     *
     * @return array<string, mixed>
     */
    private function getSearchParameters(string $queryType, int $parentId, array $blockParameters): array
    {
        $sort = $queryType !== 'latest' ? explode(':', $blockParameters['sort'] ?? '') : [''];
        $sortTypes = [
            'name' => 'content_name',
            'content_name' => 'content_name',
            'modified' => 'date_modified',
            'date_modified' => 'date_modified',
            'priority' => 'location_priority',
        ];

        $contentTypes = preg_split('/[\s,]+/', $blockParameters['class_filter'] ?? '', -1, PREG_SPLIT_NO_EMPTY);
        $contentTypes = is_array($contentTypes) ? $contentTypes : [];

        return [
            'use_current_location' => false,
            'parent_location_id' => $parentId,
            'sort_type' => $sortTypes[mb_trim($sort[0])] ?? 'date_published',
            'sort_direction' => mb_trim($sort[1] ?? '') === 'asc' ? 'ascending' : 'descending',
            'query_type' => self::BLOCK_QUERY_TYPES[$queryType],
            'only_main_locations' => false,
            'filter_by_content_type' => count($contentTypes) > 0,
            'content_types' => array_map('strval', $contentTypes),
            'content_types_filter' => ($blockParameters['class_filter_type'] ?? '') === 'exclude' ? 'exclude' : 'include',
        ];
    }
}
