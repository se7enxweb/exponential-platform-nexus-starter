<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Core\Service\Exponential;

use Netgen\Layouts\API\Values\Block\Block;
use Netgen\Layouts\API\Values\Collection\Collection;
use Netgen\Layouts\API\Values\Collection\CollectionType;
use Netgen\Layouts\API\Values\Collection\Item;
use Netgen\Layouts\API\Values\Collection\ItemCreateStruct;
use Netgen\Layouts\API\Values\Collection\Query;
use Netgen\Layouts\API\Values\Layout\Layout;
use Netgen\Layouts\API\Values\Status;
use Netgen\Layouts\Collection\Item\ItemDefinition;
use Netgen\Layouts\Collection\QueryType\QueryType;
use Netgen\Layouts\Collection\Registry\ItemDefinitionRegistry;
use Netgen\Layouts\Collection\Registry\QueryTypeRegistry;
use Netgen\Layouts\Exception\BadStateException;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Persistence\Doctrine\TransactionHandler;
use Netgen\Layouts\Persistence\Exponential\Handler\CollectionHandler;
use Netgen\Layouts\Persistence\TransactionHandlerInterface;
use Netgen\Layouts\Persistence\Values\Collection\QueryTranslationUpdateStruct;
use Netgen\Layouts\Persistence\Values\Status as PersistenceStatus;
use Netgen\Layouts\Tests\Core\CoreTestCase;
use Netgen\Layouts\Tests\Persistence\Exponential\TestCaseTrait;
use PHPUnit\Framework\Attributes\CoversClass;
use Symfony\Component\Uid\Uuid;

use function array_filter;
use function array_keys;
use function array_map;
use function array_replace;
use function array_values;
use function json_decode;
use function json_encode;
use function sprintf;

/**
 * Fills the lists of layouts stored by Exponential through the services of the platform, and checks the rows.
 */
#[CoversClass(CollectionHandler::class)]
final class ListEditingTest extends CoreTestCase
{
    use RegistriesTrait;
    use TestCaseTrait {
        createLayoutHandler as protected;
        createBlockHandler as protected;
        createCollectionHandler as protected;
        createLayoutResolverHandler as protected;
    }

    private const string LANDING_PAGE_UUID = 'bbbbbbbb-2222-5222-8000-2222222222bb';

    private Layout $draft;

    protected function setUp(): void
    {
        $this->createExponentialDatabase();

        parent::setUp();

        $this->draft = $this->layoutService->createDraft($this->layoutService->loadLayout(Uuid::fromString(self::LANDING_PAGE_UUID)), true);
    }

    protected function tearDown(): void
    {
        $this->closeExponentialDatabase();
    }

    public function testPickItems(): void
    {
        // This list also has a row for content which does not have a location yet
        self::assertSame(['1 ez_content 162', '2 ez_object_pending 999', '3 ez_location 161'], $this->getItemRows('Block 206'));

        $item = $this->addItem('Block 206', 170);
        self::assertSame(2, $item->position);
        $this->addItem('Block 206', 171, 0);
        $this->addItem('Block 206', 172, 2);

        $expected = [
            '0 ez_location 171',
            '1 ez_content 162',
            '2 ez_object_pending 999',
            '3 ez_location 172',
            '4 ez_location 161',
            '5 ez_location 170',
        ];
        self::assertSame($expected, $this->getItemRows('Block 206'));
        self::assertSame(['0 171', '1 162', '2 172', '3 161', '4 170'], $this->getItems('Block 206'));

        $this->publish();
        self::assertSame($expected, $this->getItemRows('Block 206'));
    }

    public function testMoveAndRemoveItems(): void
    {
        $this->addItem('Block 206', 170);

        $this->collectionService->moveItem($this->getItem('Block 206', 170), 0);
        self::assertSame(['0 170', '1 162', '2 161'], $this->getItems('Block 206'));
        $this->collectionService->moveItem($this->getItem('Block 206', 170), 1);
        self::assertSame(['0 162', '1 170', '2 161'], $this->getItems('Block 206'));

        $this->collectionService->deleteItem($this->getItem('Block 206', 162));
        self::assertSame(['0 ez_object_pending 999', '1 ez_location 170', '2 ez_location 161'], $this->getItemRows('Block 206'));

        $this->collectionService->deleteItems($this->getCollection('Block 206'));
        self::assertSame([], $this->getItemRows('Block 206'));

        // The published layout has its own items
        self::assertSame(['1 ez_content 162', '2 ez_object_pending 999', '3 ez_location 161'], $this->getItemRows('Block 206', '2'));
    }

