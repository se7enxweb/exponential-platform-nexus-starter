<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Storage;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception\InvalidArgumentException;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\LayoutTypeFilter;
use Netgen\Layouts\Persistence\Handler\LayoutHandlerInterface;
use Netgen\Layouts\Persistence\Storage\LayoutHandler;
use Netgen\Layouts\Persistence\Storage\StorageSelector;
use Netgen\Layouts\Persistence\Values\Layout\LayoutCreateStruct;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

/**
 * The database does not answer which tables hold the layouts.
 */
#[CoversClass(LayoutHandler::class)]
#[CoversClass(StorageSelector::class)]
final class NoAnswerTest extends TestCase
{
    public function testPlatformIsUsedAndTheDatabaseIsAskedOnce(): void
    {
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects(self::once())->method('error');

        $selector = $this->createSelector($logger);

        self::assertFalse($selector->useExponential());
        self::assertFalse($selector->useExponential());
        self::assertTrue($selector->isUncertain());

        // The next request asks again
        $selector->reset();
        self::assertFalse($selector->isUncertain());
    }

    public function testNoLayoutIsCreatedInTheWrongTables(): void
    {
        $platformHandler = $this->createMock(LayoutHandlerInterface::class);
        $platformHandler->expects(self::never())->method('createLayout');

        $layoutHandler = new LayoutHandler(
            $platformHandler,
            self::createStub(LayoutHandlerInterface::class),
            $this->createSelector(),
        );

        $this->expectException(ReadOnlyStorageException::class);
        $this->expectExceptionMessage('please try again');

        $layoutHandler->createLayout(new LayoutCreateStruct());
    }

    private function createSelector(?LoggerInterface $logger = null): StorageSelector
    {
        $connection = $this->createMock(Connection::class);
        $connection->method('getDatabasePlatform')->willReturn(new SQLitePlatform());
        $connection->expects(self::once())->method('executeQuery')->willThrowException(new InvalidArgumentException('No connection'));

        return new StorageSelector(new Gateway($connection, new LayoutTypeFilter([])), StorageSelector::STORAGE_AUTO, $logger);
    }
}
