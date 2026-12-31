<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Collection\Result;

use Netgen\Layouts\API\Values\Collection\Collection;
use Netgen\Layouts\API\Values\Collection\Item;
use Netgen\Layouts\API\Values\Collection\ItemList;
use Netgen\Layouts\API\Values\Collection\Query;
use Netgen\Layouts\API\Values\Collection\SlotList;
use Netgen\Layouts\Collection\Item\VisibilityResolver;
use Netgen\Layouts\Collection\Result\DynamicCollectionRunner;
use Netgen\Layouts\Collection\Result\ExponentialCollectionRunner;
use Netgen\Layouts\Collection\Result\ManualItem;
use Netgen\Layouts\Collection\Result\QueryRunner;
use Netgen\Layouts\Collection\Result\Result;
use Netgen\Layouts\Item\CmsItem;
use Netgen\Layouts\Item\CmsItemBuilderInterface;
use Netgen\Layouts\Item\CmsItemInterface;
use Netgen\Layouts\Item\NullCmsItem;
use Netgen\Layouts\Tests\Collection\Result\Stubs\Value;
use Netgen\Layouts\Tests\Collection\Stubs\QueryType;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

use function array_map;
use function range;

#[CoversClass(ExponentialCollectionRunner::class)]
final class ExponentialCollectionRunnerTest extends TestCase
{
    /**
     * @param array<int, int|null> $pinnedItems
     * @param int[] $queryValues
     * @param int[] $expected
     */
    #[DataProvider('listsDataProvider')]
    public function testRunCollection(array $pinnedItems, array $queryValues, array $expected): void
    {
        $collection = $this->getCollection($pinnedItems, $queryValues);
        $runner = $this->getRunner();

        self::assertCount($runner->count($collection), $expected);
        self::assertSame($expected, $this->getValues($runner, $collection, 0, 200));

        // Pages follow each other without a gap or a repetition
        $paged = [];
        for ($offset = 0; $offset < 12; $offset += 3) {
            $paged = [...$paged, ...$this->getValues($this->getRunner(), $collection, $offset, 3)];
        }

        self::assertSame($expected, $paged);
    }

    /**
     * @return iterable<string, array{array<int, int|null>, int[], int[]}>
     */
    public static function listsDataProvider(): iterable
    {
        yield 'nothing picked' => [[], [1, 2, 3], [1, 2, 3]];

        yield 'between the results' => [[1 => 10], [1, 2, 3], [1, 10, 2, 3]];

        yield 'directly after the results' => [[3 => 10], [1, 2, 3], [1, 2, 3, 10]];

        yield 'behind the end' => [[5 => 10], [1, 2, 3], [1, 2, 3, 10]];

        yield 'several behind the end' => [[9 => 11, 5 => 10], [1, 2, 3], [1, 2, 3, 10, 11]];

        yield 'between the results and behind the end' => [[0 => 10, 7 => 11], [1, 2, 3], [10, 1, 2, 3, 11]];

        yield 'without results' => [[5 => 10], [], [10]];

        yield 'also found by the query' => [[0 => 3], [1, 2, 3], [3, 1, 2]];

        yield 'also found by the query and behind the end' => [[5 => 1], [1, 2, 3], [2, 3, 1]];

        yield 'content which does not exist' => [[1 => null, 5 => 10], [1, 2, 3], [1, 2, 3, 10]];

        yield 'only content which does not exist' => [[5 => null], [1, 2, 3], [1, 2, 3]];
    }

    public function testPickedItemsAndPositions(): void
    {
        $results = [...$this->getRunner()->runCollection($this->getCollection([1 => null, 5 => 10], [1, 2, 3]), 0, 200)];

        self::assertSame([0, 1, 2, 3], array_map(static fn (Result $result): int => $result->position, $results));
        self::assertInstanceOf(ManualItem::class, $results[3]->item);
        self::assertNull($results[0]->subItem);

        // The result which takes the place of a picked item names the item, as for other collections
        self::assertInstanceOf(ManualItem::class, $results[1]->subItem);
    }

    public function testLongListsAreLeftToTheOtherRunner(): void
    {
        $collection = $this->getCollection([5 => 10], range(1000, 2000));
        $runner = $this->getRunner();

        self::assertSame(1002, $runner->count($collection));
        self::assertSame([1003, 1004, 10, 1005], $this->getValues($runner, $collection, 3, 4));
    }

    /**
     * @param array<int, int|null> $pinnedItems
     * @param int[] $queryValues
     */
    private function getCollection(array $pinnedItems, array $queryValues): Collection
    {
        $items = [];
        foreach ($pinnedItems as $position => $value) {
            $items[$position] = Item::fromArray(
                [
                    'value' => $value,
                    'cmsItem' => $value !== null ? self::getCmsItem($value) : new NullCmsItem('value'),
                    'position' => $position,
                ],
            );
        }

        return Collection::fromArray(
            [
                'items' => ItemList::fromArray($items),
                'slots' => SlotList::fromArray([]),
                'query' => Query::fromArray(['queryType' => new QueryType('query', array_map(static fn (int $value): Value => new Value($value), $queryValues))]),
            ],
        );
    }

    private function getRunner(): ExponentialCollectionRunner
    {
        $cmsItemBuilder = self::createStub(CmsItemBuilderInterface::class);
        $cmsItemBuilder->method('build')->willReturnCallback(static fn (Value $value): CmsItemInterface => self::getCmsItem((int) $value->value));

        $queryRunner = new QueryRunner($cmsItemBuilder);
        $visibilityResolver = new VisibilityResolver([]);

        return new ExponentialCollectionRunner(
            $queryRunner,
            $visibilityResolver,
            new DynamicCollectionRunner($queryRunner, $visibilityResolver),
        );
    }

    /**
     * @return mixed[]
     */
    private function getValues(ExponentialCollectionRunner $runner, Collection $collection, int $offset, int $limit): array
    {
        return array_map(
            static fn (Result $result) => $result->item->value,
            [...$runner->runCollection($collection, $offset, $limit)],
        );
    }

    private static function getCmsItem(int $value): CmsItem
    {
        return CmsItem::fromArray(['value' => $value, 'valueType' => 'value', 'isVisible' => true]);
    }
}