    public function testItemsBetweenTheResultsOfAQuery(): void
    {
        self::assertSame(['2 160'], $this->getItems('Block 205'));

        // The item which is there moves down, and those directly behind it
        $this->addItem('Block 205', 170, 2);
        $this->addItem('Block 205', 171, 5);
        $this->addItem('Block 205', 172, 2);
        self::assertSame(['2 172', '3 170', '4 160', '5 171'], $this->getItems('Block 205'));

        // To a free place, and to the place of the next one
        $this->collectionService->moveItem($this->getItem('Block 205', 171), 0);
        $this->collectionService->moveItem($this->getItem('Block 205', 172), 3);
        self::assertSame(['0 171', '2 170', '3 172', '4 160'], $this->getItems('Block 205'));

        $this->collectionService->moveItem($this->getItem('Block 205', 171), 2);
        self::assertSame(['2 171', '3 170', '4 172', '5 160'], $this->getItems('Block 205'));

        // The others stay where they are
        $this->collectionService->deleteItem($this->getItem('Block 205', 170));
        self::assertSame(['2 171', '4 172', '5 160'], $this->getItems('Block 205'));
    }

    public function testFirstItemOfAnEmptyList(): void
    {
        $this->collectionService->deleteItems($this->getCollection('Block 210'));
        $this->addItem('Block 210', 170);
        self::assertSame(['0 ez_location 170'], $this->getItemRows('Block 210'));

        // This block does not have a row for its collection
        $this->collectionService->deleteItems($this->getCollection('Block 210'));
        $this->databaseConnection->executeStatement('DELETE FROM explayouts_collection WHERE block_id = ' . $this->getBlockRow('Block 210')['id']);
        $this->gateway->reset();
        $collection = $this->getCollection('Block 210');
        foreach ([171, 172] as $locationId) {
            $this->collectionService->addItem($collection, $this->createItemStruct($locationId));
        }

        self::assertSame(['0 171', '1 172'], $this->getItems('Block 210'));
    }

    public function testOffsetAndLimit(): void
    {
        $this->updateCollection('Block 205', 2, 4);
        self::assertSame(['dynamic', '2', '4'], $this->getCollectionValues('Block 205'));

        $collection = $this->getCollection('Block 205');
        self::assertSame([2, 4], [$collection->offset, $collection->limit]);

        // Exponential does not show picked items when the list starts later
        self::assertSame([], $this->getItems('Block 205'));
        $this->assertRefused(fn () => $this->addItem('Block 205', 170, 3), 'starts with the first one');

        $this->updateCollection('Block 205', 0, 0);
        self::assertNull($this->getCollection('Block 205')->limit);
        self::assertSame(['2 160'], $this->getItems('Block 205'));
    }

    public function testLimitOfTheQueryIsRemovedWithTheLimit(): void
    {
        $collectionId = (int) $this->getCollectionRow('Block 205')['id'];
        $parameters = $this->getQueryRow('Block 205')['parameters'] + ['limit' => 7];
        $this->databaseConnection->update('explayouts_collection_query', ['parameters' => json_encode($parameters)], ['collection_id' => $collectionId]);
        $this->databaseConnection->update('explayouts_collection', ['limit_value' => 0], ['id' => $collectionId]);
        $this->gateway->reset();
        self::assertSame(7, $this->getCollection('Block 205')->limit);

        $this->updateCollection('Block 205', 0, 0);
        self::assertNull($this->getCollection('Block 205')->limit);
        self::assertArrayNotHasKey('limit', $this->getQueryRow('Block 205')['parameters']);
    }

