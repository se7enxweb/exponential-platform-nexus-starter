<?php

declare(strict_types=1);

namespace Netgen\Layouts\Collection\Result;

use Iterator;
use Netgen\Layouts\API\Values\Collection\Collection;
use Netgen\Layouts\API\Values\Collection\Query;
use Netgen\Layouts\Collection\Item\VisibilityResolverInterface;
use Netgen\Layouts\Item\CmsItemInterface;

use function array_key_first;
use function array_shift;
use function array_slice;
use function count;
use function ksort;

/**
 * Runs a collection with a query which is stored by Exponential, with the rules of Exponential for its picked items:
 *
 * - An item keeps its position between the results of the query. If the list ends before that position, the item
 *   follows the last result, where the runner for other collections leaves it out.
 * - A picked item is not repeated if the query finds it too.
 *
 * This takes all results of the query. As in Exponential, that is only done up to a number of results. Longer lists,
 * where a picked item is hardly ever behind the end, are left to the other runner.
 */
final class ExponentialCollectionRunner implements CollectionRunnerInterface
{
    private const int MAX_QUERY_RESULTS = 1000;

    /**
     * The list built last, as it is needed for the count and for the results.
     *
     * @var array{\Netgen\Layouts\API\Values\Collection\Collection, \Netgen\Layouts\Collection\Result\Result[]|null}|null
     */
    private ?array $list = null;

    public function __construct(
        private QueryRunnerInterface $queryRunner,
        private VisibilityResolverInterface $visibilityResolver,
        private CollectionRunnerInterface $innerRunner,
    ) {}

    public function runCollection(Collection $collection, int $offset, int $limit, int $flags = 0): Iterator
    {
        $results = $this->getResults($collection);

        yield from $results !== null ?
            array_slice($results, $offset, $limit) :
            $this->innerRunner->runCollection($collection, $offset, $limit, $flags);
    }

    public function count(Collection $collection): int
    {
        $results = $this->getResults($collection);

        return $results !== null ? count($results) : $this->innerRunner->count($collection);
    }

    /**
     * Returns all results of the collection, or null if it has nothing to be placed between the results of its query.
     *
     * @return \Netgen\Layouts\Collection\Result\Result[]|null
     */
    private function getResults(Collection $collection): ?array
    {
        if ($this->list === null || $this->list[0] !== $collection) {
            $this->list = [$collection, $this->buildResults($collection)];
        }

        return $this->list[1];
    }

    /**
     * @return \Netgen\Layouts\Collection\Result\Result[]|null
     */
    private function buildResults(Collection $collection): ?array
    {
        $query = $collection->query;
        if (!$query instanceof Query) {
            return null;
        }

        $shownItems = [];
        $hiddenItems = [];
        $shownValues = [];

        foreach ($collection->items as $item) {
            if ($this->visibilityResolver->isVisible($item) && $item->isValid) {
                $shownItems[$item->position] = $item;
                $shownValues[$this->getKey($item->cmsItem)] = true;
            } else {
                $hiddenItems[$item->position] = $item;
            }
        }

        $queryCount = count($shownItems) > 0 ? $this->queryRunner->count($query) : 0;
        if (count($shownItems) === 0 || $queryCount > self::MAX_QUERY_RESULTS) {
            return null;
        }

        ksort($shownItems);

        $queryValues = [];
        foreach ($queryCount > 0 ? $this->queryRunner->runQuery($query, 0, $queryCount) : [] as $queryValue) {
            if (!isset($shownValues[$this->getKey($queryValue)])) {
                $queryValues[] = $queryValue;
            }
        }

        $results = [];
        for ($i = 0; count($shownItems) > 0 || count($queryValues) > 0; ++$i) {
            $itemPosition = array_key_first($shownItems);
            $subItem = null;

            if ($itemPosition !== null && ($itemPosition === $i || count($queryValues) === 0)) {
                $value = new ManualItem($shownItems[$itemPosition]);
                unset($shownItems[$itemPosition]);
            } else {
                $value = array_shift($queryValues);
                $subItem = isset($hiddenItems[$i]) ? new ManualItem($hiddenItems[$i]) : null;
            }

            $results[] = Result::fromArray(
                [
                    'position' => $i,
                    'item' => $value,
                    'subItem' => $subItem,
                    'slot' => $collection->getSlot($i),
                ],
            );
        }

        return $results;
    }

    private function getKey(CmsItemInterface $item): string
    {
        return $item->valueType . ':' . $item->value;
    }
}
