<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential\Handler;

use Netgen\Layouts\Exception\NotFoundException;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Persistence\Exponential\Definitions;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\Handler\BlockHandler;
use Netgen\Layouts\Persistence\Exponential\Handler\CollectionHandler;
use Netgen\Layouts\Persistence\Exponential\IdentifierMap;
use Netgen\Layouts\Persistence\Exponential\LayoutLoader;
use Netgen\Layouts\Persistence\Exponential\LayoutTypeFilter;
use Netgen\Layouts\Persistence\Exponential\LocaleMapper;
use Netgen\Layouts\Persistence\Exponential\ParameterNormalizer;
use Netgen\Layouts\Persistence\Exponential\ReferenceResolver;
use Netgen\Layouts\Persistence\Exponential\UuidFactory;
use Netgen\Layouts\Persistence\Handler\CollectionHandlerInterface;
use Netgen\Layouts\Persistence\Values\Collection\Collection;
use Netgen\Layouts\Persistence\Values\Collection\Item;
use Netgen\Layouts\Persistence\Values\Status;
use Netgen\Layouts\Tests\Persistence\Exponential\ReadOnlyTestTrait;
use Netgen\Layouts\Tests\Persistence\Exponential\TestCaseTrait;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Uuid;

use function array_map;

#[CoversClass(ReadOnlyStorageException::class)]
#[CoversClass(Definitions::class)]
#[CoversClass(Gateway::class)]
#[CoversClass(BlockHandler::class)]
#[CoversClass(CollectionHandler::class)]
#[CoversClass(IdentifierMap::class)]
#[CoversClass(LayoutLoader::class)]
#[CoversClass(LayoutTypeFilter::class)]
#[CoversClass(LocaleMapper::class)]
#[CoversClass(ParameterNormalizer::class)]
#[CoversClass(ReferenceResolver::class)]
#[CoversClass(UuidFactory::class)]
final class CollectionHandlerTest extends TestCase
{
    use ReadOnlyTestTrait;
    use TestCaseTrait;

    private CollectionHandlerInterface $collectionHandler;

    protected function setUp(): void
    {
        $this->createExponentialDatabase();
        $this->collectionHandler = $this->createCollectionHandler();
    }

    protected function tearDown(): void
    {
        $this->closeExponentialDatabase();
    }

    public function testDynamicCollection(): void
    {
        $collection = $this->loadBlockCollection(205);

        self::assertSame(1, $collection->id);
        self::assertSame(0, $collection->offset);
        self::assertSame(6, $collection->limit);
        self::assertSame('en_GB', $collection->mainLocale);
        // The picked item stays at its position between the results
        self::assertSame([[2, 160]], $this->getItems($collection));

        $query = $this->collectionHandler->loadCollectionQuery($collection);

        self::assertSame('ibexa_content_search', $query->type);
        self::assertSame(
            [
                'use_current_location' => false,
                'parent_location_id' => 152,
                'sort_type' => 'date_published',
                'sort_direction' => 'descending',
                'query_type' => 'list',
                'content_types' => ['ng_video'],
            ],
            $query->parameters['en_GB'],
        );
        self::assertSame(1, $this->collectionHandler->loadQuery(Uuid::fromString($query->uuid), Status::Published)->id);
    }

    public function testManualCollection(): void
    {
        $collection = $this->loadBlockCollection(206);

        self::assertSame(1, $collection->offset);
        self::assertNull($collection->limit);
        // Its own status is not used by Exponential
        self::assertSame(Status::Published, $collection->status);
        // Ordered, without gaps and without the item which has no location
        self::assertSame([[0, 162], [1, 161]], $this->getItems($collection));

        $this->expectException(NotFoundException::class);
        $this->collectionHandler->loadCollectionQuery($collection);
    }

    public function testManualCollectionOfBlockWithoutQueryType(): void
    {
        self::assertSame([[0, 164]], $this->getItems($this->loadBlockCollection(210)));
    }

