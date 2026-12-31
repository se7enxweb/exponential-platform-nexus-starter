<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential;

use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\Handler\BlockHandler;
use Netgen\Layouts\Persistence\Exponential\Handler\LayoutHandler;
use Netgen\Layouts\Persistence\Exponential\LayoutWriter;
use Netgen\Layouts\Persistence\Handler\LayoutPublishHandlerInterface;
use Netgen\Layouts\Persistence\Values\Block\Block;
use Netgen\Layouts\Persistence\Values\Block\BlockUpdateStruct;
use Netgen\Layouts\Persistence\Values\Status;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;

use function array_filter;
use function array_values;

#[CoversClass(Gateway::class)]
#[CoversClass(BlockHandler::class)]
#[CoversClass(LayoutHandler::class)]
#[CoversClass(LayoutWriter::class)]
final class LayoutWriterTest extends TestCase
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

    public function testChangesAreMadeInATransactionOfTheirOwn(): void
    {
        $this->createLayoutHandler()->createLayoutStatus($this->createLayoutHandler()->loadLayout(1, Status::Published), Status::Draft);

        self::assertFalse($this->databaseConnection->isTransactionActive());
        self::assertTrue($this->createLayoutHandler()->layoutExists(1, Status::Draft));
    }

    public function testBlockWithoutItsContainerIsRefused(): void
    {
        $this->databaseConnection->update('explayouts_block', ['parent_id' => 9999], ['id' => 101]);
        $before = $this->loadAllRows();

        try {
            $this->createLayoutHandler()->createLayoutStatus($this->createLayoutHandler()->loadLayout(1, Status::Published), Status::Draft);
            self::fail('The block was lost.');
        } catch (ReadOnlyStorageException $e) {
            self::assertStringContainsString('block 101', $e->getMessage());
        }

        self::assertSame($before, $this->loadAllRows());
    }

    /**
     * Older versions of the extension do not have the UUID of the block or the translations.
     */
    public function testTablesOfOlderVersions(): void
    {
        $this->databaseConnection->executeStatement('ALTER TABLE explayouts_block DROP COLUMN uuid');
        $this->databaseConnection->executeStatement('DROP TABLE explayouts_block_parameter_translation');

        $layoutHandler = $this->createLayoutHandler();
        $draft = $layoutHandler->createLayoutStatus($layoutHandler->loadLayout(1, Status::Published), Status::Draft);
        self::assertCount(1, $this->loadBlocks($draft->id, Status::Draft));

        self::assertInstanceOf(LayoutPublishHandlerInterface::class, $layoutHandler);
        $published = $layoutHandler->publishLayout($draft);
        self::assertNotNull($published);
        self::assertSame(1, $published->id);
        self::assertCount(1, $this->loadBlocks(1, Status::Published));
        self::assertFalse($layoutHandler->layoutExists(1, Status::Draft));
    }

    /**
     * Newer versions of the extension can have columns which are not known here. Their values stay with the rows.
     */
    public function testColumnsOfNewerVersionsAreKept(): void
    {
        $tables = ['explayouts_layout' => 'description', 'explayouts_block' => 'config', 'explayouts_collection_item' => 'view_type'];
        foreach ($tables as $table => $column) {
            $this->databaseConnection->executeStatement('ALTER TABLE ' . $table . ' ADD COLUMN ' . $column . ' TEXT');
            $this->databaseConnection->executeStatement('UPDATE ' . $table . ' SET ' . $column . " = 'kept'");
        }

        $layoutHandler = $this->createLayoutHandler();
        $draft = $layoutHandler->createLayoutStatus($layoutHandler->loadLayout(1, Status::Published), Status::Draft);
        self::assertInstanceOf(LayoutPublishHandlerInterface::class, $layoutHandler);
        self::assertNotNull($layoutHandler->publishLayout($draft));

        foreach ($tables as $table => $column) {
            self::assertSame(
                ['kept'],
                $this->databaseConnection->fetchFirstColumn('SELECT DISTINCT ' . $column . ' FROM ' . $table),
                $table,
            );
        }
    }

    /**
     * The first command after an update still runs with the container which was compiled before it.
     */
    public function testHandlersWorkInAContainerOfTheVersionWhichCouldNotWrite(): void
    {
        $layoutHandler = new LayoutHandler($this->gateway, $this->layoutLoader, $this->identifierMap);
        $blockHandler = new BlockHandler(
            $this->gateway,
            $this->layoutLoader,
            $this->identifierMap,
            $this->definitions,
            $this->parameterNormalizer,
            $this->referenceResolver,
            $this->localeMapper,
        );

        $layout = $layoutHandler->loadLayout(1, Status::Published);
        self::assertNotEmpty($blockHandler->loadLayoutBlocks($layout));

        $before = $this->loadAllRows();

        try {
            $layoutHandler->createLayoutStatus($layout, Status::Draft);
            self::fail('The draft was created.');
        } catch (ReadOnlyStorageException $e) {
            self::assertStringContainsString('cache is not cleared', $e->getMessage());
        }

        self::assertSame($before, $this->loadAllRows());
    }

    public function testBlocksOfOtherLayoutsAreNotChanged(): void
    {
        $layoutHandler = $this->createLayoutHandler();

        // This layout is shown with a different layout type, and one of its linked zones together with its own zones
        $draft = $layoutHandler->createLayoutStatus($layoutHandler->loadLayout(4, Status::Published), Status::Draft);
        $before = $this->loadAllRows();

        $sharedBlocks = array_values(
            array_filter(
                $this->loadBlocks($draft->id, Status::Draft),
                static fn (Block $block): bool => $block->id === 101,
            ),
        );

        self::assertCount(1, $sharedBlocks);

        $blocks = [
            $sharedBlocks[0],
            $this->createBlockHandler()->loadBlock(401, Status::Published),
            // The root block of the zone does not have a row
            $this->createBlockHandler()->loadLayoutBlocks($draft)[0],
        ];

        foreach ($blocks as $block) {
            try {
                $this->createBlockHandler()->updateBlock($block, BlockUpdateStruct::fromArray(['name' => 'Changed']));
                self::fail('The block was changed.');
            } catch (ReadOnlyStorageException $e) {
                self::assertStringContainsString('only blocks which belong to the draft', $e->getMessage());
            }
        }

        self::assertSame($before, $this->loadAllRows());
    }

    public function testDraftIsCreatedOnlyOnceAndOnlyFromPublishedLayout(): void
    {
        $layoutHandler = $this->createLayoutHandler();
        $published = $layoutHandler->loadLayout(2, Status::Published);
        $draft = $layoutHandler->loadLayout(2, Status::Draft);
        $before = $this->loadAllRows();

        self::assertInstanceOf(LayoutPublishHandlerInterface::class, $layoutHandler);

        $changes = [
            'already has a draft' => static fn () => $layoutHandler->createLayoutStatus($published, Status::Draft),
            'only a draft of a published' => static fn () => $layoutHandler->createLayoutStatus($published, Status::Archived),
            'only a draft of a published layout' => static fn () => $layoutHandler->createLayoutStatus($draft, Status::Published),
            'only drafts can be published' => static fn () => $layoutHandler->publishLayout($published),
            'used by mappings' => static fn () => $layoutHandler->deleteLayout(2),
        ];

        foreach ($changes as $message => $change) {
            try {
                $change();
                self::fail('The change was not refused.');
            } catch (ReadOnlyStorageException $e) {
                self::assertStringContainsString($message, $e->getMessage());
            }
        }

        self::assertSame($before, $this->loadAllRows());

        // There is nothing to discard
        $layoutHandler->deleteLayout(1, Status::Draft);
        self::assertSame($before, $this->loadAllRows());
    }

    /**
     * @return \Netgen\Layouts\Persistence\Values\Block\Block[]
     */
    private function loadBlocks(int $layoutId, Status $status): array
    {
        return array_values(
            array_filter(
                $this->createBlockHandler()->loadLayoutBlocks($this->createLayoutHandler()->loadLayout($layoutId, $status)),
                static fn (Block $block): bool => $block->id > 0,
            ),
        );
    }
}
