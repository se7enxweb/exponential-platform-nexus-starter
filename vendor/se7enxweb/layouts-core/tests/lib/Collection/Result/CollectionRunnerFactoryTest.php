<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Collection\Result;

use Doctrine\DBAL\Connection;
use Netgen\Layouts\API\Values\Collection\Collection;
use Netgen\Layouts\API\Values\Collection\Query;
use Netgen\Layouts\Collection\Item\VisibilityResolver;
use Netgen\Layouts\Collection\Result\CollectionRunnerFactory;
use Netgen\Layouts\Collection\Result\DynamicCollectionRunner;
use Netgen\Layouts\Collection\Result\ExponentialCollectionRunner;
use Netgen\Layouts\Collection\Result\ManualCollectionRunner;
use Netgen\Layouts\Item\CmsItemBuilderInterface;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\LayoutTypeFilter;
use Netgen\Layouts\Persistence\Storage\StorageSelector;
use Netgen\Layouts\Tests\Collection\Stubs\QueryType;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

use const PHP_INT_MAX;

#[CoversClass(CollectionRunnerFactory::class)]
final class CollectionRunnerFactoryTest extends TestCase
{
    private CollectionRunnerFactory $factory;

    protected function setUp(): void
    {
        $cmsItemBuilderStub = self::createStub(CmsItemBuilderInterface::class);

        $this->factory = new CollectionRunnerFactory($cmsItemBuilderStub, new VisibilityResolver([]));
    }

    public function testGetCollectionRunnerWithManualCollection(): void
    {
        $runner = $this->factory->getCollectionRunner(Collection::fromArray(['query' => null]));

        self::assertInstanceOf(ManualCollectionRunner::class, $runner);
    }

    /**
     * @param class-string $runnerClass
     */
    #[DataProvider('storageDataProvider')]
    public function testGetCollectionRunnerDependsOnTheStorage(string $storage, string $runnerClass): void
    {
        $factory = new CollectionRunnerFactory(
            self::createStub(CmsItemBuilderInterface::class),
            new VisibilityResolver([]),
            new StorageSelector(new Gateway(self::createStub(Connection::class), new LayoutTypeFilter([])), $storage),
        );

        $query = Query::fromArray(['queryType' => new QueryType('type')]);

        self::assertInstanceOf($runnerClass, $factory->getCollectionRunner(Collection::fromArray(['query' => $query])));
        self::assertInstanceOf(ManualCollectionRunner::class, $factory->getCollectionRunner(Collection::fromArray(['query' => null])));
    }

    /**
     * @return iterable<string, array{string, class-string}>
     */
    public static function storageDataProvider(): iterable
    {
        yield 'layouts of the platform' => [StorageSelector::STORAGE_PLATFORM, DynamicCollectionRunner::class];

        yield 'layouts of Exponential' => [StorageSelector::STORAGE_EXPONENTIAL, ExponentialCollectionRunner::class];
    }

    public function testGetCollectionRunnerWithDynamicCollection(): void
    {
        $runner = $this->factory->getCollectionRunner(
            Collection::fromArray(
                [
                    'query' => Query::fromArray(
                        [
                            'queryType' => new QueryType('type'),
                        ],
                    ),
                ],
            ),
        );

        self::assertInstanceOf(DynamicCollectionRunner::class, $runner);
    }

    public function testGetCollectionRunnerWithDynamicContextualCollection(): void
    {
        $runner = $this->factory->getCollectionRunner(
            Collection::fromArray(
                [
                    'query' => Query::fromArray(
                        [
                            'queryType' => new QueryType('type', [], null, true),
                        ],
                    ),
                ],
            ),
            PHP_INT_MAX,
        );

        self::assertInstanceOf(DynamicCollectionRunner::class, $runner);
    }
}