    public function testChangeQuery(): void
    {
        $before = $this->getQueryRow('Block 205');
        $this->updateQuery('Block 205', ['sort_type' => 'content_name', 'content_types' => ['ng_article', 'ng_news']]);

        // The location is stored with the ID which it has in the settings of Exponential. It was not changed.
        self::assertSame(
            ['query_type' => 'exponential_content_search', 'parameters' => array_replace($before['parameters'], ['sort_type' => 'content_name', 'content_types' => ['ng_article', 'ng_news']])],
            $this->getQueryRow('Block 205'),
        );
        self::assertSame(190, $before['parameters']['parent_location_id']);

        $this->updateQuery('Block 205', ['parent_location_id' => 97]);
        self::assertSame(97, $this->getQuery('Block 205')->getParameter('parent_location_id')->value);

        // This ID stands for another location
        $this->assertRefused(fn () => $this->updateQuery('Block 205', ['parent_location_id' => 190]), 'the value of "parent_location_id" cannot be stored');
    }

    public function testSavingAnUnchangedQueryStoresNothing(): void
    {
        $before = $this->loadAllRows();
        $this->updateQuery('Block 205', []);
        $this->updateCollection('Block 205', 0, 6);
        self::assertSame($before, $this->loadAllRows());
    }

    public function testFillListByQuery(): void
    {
        $this->changeType('Block 206', 'ibexa_content_search', ['parent_location_id' => 152, 'sort_type' => 'date_published', 'query_type' => 'tree']);

        self::assertSame('dynamic', $this->getCollectionValues('Block 206')[0]);
        $row = $this->getQueryRow('Block 206');
        self::assertSame('exponential_content_search', $row['query_type']);
        self::assertSame([152, false, 'tree'], [$row['parameters']['parent_location_id'], $row['parameters']['use_current_location'], $row['parameters']['query_type']]);

        // The row of an older query was used
        self::assertCount(1, $this->getQueryRows('Block 206'));

        $this->publish();
        self::assertSame('tree', $this->getQuery('Block 206')->getParameter('query_type')->value);
    }

    public function testFillListByTopic(): void
    {
        $this->changeType('Block 206', 'content_by_topic', ['parent_location_id' => 152]);

        $row = $this->getQueryRow('Block 206');
        self::assertSame('content_by_topic', $row['query_type']);
        self::assertSame([true, null, 152], [$row['parameters']['use_topic_from_current_content'], $row['parameters']['topic_content_id'], $row['parameters']['parent_location_id']]);

        // The default value is another one here
        self::assertSame('tree', $row['parameters']['query_type']);

        $this->updateQuery('Block 206', ['use_topic_from_current_content' => false, 'topic_content_id' => 300, 'sort_type' => 'content_name']);
        self::assertSame(300, $this->getQueryRow('Block 206')['parameters']['topic_content_id']);

        // Exponential would go on with the selected topic
        $this->updateQuery('Block 206', ['use_topic_from_current_content' => true]);
        self::assertNull($this->getQueryRow('Block 206')['parameters']['topic_content_id']);

        $this->assertRefused(fn () => $this->updateQuery('Block 206', ['query_type' => 'list']), 'when "query_type" is "tree"');
        $this->assertRefused(fn () => $this->updateQuery('Block 206', ['use_current_location' => true]), 'when "use_current_location" is false');
        $this->assertRefused(fn () => $this->updateQuery('Block 206', ['sort_type' => 'location_priority']), 'or "content_name"');
    }

    public function testListByTopicSearchesEverywhereWithoutLocation(): void
    {
        $this->changeType('Block 206', 'content_by_topic');
        self::assertSame(2, $this->getQueryRow('Block 206')['parameters']['parent_location_id']);

        $this->updateQuery('Block 206', ['parent_location_id' => 152]);
        $this->updateQuery('Block 206', ['parent_location_id' => null]);
        self::assertSame(2, $this->getQueryRow('Block 206')['parameters']['parent_location_id']);
    }