    public function testQueryInBlockParameters(): void
    {
        $collection = $this->loadBlockCollection(207);

        self::assertSame(5, $collection->limit);
        self::assertSame([], $this->getItems($collection));

        $query = $this->collectionHandler->loadCollectionQuery($collection);

        self::assertSame(-207, $query->id);
        self::assertSame('ibexa_content_search', $query->type);
        self::assertSame(152, $query->parameters['en_GB']['parent_location_id']);
        self::assertSame('content_name', $query->parameters['en_GB']['sort_type']);
        self::assertSame('ascending', $query->parameters['en_GB']['sort_direction']);
        self::assertSame(['ng_article', 'ng_news'], $query->parameters['en_GB']['content_types']);
        self::assertSame(-207, $this->collectionHandler->loadQuery(-207, Status::Published)->id);
        self::assertSame(-207, $this->collectionHandler->loadQuery(Uuid::fromString($query->uuid), Status::Published)->id);
    }

    public function testBlockWithoutCollectionRow(): void
    {
        $collection = $this->loadBlockCollection(211);

        self::assertSame(-211, $collection->id);
        self::assertSame(10, $collection->limit);
        self::assertSame([], $this->getItems($collection));
        self::assertSame('siblings', $this->collectionHandler->loadCollectionQuery($collection)->type);
        self::assertSame(-211, $this->collectionHandler->loadCollection(Uuid::fromString($collection->uuid), Status::Published)->id);
    }

    public function testBlockWhichHasNoCollections(): void
    {
        $block = $this->createBlockHandler()->loadBlock(201, Status::Published);

        self::assertSame([], $this->collectionHandler->loadCollections($block));
        self::assertSame([], $this->collectionHandler->loadCollectionReferences($block));

        $this->expectException(NotFoundException::class);
        $this->collectionHandler->loadCollectionReference($block, 'default');
    }

    public function testCollectionReference(): void
    {
        $block = $this->createBlockHandler()->loadBlock(205, Status::Published);
        $reference = $this->collectionHandler->loadCollectionReference($block, 'default');

        self::assertSame(1, $reference->collectionId);
        self::assertSame(205, $reference->blockId);
    }

    public function testLoadCollectionAndItem(): void
    {
        $collection = $this->loadBlockCollection(206);

        self::assertSame(2, $this->collectionHandler->loadCollection(2, Status::Published)->id);
        self::assertSame(2, $this->collectionHandler->loadCollection(Uuid::fromString($collection->uuid), Status::Published)->id);
        self::assertTrue($this->collectionHandler->collectionExists(2, Status::Published));
        self::assertFalse($this->collectionHandler->collectionExists(2, Status::Draft));
        // Its block does not exist
        self::assertFalse($this->collectionHandler->collectionExists(5, Status::Published));

        $item = $this->collectionHandler->loadItem(3, Status::Published);
        self::assertSame(162, $item->value);
        self::assertSame('ibexa_location', $item->valueType);
        self::assertSame(3, $this->collectionHandler->loadItem(Uuid::fromString($item->uuid), Status::Published)->id);
        self::assertSame(2, $this->collectionHandler->loadItemWithPosition($collection, 1)->id);

        $this->expectException(NotFoundException::class);
        $this->collectionHandler->loadItem(4, Status::Published);
    }

    public function testSlotsDoNotExist(): void
    {
        $collection = $this->loadBlockCollection(205);

        self::assertSame([], $this->collectionHandler->loadCollectionSlots($collection));
        self::assertFalse($this->collectionHandler->slotWithPositionExists($collection, 0));

        $this->expectException(NotFoundException::class);
        $this->collectionHandler->loadSlot(1, Status::Published);
    }

    public function testWritesAreRefused(): void
    {
        $supportedMethods = [
            'createCollection',
            'updateCollection',
            'addItem',
            'updateItem',
            'moveItem',
            'deleteItem',
            'deleteItems',
            'createQuery',
            'updateQueryTranslation',
            'deleteCollectionQuery',
        ];

        self::assertGreaterThan(12, $this->assertAllWritesAreRefused($this->collectionHandler, $supportedMethods));
    }

    private function loadBlockCollection(int $blockId): Collection
    {
        return $this->collectionHandler->loadCollections($this->createBlockHandler()->loadBlock($blockId, Status::Published))['default'];
    }

    /**
     * @return array<int, array{int, int|string|null}>
     */
    private function getItems(Collection $collection): array
    {
        return array_map(static fn (Item $item): array => [$item->position, $item->value], $this->collectionHandler->loadCollectionItems($collection));
    }
}
