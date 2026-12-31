<?php

declare(strict_types=1);

namespace Netgen\Layouts\Collection\Result;

use Netgen\Layouts\API\Values\Collection\Collection;
use Netgen\Layouts\API\Values\Collection\Query;
use Netgen\Layouts\Collection\Item\VisibilityResolverInterface;
use Netgen\Layouts\Item\CmsItemBuilderInterface;
use Netgen\Layouts\Persistence\Storage\StorageSelector;

final class CollectionRunnerFactory
{
    public function __construct(
        private CmsItemBuilderInterface $cmsItemBuilder,
        private VisibilityResolverInterface $visibilityResolver,
        private ?StorageSelector $storageSelector = null,
    ) {}

    /**
     * Builds and returns the collection runner for provided collection.
     */
    public function getCollectionRunner(Collection $collection, int $flags = 0): CollectionRunnerInterface
    {
        $collectionQuery = $collection->query;

        if ($collectionQuery instanceof Query) {
            $queryRunner = $this->getQueryRunner($collectionQuery, $flags);

            $collectionRunner = new DynamicCollectionRunner($queryRunner, $this->visibilityResolver);

            return $this->storageSelector !== null && $this->storageSelector->useExponential() ?
                new ExponentialCollectionRunner($queryRunner, $this->visibilityResolver, $collectionRunner) :
                $collectionRunner;
        }

        return new ManualCollectionRunner($this->visibilityResolver);
    }

    /**
     * Builds the query runner for the provided query based on provided flags.
     */
    private function getQueryRunner(Query $query, int $flags = 0): QueryRunnerInterface
    {
        $showUnknownItems = (bool) ($flags & ResultSet::INCLUDE_UNKNOWN_ITEMS);

        if ($showUnknownItems && $query->isContextual) {
            return new ContextualQueryRunner();
        }

        return new QueryRunner($this->cmsItemBuilder);
    }
}
