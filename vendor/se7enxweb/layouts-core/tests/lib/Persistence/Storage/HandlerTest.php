<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Storage;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Result;
use Netgen\Bundle\LayoutsDebugBundle\DataCollector\LayoutsDataCollector;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\LayoutTypeFilter;
use Netgen\Layouts\Persistence\Handler\BlockHandlerInterface;
use Netgen\Layouts\Persistence\Handler\CollectionHandlerInterface;
use Netgen\Layouts\Persistence\Handler\LayoutHandlerInterface;
use Netgen\Layouts\Persistence\Handler\LayoutResolverHandlerInterface;
use Netgen\Layouts\Persistence\Storage\BlockHandler;
use Netgen\Layouts\Persistence\Storage\CollectionHandler;
use Netgen\Layouts\Persistence\Storage\LayoutHandler;
use Netgen\Layouts\Persistence\Storage\LayoutResolverHandler;
use Netgen\Layouts\Persistence\Storage\StorageSelector;
use Netgen\Layouts\Persistence\Values\Layout\Layout;
use Netgen\Layouts\Persistence\Values\LayoutResolver\Condition;
use Netgen\Layouts\Persistence\Values\LayoutResolver\RuleCondition;
use Netgen\Layouts\Persistence\Values\Status;
use Netgen\Layouts\Tests\Persistence\Storage\Stubs\PublishingLayoutHandlerInterface;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use ReflectionClass;
use ReflectionMethod;
use ReflectionNamedType;
use RuntimeException;

use function count;
use function str_contains;

#[CoversClass(BlockHandler::class)]
#[CoversClass(CollectionHandler::class)]
#[CoversClass(LayoutHandler::class)]
#[CoversClass(LayoutResolverHandler::class)]
final class HandlerTest extends TestCase
{
    /**
     * @param class-string $interface
     * @param class-string $class
     */
    #[DataProvider('handlerDataProvider')]
    public function testEveryCallGoesToTheSelectedHandler(string $interface, string $class): void
    {
        foreach ([true, false] as $platformHasLayouts) {
            foreach (new ReflectionClass($interface)->getMethods() as $method) {
                $arguments = [];
                foreach ($method->getParameters() as $index => $parameter) {
                    $type = $parameter->getType();
                    if (!$type instanceof ReflectionNamedType) {
                        // An ID or a value of any type
                        $arguments[] = $index + 100;
                    } elseif ($type->isBuiltin()) {
                        $arguments[] = ['int' => $index + 100, 'string' => 'argument ' . $index, 'bool' => true, 'array' => [$index], 'mixed' => $index + 100][$type->getName()];
                    } elseif ($type->getName() === Status::class) {
                        $arguments[] = Status::Draft;
                    } else {
                        $className = $type->getName() === Condition::class ? RuleCondition::class : $type->getName();
                        $arguments[] = new $className();
                    }
                }

                // The call itself is what matters, so the called handler never has to return a value
                $called = $this->createMock($interface);
                $called->expects(self::once())
                    ->method($method->getName())
                    ->with(...$arguments)
                    ->willThrowException(new RuntimeException('called'));

                $other = $this->createMock($interface);
                $other->expects(self::never())->method($method->getName());

                $handler = new ReflectionClass($class)->newInstance(
                    $platformHasLayouts ? $called : $other,
                    $platformHasLayouts ? $other : $called,
                    $this->createSelector($platformHasLayouts),
                );

                try {
                    new ReflectionMethod($handler, $method->getName())->invokeArgs($handler, $arguments);
                    self::fail($method->getName() . '() did not call the handler.');
                } catch (RuntimeException $e) {
                    self::assertSame('called', $e->getMessage());
                }
            }
        }
    }

    /**
     * @return iterable<string, array{class-string, class-string}>
     */
    public static function handlerDataProvider(): iterable
    {
        yield 'layout' => [LayoutHandlerInterface::class, LayoutHandler::class];

        yield 'block' => [BlockHandlerInterface::class, BlockHandler::class];

        yield 'collection' => [CollectionHandlerInterface::class, CollectionHandler::class];

        yield 'layout resolver' => [LayoutResolverHandlerInterface::class, LayoutResolverHandler::class];
    }

    public function testPublishLayoutGoesToTheSelectedHandler(): void
    {
        $draft = new Layout();
        $publishedLayout = new Layout();

        $exponentialHandler = $this->createMock(PublishingLayoutHandlerInterface::class);
        $exponentialHandler->expects(self::once())
            ->method('publishLayout')
            ->with(self::identicalTo($draft))
            ->willReturn($publishedLayout);

        $platformHandler = self::createStub(LayoutHandlerInterface::class);

        self::assertSame($publishedLayout, (new LayoutHandler($platformHandler, $exponentialHandler, $this->createSelector(false)))->publishLayout($draft));

        // The platform tables have archived layouts, so the layout is published by the service
        self::assertNull((new LayoutHandler($platformHandler, $exponentialHandler, $this->createSelector(true)))->publishLayout($draft));
    }

    /**
     * Every page fails in the debug mode if the collector asks for the handler of one storage.
     */
    public function testDebugCollectorAcceptsTheHandlerOfEveryStorage(): void
    {
        $type = new ReflectionMethod(LayoutsDataCollector::class, '__construct')->getParameters()[0]->getType();

        self::assertInstanceOf(ReflectionNamedType::class, $type);
        self::assertSame(LayoutHandlerInterface::class, $type->getName());
    }

    public function testDatabaseIsNotUsedBeforeTheFirstCall(): void
    {
        $connection = $this->createMock(Connection::class);
        $connection->expects(self::never())->method(self::anything());

        $selector = new StorageSelector(new Gateway($connection, new LayoutTypeFilter([])));

        new LayoutHandler(
            self::createStub(LayoutHandlerInterface::class),
            self::createStub(LayoutHandlerInterface::class),
            $selector,
        );
    }

    public function testPlatformSiteCostsOneQuery(): void
    {
        $connection = $this->createMock(Connection::class);
        $connection->method('getDatabasePlatform')->willReturn(new SQLitePlatform());
        $connection->expects(self::once())->method('executeQuery')->willReturnCallback($this->createAnswer(true));

        $selector = new StorageSelector(new Gateway($connection, new LayoutTypeFilter([])));

        self::assertFalse($selector->useExponential());
        self::assertFalse($selector->useExponential());
    }

    private function createSelector(bool $platformHasLayouts): StorageSelector
    {
        return new StorageSelector(new Gateway($this->createConnection($platformHasLayouts), new LayoutTypeFilter([])));
    }

    private function createConnection(bool $platformHasLayouts): Connection
    {
        $connection = self::createStub(Connection::class);
        $connection->method('getDatabasePlatform')->willReturn(new SQLitePlatform());
        $connection->method('executeQuery')->willReturnCallback($this->createAnswer($platformHasLayouts));

        return $connection;
    }

    /**
     * @return callable(string): \Doctrine\DBAL\Result
     */
    private function createAnswer(bool $platformHasLayouts): callable
    {
        return static function (string $query) use ($platformHasLayouts): Result {
            $rows = str_contains($query, 'nglayouts_layout') ?
                ($platformHasLayouts ? [['id' => 1]] : []) :
                [['layout_type' => 'layout_2']];

            $result = self::createStub(Result::class);
            $result->method('fetchAllAssociative')->willReturn($rows);
            $result->method('rowCount')->willReturn(count($rows));

            return $result;
        };
    }
}