    public function testListByTopicIsReadAsInExponential(): void
    {
        $this->changeType('Block 206', 'content_by_topic');

        $stored = ['use_topic_from_current_content' => true, 'topic_content_id' => 300, 'use_current_location' => true, 'parent_location_id' => 0, 'sort_type' => 'location_priority', 'query_type' => 'list'];
        $this->databaseConnection->update('explayouts_collection_query', ['parameters' => json_encode($stored)], ['collection_id' => (int) $this->getCollectionRow('Block 206')['id']]);
        $this->gateway->reset();

        $query = $this->getCollection('Block 206')->query;
        self::assertNotNull($query);
        self::assertSame(
            [false, 300, false, 2, 'date_published', 'tree'],
            array_map(static fn (string $name) => $query->getParameter($name)->value, array_keys($stored)),
        );
    }

    public function testFillListByHand(): void
    {
        $this->addItem('Block 205', 170, 5);
        $this->changeType('Block 205', null);

        self::assertFalse($this->getCollection('Block 205')->hasQuery);
        self::assertSame(['manual', '0', '6'], $this->getCollectionValues('Block 205'));
        self::assertSame([], $this->getQueryRows('Block 205'));
        self::assertSame(['0 160', '1 170'], $this->getItems('Block 205'));
    }

    public function testQueryInTheParametersOfTheBlock(): void
    {
        $refused = 'the parameters of the block set which content it shows';
        $this->assertRefused(fn () => $this->updateQuery('Block 207', ['sort_type' => 'date_published']), $refused);
        $this->assertRefused(fn () => $this->updateCollection('Block 207', 0, 9), $refused);
        $this->assertRefused(fn () => $this->addItem('Block 207', 170, 0), $refused);

        // Another type can be chosen
        $this->changeType('Block 207', null);
        self::assertSame(['0 163'], $this->getItems('Block 207'));
        $this->addItem('Block 207', 170);
        self::assertSame(['0 163', '1 170'], $this->getItems('Block 207'));

        // This block did not have a collection
        $this->changeType('Block 211', 'ibexa_content_search', ['parent_location_id' => 152]);
        self::assertSame('dynamic', $this->getCollectionValues('Block 211')[0]);
        self::assertSame(152, $this->getQuery('Block 211')->getParameter('parent_location_id')->value);
    }

    public function testGalleryOfALocationIsNotChanged(): void
    {
        $this->databaseConnection->insert('explayouts_block_parameter', ['block_id' => (int) $this->getBlockRow('Block 210')['id'], 'name' => 'parent_node_id', 'value' => '152']);
        $this->gateway->reset();

        $this->assertRefused(fn () => $this->changeType('Block 210', null), 'the parameters of the block set which content it shows');
    }

    public function testCreateListWithQuery(): void
    {
        $queryStruct = $this->collectionService->newQueryCreateStruct($this->queryTypeRegistry->getQueryType('ibexa_content_search'));
        $queryStruct->setParameterValue('parent_location_id', 152);
        $collectionStruct = $this->collectionService->newCollectionCreateStruct($queryStruct);
        $collectionStruct->limit = 4;

        $struct = $this->blockService->newBlockCreateStruct($this->blockDefinitionRegistry->getBlockDefinition('list'));
        $struct->name = 'New';
        $struct->viewType = 'list';
        $struct->itemViewType = 'standard';
        $struct->addCollectionCreateStruct('default', $collectionStruct);
        $this->blockService->createBlockInZone($struct, $this->layoutService->loadLayoutDraft($this->draft->id)->getZone('main'));

        self::assertSame(['dynamic', '0', '4'], $this->getCollectionValues('New'));
        self::assertSame(152, $this->getQueryRow('New')['parameters']['parent_location_id']);
    }

    public function testChangesWhichExponentialCannotHoldAreRefused(): void
    {
        $this->assertRefused(fn () => $this->changeType('Block 206', 'ibexa_content_tags'), 'lists cannot be filled by the "ibexa_content_tags" query');
        $this->assertRefused(fn () => $this->addItem('Block 206', 170, null, 'ibexa_content'), 'items of the "ibexa_content" type');
        $this->assertRefused(
            function (): void {
                $struct = $this->createItemStruct(170);
                $struct->viewType = 'overlay';
                $this->collectionService->addItem($this->getCollection('Block 206'), $struct);
            },
            'items do not have a view type',
        );

        // Exponential does not use this parameter
        $this->assertRefused(
            function (): void {
                $query = $this->collectionHandler->loadQuery($this->getQuery('Block 205')->id, PersistenceStatus::Draft);
                $this->collectionHandler->updateQueryTranslation($query, 'en_GB', QueryTranslationUpdateStruct::fromArray(['parameters' => ['depth' => 3]]));
            },
            'does not have the "depth" parameter',
        );
    }

