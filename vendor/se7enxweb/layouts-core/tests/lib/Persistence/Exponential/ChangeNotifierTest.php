<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential;

use Netgen\Layouts\Persistence\Exponential\ChangeNotifier;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\LayoutWriter;
use Netgen\Layouts\Persistence\Handler\LayoutPublishHandlerInterface;
use Netgen\Layouts\Persistence\Values\Status;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;

#[CoversClass(ChangeNotifier::class)]
#[CoversClass(Gateway::class)]
#[CoversClass(LayoutWriter::class)]
final class ChangeNotifierTest extends TestCase
{
    use TestCaseTrait;

    protected function setUp(): void
    {
        $this->createExponentialDatabase();
    }

    protected function tearDown(): void
    {
        $this->closeExponentialDatabase();
    }

    public function testPublishIsNotedForExponential(): void
    {
        $this->databaseConnection->insert('ezsite_data', ['name' => 'explayouts_server_sync', 'value' => '1']);

        $this->publish();

        self::assertSame(
            [['explayouts_change', ''], ['explayouts_once', '{"identifier":"aaaaaaaa1111511180001111111111aa"}']],
            $this->loadActions(),
        );
        self::assertTrue($this->changeNotifier->takeChange());
        self::assertFalse($this->changeNotifier->takeChange());
    }

    public function testNothingIsNotedWhenNobodyReadsIt(): void
    {
        $this->publish();

        self::assertSame([], $this->loadActions());
        self::assertFalse($this->changeNotifier->takeChange());
    }

    public function testTablesAreMissing(): void
    {
        $this->databaseConnection->executeStatement('DROP TABLE ezsite_data');
        $this->databaseConnection->executeStatement('DROP TABLE ezpending_actions');

        $this->databaseConnection->transactional(
            function (): void {
                $this->publish();
                self::assertFalse($this->changeNotifier->isRead());
                self::assertTrue($this->changeNotifier->isUpToDate());
            },
        );

        self::assertFalse($this->changeNotifier->takeChange());
    }

    public function testNothingIsNotedWhenPublishIsRolledBack(): void
    {
        $this->databaseConnection->insert('ezsite_data', ['name' => 'explayouts_server_sync', 'value' => '1']);

        $this->databaseConnection->beginTransaction();
        $this->publish();
        self::assertCount(2, $this->loadActions());
        $this->databaseConnection->rollBack();

        self::assertSame([], $this->loadActions());
    }

    private function publish(): void
    {
        $layoutHandler = $this->createLayoutHandler();
        $draft = $layoutHandler->createLayoutStatus($layoutHandler->loadLayout(1, Status::Published), Status::Draft);

        self::assertInstanceOf(LayoutPublishHandlerInterface::class, $layoutHandler);
        self::assertNotNull($layoutHandler->publishLayout($draft));
    }

    /**
     * @return array<int, array<int, mixed>>
     */
    private function loadActions(): array
    {
        return $this->databaseConnection->executeQuery('SELECT action, param FROM ezpending_actions ORDER BY id ASC')->fetchAllNumeric();
    }
}