    public function testPositionOutOfRange(): void
    {
        $before = $this->loadAllRows();

        try {
            $this->addItem('Block 206', 170, 3);
            self::fail('The item was added.');
        } catch (BadStateException $e) {
            self::assertStringContainsString('out of range', $e->getMessage());
        }

        self::assertSame($before, $this->loadAllRows());
    }

    protected function createQueryTypeRegistry(): QueryTypeRegistry
    {
        $registry = $this->registries->get('query_type');
        self::assertInstanceOf(QueryTypeRegistry::class, $registry);

        return new QueryTypeRegistry(
            [
                'ibexa_content_search' => $registry->getQueryType('ibexa_content_search'),
                'content_by_topic' => $registry->getQueryType('content_by_topic'),
                'ibexa_content_tags' => QueryType::fromArray(['type' => 'ibexa_content_tags', 'isEnabled' => true, 'parameterDefinitions' => []]),
            ],
        );
    }

    protected function createItemDefinitionRegistry(): ItemDefinitionRegistry
    {
        return new ItemDefinitionRegistry(
            array_map(
                static fn (string $type): ItemDefinition => ItemDefinition::fromArray(['valueType' => $type, 'configDefinitions' => []]),
                ['ibexa_location' => 'ibexa_location', 'ibexa_content' => 'ibexa_content'],
            ),
        );
    }

    protected function createTransactionHandler(): TransactionHandlerInterface
    {
        return new TransactionHandler($this->databaseConnection);
    }

    private function publish(): void
    {
        $this->layoutService->publishLayout($this->layoutService->loadLayoutDraft($this->draft->id));
    }

    private function createItemStruct(int $locationId, string $type = 'ibexa_location'): ItemCreateStruct
    {
        return $this->collectionService->newItemCreateStruct($this->itemDefinitionRegistry->getItemDefinition($type), $locationId);
    }

    private function addItem(string $name, int $locationId, ?int $position = null, string $type = 'ibexa_location'): Item
    {
        return $this->collectionService->addItem($this->getCollection($name), $this->createItemStruct($locationId, $type), $position);
    }

    private function updateCollection(string $name, int $offset, int $limit): void
    {
        $collection = $this->getCollection($name);
        $struct = $this->collectionService->newCollectionUpdateStruct($collection);
        $struct->offset = $offset;
        $struct->limit = $limit;
        $this->collectionService->updateCollection($collection, $struct);
    }

    /**
     * @param array<string, mixed> $parameters
     */
    private function updateQuery(string $name, array $parameters): void
    {
        $query = $this->getQuery($name);
        $struct = $this->collectionService->newQueryUpdateStruct('en_GB', $query);
        foreach ($parameters as $parameterName => $value) {
            $struct->setParameterValue($parameterName, $value);
        }

        $this->collectionService->updateQuery($query, $struct);
    }

    /**
     * Makes the list a manual one, or one with the query.
     *
     * @param array<string, mixed> $parameters
     */
    private function changeType(string $name, ?string $queryType, array $parameters = []): void
    {
        $struct = null;
        if ($queryType !== null) {
            $struct = $this->collectionService->newQueryCreateStruct($this->queryTypeRegistry->getQueryType($queryType));
            foreach ($parameters as $parameterName => $value) {
                $struct->setParameterValue($parameterName, $value);
            }
        }

        $this->collectionService->changeCollectionType(
            $this->getCollection($name),
            $struct !== null ? CollectionType::Dynamic : CollectionType::Manual,
            $struct,
        );
    }

    /**
     * @return array<string, string|null>
     */
    private function getBlockRow(string $name, string $status = '1'): array
    {
        $rows = array_values(
            array_filter(
                $this->loadAllRows()['explayouts_block'],
                static fn (array $row): bool => $row['name'] === $name && $row['status'] === $status,
            ),
        );
        self::assertNotEmpty($rows, sprintf('There is no "%s".', $name));

        return $rows[0];
    }

    /**
     * Returns the block of the draft, or of the published layout if there is no draft any more.
     */
    private function getBlock(string $name): Block
    {
        $isDraft = $this->layoutService->layoutExists($this->draft->id, Status::Draft);
        $uuid = Uuid::fromString((string) $this->getBlockRow($name, $isDraft ? '1' : '2')['uuid']);

        return $isDraft ? $this->blockService->loadBlockDraft($uuid) : $this->blockService->loadBlock($uuid);
    }

    private function getCollection(string $name): Collection
    {
        return $this->getBlock($name)->getCollection('default');
    }

    private function getQuery(string $name): Query
    {
        $query = $this->getCollection($name)->query;
        self::assertInstanceOf(Query::class, $query);

        return $query;
    }

    private function getItem(string $name, int $locationId): Item
    {
        foreach ($this->getCollection($name)->items as $item) {
            if ($item->value === $locationId) {
                return $item;
            }
        }

        self::fail(sprintf('The location %d is not in the list.', $locationId));
    }

    /**
     * Returns positions and locations of the items as the platform reads them.
     *
     * @return string[]
     */
    private function getItems(string $name): array
    {
        $items = [];
        foreach ($this->getCollection($name)->items as $item) {
            $items[] = sprintf('%d %s', $item->position, $item->value);
        }

        return $items;
    }

    /**
     * @return array<string, string|null>
     */
    private function getCollectionRow(string $name, ?string $status = null): array
    {
        $status ??= $this->layoutService->layoutExists($this->draft->id, Status::Draft) ? '1' : '2';
        $blockId = $this->getBlockRow($name, $status)['id'];
        $rows = array_values(array_filter($this->loadAllRows()['explayouts_collection'], static fn (array $row): bool => $row['block_id'] === $blockId));
        self::assertCount(1, $rows);

        return $rows[0];
    }

    /**
     * @return array<int, string|null>
     */
    private function getCollectionValues(string $name): array
    {
        $row = $this->getCollectionRow($name);

        return [$row['collection_type'], $row['offset_value'], $row['limit_value']];
    }

    /**
     * Returns the rows of the items in the order in which Exponential shows them.
     *
     * @return string[]
     */
    private function getItemRows(string $name, ?string $status = null): array
    {
        $rows = $this->databaseConnection->fetchAllAssociative(
            'SELECT * FROM explayouts_collection_item WHERE collection_id = ? ORDER BY position ASC, id ASC',
            [(int) $this->getCollectionRow($name, $status)['id']],
        );

        return array_map(static fn (array $row): string => sprintf('%s %s %s', $row['position'], $row['value_type'], $row['value_id']), $rows);
    }

    /**
     * @return array<int, array{query_type: string|null, parameters: array<string, mixed>}>
     */
    private function getQueryRows(string $name): array
    {
        $collectionId = $this->getCollectionRow($name)['id'];
        $rows = [];
        foreach ($this->loadAllRows()['explayouts_collection_query'] as $row) {
            if ($row['collection_id'] === $collectionId) {
                $parameters = json_decode((string) $row['parameters'], true);
                self::assertIsArray($parameters);
                $rows[] = ['query_type' => $row['query_type'], 'parameters' => $parameters];
            }
        }

        return $rows;
    }

    /**
     * @return array{query_type: string|null, parameters: array<string, mixed>}
     */
    private function getQueryRow(string $name): array
    {
        $rows = $this->getQueryRows($name);
        self::assertCount(1, $rows);

        return $rows[0];
    }

    private function assertRefused(callable $change, string $message): void
    {
        $before = $this->loadAllRows();

        try {
            $change();
            self::fail('The change was not refused.');
        } catch (ReadOnlyStorageException $e) {
            self::assertStringContainsString($message, $e->getMessage());
        }

        self::assertFalse($this->databaseConnection->isTransactionActive());
        self::assertSame($before, $this->loadAllRows());
    }
}
