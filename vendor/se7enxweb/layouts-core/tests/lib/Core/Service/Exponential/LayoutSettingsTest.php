<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Core\Service\Exponential;

use Netgen\Layouts\API\Values\Layout\Layout;
use Netgen\Layouts\Exception\NotFoundException;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Persistence\Doctrine\TransactionHandler;
use Netgen\Layouts\Persistence\Exponential\BlockSettings;
use Netgen\Layouts\Persistence\Exponential\LayoutHistory;
use Netgen\Layouts\Persistence\Exponential\LayoutVersions;
use Netgen\Layouts\Persistence\Storage\StorageCapabilities;
use Netgen\Layouts\Persistence\Storage\StorageSelector;
use Netgen\Layouts\Persistence\TransactionHandlerInterface;
use Netgen\Layouts\Persistence\Values\Block\Block as PersistenceBlock;
use Netgen\Layouts\Persistence\Values\Block\BlockCreateStruct;
use Netgen\Layouts\Persistence\Values\Block\BlockTranslationUpdateStruct;
use Netgen\Layouts\Persistence\Values\Block\BlockUpdateStruct as PersistenceBlockUpdateStruct;
use Netgen\Layouts\Persistence\Values\Collection\ItemCreateStruct;
use Netgen\Layouts\Persistence\Values\Collection\ItemUpdateStruct;
use Netgen\Layouts\Persistence\Values\Status;
use Netgen\Layouts\Tests\Core\CoreTestCase;
use Netgen\Layouts\Tests\Persistence\Exponential\TestCaseTrait;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Component\Uid\Uuid;
use Throwable;

use function array_column;
use function array_filter;
use function array_keys;
use function array_map;
use function array_unique;
use function array_values;
use function count;
use function in_array;
use function json_decode;

use const JSON_THROW_ON_ERROR;

/**
 * Old versions of layouts and the settings of blocks and items, in the tables which Exponential uses for them.
 */
#[CoversClass(BlockSettings::class)]
#[CoversClass(LayoutHistory::class)]
#[CoversClass(LayoutVersions::class)]
final class LayoutSettingsTest extends CoreTestCase
{
    use RegistriesTrait;
    use TestCaseTrait {
        createLayoutHandler as protected;
        createBlockHandler as protected;
        createCollectionHandler as protected;
        createLayoutResolverHandler as protected;
    }

    private const string LAYOUT_UUID = 'bbbbbbbb-2222-5222-8000-2222222222bb';

    private const string IDENTIFIER = 'bbbbbbbb2222522280002222222222bb';

    private const string TITLE_UUID = 'd0000000-0000-4000-8000-000000000201';

    private const array HIDDEN = ['visibility' => ['visibility_status' => 'hidden', 'visible_from' => null, 'visible_to' => null]];

    protected function setUp(): void
    {
        $this->createExponentialDatabase();

        parent::setUp();
    }

    protected function tearDown(): void
    {
        $this->closeExponentialDatabase();
    }

    public function testPublishKeepsTheReplacedVersion(): void
    {
        $this->addExponentialSettings();

        // Blocks get their UUID when the first draft is made
        $this->layoutService->createDraft($this->loadPublishedLayout(), true);
        $publishedRows = $this->loadLayoutContent(2);

        $this->publish('Second');

        $versionRows = $this->loadVersionRows();
        self::assertCount(1, $versionRows);
        self::assertSame(self::IDENTIFIER, $versionRows[0]['layout_identifier']);
        self::assertSame(1_700_000_000, (int) $versionRows[0]['layout_created']);
        self::assertSame(1, (int) $versionRows[0]['version']);
        self::assertSame(2, (int) $versionRows[0]['layout_id']);
        self::assertSame('Landing page', $versionRows[0]['name']);
        self::assertSame(1_700_000_002, (int) $versionRows[0]['published']);

        $document = json_decode((string) $versionRows[0]['data'], true, 512, JSON_THROW_ON_ERROR);
        self::assertSame(
            ['format', 'layout', 'zones', 'blocks', 'block_parameters', 'block_translations', 'collections', 'items', 'queries'],
            array_keys($document),
        );
        self::assertSame(1, $document['format']);
        unset($document['format']);
        self::assertSame($publishedRows, $document);
    }

    public function testNothingIsKeptWithoutTheTable(): void
    {
        $this->publish('Second');

        self::assertFalse($this->createHistory()->isAvailable());
        self::assertSame([], $this->createHistory()->getVersions(Uuid::fromString(self::LAYOUT_UUID)));
        self::assertFalse($this->createCapabilities()->supports('nglayouts:layout:versions'));

        $this->expectException(NotFoundException::class);
        $this->layoutService->loadLayoutArchive(Uuid::fromString(self::LAYOUT_UUID));
    }

    public function testFailedPublishKeepsNothing(): void
    {
        $this->addExponentialSettings();
        $draft = $this->layoutService->createDraft($this->loadPublishedLayout(), true);
        $this->databaseConnection->executeStatement(
            "INSERT INTO explayouts_rule (id, layout_id, priority, enabled, activate_with_layout) VALUES (900, 0, 0, 0, '" . self::IDENTIFIER . "')",
        );

        $exception = null;

        try {
            $this->layoutService->publishLayout($draft);
        } catch (Throwable $t) {
            $exception = $t;
        }

        self::assertInstanceOf(ReadOnlyStorageException::class, $exception);
        self::assertSame([], $this->loadVersionRows());
    }

    public function testOldVersionsAreListedLoadedAndRestored(): void
    {
        $this->addExponentialSettings();
        $this->publish('Second', 'Second title');
        $this->publish('Third', 'Third title');

        $layoutId = Uuid::fromString(self::LAYOUT_UUID);
        $history = $this->createHistory();
        self::assertTrue($history->isAvailable());
        self::assertTrue($this->createCapabilities()->supports('nglayouts:layout:versions'));
        self::assertSame([[2, 'Second'], [1, 'Landing page']], array_map(static fn (array $row): array => [$row['version'], $row['name']], $history->getVersions($layoutId)));

        // The newest one is the archived layout of the platform
        $archivedLayout = $this->layoutService->loadLayoutArchive($layoutId);
        self::assertTrue($archivedLayout->isArchived);
        self::assertSame('Second', $archivedLayout->name);
        self::assertSame('Second title', $this->loadTitle($archivedLayout));

        $history->useVersion($layoutId, 1);
        $archivedLayout = $this->layoutService->loadLayoutArchive($layoutId);
        self::assertSame('Landing page', $archivedLayout->name);
        self::assertSame('Latest news', $this->loadTitle($archivedLayout));
        self::assertSame($this->describeLayout($this->loadPublishedLayout(), false), $this->describeLayout($archivedLayout, false));

        $versionRows = $this->loadVersionRows();
        $publishedRows = $this->loadLayoutContent(2);
        $draft = $this->layoutService->restoreFromArchive($archivedLayout);

        self::assertTrue($draft->isDraft);
        self::assertSame('Third', $draft->name);
        self::assertSame('Latest news', $this->loadTitle($draft));
        self::assertSame($versionRows, $this->loadVersionRows());
        self::assertSame($publishedRows, $this->loadLayoutContent(2));
        self::assertSame(['1'], array_values(array_unique(array_column($this->loadLayoutContent($this->getDraftId())['blocks'], 'status'))));

        $this->layoutService->publishLayout($draft);
        self::assertSame('Latest news', $this->loadTitle($this->loadPublishedLayout()));
        self::assertSame([3, 2, 1], array_column($history->getVersions($layoutId), 'version'));
    }

    public function testLinksToMissingLayoutsAreNotRestored(): void
    {
        $this->addExponentialSettings();
        $this->publish('Second');

        $this->layoutService->restoreFromArchive($this->layoutService->loadLayoutArchive(Uuid::fromString(self::LAYOUT_UUID)));
        $zones = array_column($this->loadLayoutContent($this->getDraftId())['zones'], 'linked_layout_id', 'identifier');

        self::assertSame('1', $zones['header']);
        self::assertSame('1', $zones['footer']);
        self::assertNull($zones['pre_footer']);
    }

    public function testVersionOfADeletedLayoutIsNotUsed(): void
    {
        $this->addExponentialSettings();
        $this->publish('Second');
        $this->databaseConnection->executeStatement('UPDATE explayouts_layout SET created = 1 WHERE id = 2');
        $this->gateway->reset();

        self::assertSame([], $this->createHistory()->getVersions(Uuid::fromString(self::LAYOUT_UUID)));

        $this->expectException(NotFoundException::class);
        $this->createHistory()->useVersion(Uuid::fromString(self::LAYOUT_UUID), 1);
    }

    #[DataProvider('unreadableDocumentDataProvider')]
    public function testUnreadableVersionIsNotUsed(string $data): void
    {
        $this->addExponentialSettings();
        $this->publish('Second');
        $this->databaseConnection->executeStatement('UPDATE explayouts_layout_version SET data = ?', [$data]);
        $this->gateway->reset();

        $this->expectException(NotFoundException::class);
        $this->layoutService->loadLayoutArchive(Uuid::fromString(self::LAYOUT_UUID));
    }

    /**
     * @return iterable<mixed>
     */
    public static function unreadableDocumentDataProvider(): iterable
    {
        yield 'no JSON' => ['x'];

        yield 'other format' => ['{"format":2,"layout":{"id":"2"}}'];

        yield 'no layout' => ['{"format":1,"layout":[]}'];

        yield 'column which is not a name' => ['{"format":1,"layout":{"id":"2","a) b":"1"}}'];

        yield 'row without its parent' => ['{"format":1,"layout":{"id":"2"},"zones":[{"id":"1"}]}'];
    }

    /**
     * @param int[] $versions
     */
    #[DataProvider('limitDataProvider')]
    public function testOldestVersionsAreRemoved(?string $settings, array $versions): void
    {
        $this->addExponentialSettings();
        if ($settings !== null) {
            $this->databaseConnection->insert('ezsite_data', ['name' => 'explayouts_shared_settings', 'value' => $settings]);
        }

        for ($i = 0; $i < 3; ++$i) {
            $this->publish('Name ' . $i);
            $this->layoutVersions->removeOldest();
        }

        self::assertSame($versions, array_column($this->createHistory()->getVersions(Uuid::fromString(self::LAYOUT_UUID)), 'version'));

        // The versions which are there go as well when none are to be kept
        $this->databaseConnection->executeStatement("DELETE FROM ezsite_data WHERE name = 'explayouts_shared_settings'");
        $this->databaseConnection->insert('ezsite_data', ['name' => 'explayouts_shared_settings', 'value' => '{"keep_versions":0}']);
        $this->gateway->reset();
        $this->publish('Last');
        $this->layoutVersions->removeOldest();
        self::assertSame([], $this->loadVersionRows());
    }

    /**
     * @return iterable<mixed>
     */
    public static function limitDataProvider(): iterable
    {
        yield 'not told' => [null, [3, 2, 1]];

        yield 'two' => ['{"keep_versions":2}', [3, 2]];

        yield 'none' => ['{"keep_versions":0}', []];
    }

    public function testDescription(): void
    {
        self::assertFalse($this->createCapabilities()->supports('nglayouts:layout:edit_description'));
        $this->addExponentialSettings();
        self::assertTrue($this->createCapabilities()->supports('nglayouts:layout:edit_description'));

        $draft = $this->layoutService->createDraft($this->loadPublishedLayout(), true);
        self::assertSame('', $draft->description);

        $struct = $this->layoutService->newLayoutUpdateStruct($draft);
        $struct->description = 'For the start page';
        $this->layoutService->publishLayout($this->layoutService->updateLayout($draft, $struct));
        self::assertSame('For the start page', $this->loadPublishedLayout()->description);

        // A server with an older version of the extension makes a draft without the description
        $draft = $this->layoutService->createDraft($this->loadPublishedLayout());
        $this->databaseConnection->executeStatement('UPDATE explayouts_layout SET description = NULL WHERE id = ?', [$this->getDraftId()]);
        $this->gateway->reset();
        $this->layoutService->publishLayout($draft);
        self::assertSame('For the start page', $this->loadPublishedLayout()->description);
    }

    public function testNewAndCopiedLayoutsHaveDescriptionAndSettings(): void
    {
        $this->addExponentialSettings();

        $createStruct = $this->layoutService->newLayoutCreateStruct($this->layoutTypeRegistry->getLayoutType('layout_2'), 'My layout', 'en_GB');
        $createStruct->description = ' For a test ';
        self::assertSame('For a test', $this->layoutService->createLayout($createStruct)->description);

        $draft = $this->layoutService->createDraft($this->loadPublishedLayout(), true);
        $this->updateBlock($this->loadDraftBlock('Block 206'), ['config' => self::HIDDEN, 'isAlwaysAvailable' => false]);
        $updateStruct = $this->layoutService->newLayoutUpdateStruct($draft);
        $updateStruct->description = 'For the start page';
        $layout = $this->layoutService->publishLayout($this->layoutService->updateLayout($draft, $updateStruct));

        // Without a new description the copy has the one of the original
        $copyStruct = $this->layoutService->newLayoutCopyStruct();
        $copyStruct->name = 'First copy';
        self::assertSame('For the start page', $this->layoutService->copyLayout($layout, $copyStruct)->description);

        $copyStruct->name = 'Second copy';
        $copyStruct->description = 'Something else';
        self::assertSame('Something else', $this->layoutService->copyLayout($layout, $copyStruct)->description);

        $blockRows = $this->databaseConnection->fetchAllAssociative("SELECT * FROM explayouts_block WHERE name = 'Block 206' ORDER BY id DESC");
        self::assertCount(3, $blockRows);
        self::assertNotNull($blockRows[0]['config']);
        self::assertSame($blockRows[2]['config'], $blockRows[0]['config']);
        self::assertSame($blockRows[2]['always_available'], $blockRows[0]['always_available']);
    }

    public function testOldVersionIsNotCopied(): void
    {
        $this->addExponentialSettings();
        $this->layoutService->publishLayout($this->layoutService->createDraft($this->loadPublishedLayout(), true));

        $copyStruct = $this->layoutService->newLayoutCopyStruct();
        $copyStruct->name = 'Copy';

        $this->expectException(ReadOnlyStorageException::class);
        $this->expectExceptionMessage('an old version');
        $this->layoutService->copyLayout($this->layoutService->loadLayoutArchive($this->loadPublishedLayout()->id), $copyStruct);
    }

    public function testSettingsOfBlockAreStoredWithTheCopy(): void
    {
        $this->addExponentialSettings();
        $this->layoutService->createDraft($this->loadPublishedLayout(), true);

        $block = $this->loadDraftBlock('Block 206');
        self::assertSame([], $block->config);
        self::assertTrue($block->isAlwaysAvailable);

        $block = $this->updateBlock($block, ['config' => self::HIDDEN, 'isAlwaysAvailable' => false]);
        self::assertSame(self::HIDDEN, $block->config);
        self::assertFalse($block->isAlwaysAvailable);

        $row = $this->loadRow('explayouts_block', $block->id);
        self::assertSame(self::HIDDEN, json_decode((string) $row['config'], true));
        self::assertSame(0, (int) $row['always_available']);
        self::assertSame(1, (int) $row['translatable']);
        self::assertSame(['config' => self::HIDDEN, 'always_available' => 0, 'translatable' => 1, 'items' => []], $this->loadCopy($block->id));

        // An older server copies the parameters, but does not know the columns
        $this->databaseConnection->executeStatement('UPDATE explayouts_block SET config = NULL, always_available = 1 WHERE id = ?', [$block->id]);
        $this->gateway->reset();
        $block = $this->loadDraftBlock('Block 206');
        self::assertSame(self::HIDDEN, $block->config);
        self::assertFalse($block->isAlwaysAvailable);
        self::assertArrayNotHasKey(BlockSettings::PARAMETER, $block->parameters['en_GB']);

        // Unknown settings stay, and the copy is removed when there is nothing to copy
        $this->databaseConnection->executeStatement('UPDATE explayouts_block SET config = ? WHERE id = ?', ['{"other":{"a":1}}', $block->id]);
        $this->gateway->reset();
        $block = $this->updateBlock($this->loadDraftBlock('Block 206'), ['config' => self::HIDDEN]);
        self::assertSame(['other' => ['a' => 1]] + self::HIDDEN, $block->config);

        $this->databaseConnection->executeStatement('UPDATE explayouts_block SET config = ?, always_available = 0 WHERE id = ?', ['{}', $block->id]);
        $this->gateway->reset();
        $this->updateBlock($this->loadDraftBlock('Block 206'), ['isAlwaysAvailable' => true]);
        self::assertNull($this->loadCopy($block->id));
    }

    public function testNoCopyIsWrittenWithoutOlderServers(): void
    {
        $this->addExponentialSettings();
        $this->databaseConnection->insert('ezsite_data', ['name' => 'explayouts_shared_settings', 'value' => '{"keep_versions":10,"older_servers":false}']);
        $this->layoutService->createDraft($this->loadPublishedLayout(), true);

        $block = $this->updateBlock($this->loadDraftBlock('Block 206'), ['config' => self::HIDDEN]);
        self::assertSame(self::HIDDEN, $block->config);
        self::assertNull($this->loadCopy($block->id));
    }

    public function testSettingsAreRefusedWithoutTheColumns(): void
    {
        $this->layoutService->createDraft($this->loadPublishedLayout(), true);
        $block = $this->loadDraftBlock('Block 206');
        $rows = $this->loadAllRows();

        foreach ([['config' => self::HIDDEN], ['isAlwaysAvailable' => false]] as $change) {
            try {
                $this->updateBlock($block, $change);
                self::fail('The change was not refused.');
            } catch (ReadOnlyStorageException) {
                self::assertSame($rows, $this->loadAllRows());
            }
        }
    }

    public function testUntouchedSettingsSurviveChangeAndPublish(): void
    {
        $this->addExponentialSettings();
        $config = '{"http_cache":{"use_http_cache":true,"shared_max_age":300},"unknown":{"x":"ä/b"}}';
        $this->databaseConnection->executeStatement('UPDATE explayouts_block SET config = ?, translatable = 0 WHERE id = 201', [$config]);
        $this->databaseConnection->executeStatement("UPDATE explayouts_collection_item SET view_type = 'big', config = '{\"visibility\":{}}' WHERE id = 6");
        $this->databaseConnection->insert('explayouts_block_parameter', ['id' => 900, 'block_id' => 201, 'name' => BlockSettings::PARAMETER, 'value' => '{"config":{"old":{}}}']);
        $this->gateway->reset();

        $this->publish('Second', 'New title');

        $content = $this->loadLayoutContent(2);
        $blocks = array_column($content['blocks'], null, 'name');
        self::assertSame($config, $blocks['Block 201']['config']);
        self::assertSame('0', $blocks['Block 201']['translatable']);
        self::assertNull($blocks['Block 206']['config']);
        self::assertContains(['big', '{"visibility":{}}'], array_map(static fn (array $row): array => [$row['view_type'], $row['config']], $content['items']));
        self::assertContains('{"config":{"old":{}}}', array_column($content['block_parameters'], 'value'));
    }

    public function testBlockWhichIsNotTranslatable(): void
    {
        $this->addExponentialSettings();
        $layout = $this->createLayoutHandler()->loadLayout(2, Status::Published);
        self::assertSame(['de_DE', 'en_GB'], $this->findBlock($layout->id, Status::Published, 'Block 201')->availableLocales);

        $this->databaseConnection->executeStatement("UPDATE explayouts_block SET config = '{}', translatable = 0, always_available = 0 WHERE id = 201");
        $this->gateway->reset();
        $block = $this->findBlock($layout->id, Status::Published, 'Block 201');

        // The text of the main language is shown everywhere, and a translation which is still there is not used
        self::assertSame(['de_DE', 'en_GB'], $block->availableLocales);
        self::assertSame($block->parameters['en_GB'], $block->parameters['de_DE']);
        self::assertFalse($block->isTranslatable);
        self::assertTrue($block->isAlwaysAvailable);
        self::assertNull($this->blockSettings->recall(self::TITLE_UUID)['locales'] ?? null);

        $this->databaseConnection->executeStatement('UPDATE explayouts_block SET translatable = 1 WHERE id IN (201, 204)');
        $this->databaseConnection->executeStatement("UPDATE explayouts_block SET config = '{}', always_available = 0 WHERE id = 204");
        $this->gateway->reset();
        self::assertFalse($this->findBlock($layout->id, Status::Published, 'Block 201')->isAlwaysAvailable);
        self::assertSame(['en_GB', 'de_DE'], $this->blockSettings->recall(self::TITLE_UUID)['locales'] ?? null);
        self::assertSame(['en_GB'], $this->blockSettings->recall($this->findBlock($layout->id, Status::Published, 'Block 204')->uuid)['locales'] ?? null);
    }

    public function testSettingsOfItems(): void
    {
        $this->addExponentialSettings();
        $this->databaseConnection->insert(
            'explayouts_collection_item',
            ['id' => 90, 'collection_id' => 4, 'position' => 5, 'item_type' => 'manual', 'value_type' => 'ez_location', 'value_id' => 164],
        );
        if ($this->databaseServer === 'pgsql') {
            $this->executeStatements('setval', __DIR__ . '/../../../../_fixtures/exponential/schema');
        }

        $this->layoutService->createDraft($this->loadPublishedLayout(), true);

        $handler = $this->createCollectionHandler();
        $block = $this->loadDraftBlock('Block 210');
        $items = $handler->loadCollectionItems($handler->loadCollections($block)['default']);
        self::assertCount(2, $items);
        self::assertNull($items[1]->viewType);

        $item = $handler->updateItem($items[1], ItemUpdateStruct::fromArray(['viewType' => 'standard', 'config' => self::HIDDEN]));
        self::assertSame('standard', $item->viewType);
        self::assertSame(self::HIDDEN, $item->config);

        $copy = $this->loadCopy($block->id);
        self::assertSame(
            [
                ['value_id' => 164, 'value_type' => 'ez_location', 'view_type' => '', 'config' => []],
                ['value_id' => 164, 'value_type' => 'ez_location', 'view_type' => 'standard', 'config' => self::HIDDEN],
            ],
            $copy['items'] ?? null,
        );
        self::assertSame('{}', $this->loadRow('explayouts_block', $block->id)['config']);
        self::assertSame('{}', $this->loadRow('explayouts_collection_item', $items[0]->id)['config']);

        // The same content is there twice, only the order in the copy tells which one is hidden
        $this->databaseConnection->executeStatement("UPDATE explayouts_collection_item SET config = NULL, view_type = ''");
        $this->gateway->reset();
        $items = $handler->loadCollectionItems($handler->loadCollections($block)['default']);
        self::assertSame([[], self::HIDDEN], [$items[0]->config, $items[1]->config]);
        self::assertSame([null, 'standard'], [$items[0]->viewType, $items[1]->viewType]);

        // A view type which the block does not have here is kept, but not used
        $this->databaseConnection->executeStatement("UPDATE explayouts_collection_item SET config = '{}', view_type = 'unknown' WHERE id = ?", [$items[0]->id]);
        $this->gateway->reset();
        $item = $handler->loadItem($items[0]->id, Status::Draft);
        self::assertNull($item->viewType);
        $handler->updateItem($item, ItemUpdateStruct::fromArray(['viewType' => '', 'config' => self::HIDDEN]));
        self::assertSame('unknown', $this->loadRow('explayouts_collection_item', $items[0]->id)['view_type']);
    }

    public function testListChangesKeepTheSettings(): void
    {
        $this->addExponentialSettings();
        $this->layoutService->createDraft($this->loadPublishedLayout(), true);

        $handler = $this->createCollectionHandler();
        $collection = $handler->loadCollections($this->loadDraftBlock('Block 206'))['default'];
        $items = $handler->loadCollectionItems($collection);
        self::assertSame([162, 161], array_column($items, 'value'));
        $handler->updateItem($items[1], ItemUpdateStruct::fromArray(['config' => self::HIDDEN]));

        $newItem = $handler->addItem($collection, $this->createItemStruct(170));
        self::assertSame([[], null], [$newItem->config, $newItem->viewType]);
        self::assertSame([[170, false], [162, false], [999, false], [161, true]], $this->describeCopiedItems($collection->blockId));

        $hiddenItem = $handler->addItem($collection, $this->createItemStruct(171, self::HIDDEN, 1));
        self::assertSame(self::HIDDEN, $hiddenItem->config);
        self::assertSame([[170, false], [171, true], [162, false], [999, false], [161, true]], $this->describeCopiedItems($collection->blockId));

        // An older server stored the block again: only the copy tells which items are hidden
        $this->databaseConnection->executeStatement('UPDATE explayouts_collection_item SET config = NULL WHERE collection_id = ?', [$collection->id]);
        $this->databaseConnection->executeStatement('UPDATE explayouts_block SET config = NULL WHERE id = ?', [$collection->blockId]);
        $this->gateway->reset();

        $handler->moveItem($handler->loadItem($items[1]->id, Status::Draft), 0);
        self::assertSame([[161, true], [170, false], [171, true], [162, false], [999, false]], $this->describeCopiedItems($collection->blockId));
        self::assertSame(
            [161 => self::HIDDEN, 170 => [], 171 => self::HIDDEN, 162 => []],
            array_column($handler->loadCollectionItems($collection), 'config', 'value'),
        );
        self::assertNotNull($this->loadRow('explayouts_collection_item', $items[1]->id)['config']);
        self::assertSame('{}', $this->loadRow('explayouts_block', $collection->blockId)['config']);

        $handler->deleteItem($handler->loadItem($items[1]->id, Status::Draft));
        self::assertSame([[170, false], [171, true], [162, false], [999, false]], $this->describeCopiedItems($collection->blockId));

        // There is nothing to copy without settings
        $handler->deleteItem($handler->loadItem($hiddenItem->id, Status::Draft));
        self::assertNull($this->loadCopy($collection->blockId));
    }

    public function testNewCopiedAndRevertedBlocksHaveTheirSettings(): void
    {
        $this->addExponentialSettings();
        $this->layoutService->createDraft($this->loadPublishedLayout(), true);

        $handler = $this->createBlockHandler();
        $title = $this->loadDraftBlock('Block 201');
        $layout = $this->createLayoutHandler()->loadLayout($title->layoutId, Status::Draft);
        $rootBlock = $handler->loadBlock((int) $title->parentId, Status::Draft);

        $block = $handler->createBlock(
            BlockCreateStruct::fromArray(
                [
                    'status' => Status::Draft,
                    'position' => 0,
                    'definitionIdentifier' => 'title',
                    'viewType' => 'title',
                    'itemViewType' => 'standard',
                    'name' => 'New',
                    'isAlwaysAvailable' => false,
                    'isTranslatable' => true,
                    'parameters' => [],
                    'config' => self::HIDDEN,
                ],
            ),
            $layout,
            $rootBlock,
            'root',
        );
        self::assertSame(self::HIDDEN, $block->config);
        self::assertFalse($block->isAlwaysAvailable);
        self::assertSame(0, (int) $this->loadRow('explayouts_block', $block->id)['always_available']);
        self::assertSame(self::HIDDEN, $this->loadCopy($block->id)['config'] ?? null);

        $copy = $handler->copyBlock($block, $rootBlock, 'root');
        self::assertNotSame($block->id, $copy->id);
        self::assertSame([self::HIDDEN, false], [$copy->config, $copy->isAlwaysAvailable]);
        self::assertSame($this->loadCopy($block->id), $this->loadCopy($copy->id));

        $title = $this->updateBlock($title, ['config' => self::HIDDEN, 'isAlwaysAvailable' => false]);
        self::assertSame(self::HIDDEN, $title->config);
        $title = $handler->restoreBlock($title, Status::Published);
        self::assertSame([[], true], [$title->config, $title->isAlwaysAvailable]);
        self::assertNull($this->loadCopy($title->id));
    }

    public function testSettingsOfNewBlocksAreRefusedWithoutTheColumns(): void
    {
        $this->layoutService->createDraft($this->loadPublishedLayout(), true);
        $handler = $this->createCollectionHandler();
        $collection = $handler->loadCollections($this->loadDraftBlock('Block 206'))['default'];

        $this->expectException(ReadOnlyStorageException::class);
        $handler->addItem($collection, $this->createItemStruct(170, self::HIDDEN));
    }

    public function testBlockWhichIsNotTranslatableIsNotTranslated(): void
    {
        $this->addExponentialSettings();
        $this->layoutService->createDraft($this->loadPublishedLayout(), true);
        $block = $this->updateBlock($this->loadDraftBlock('Block 201'), ['isTranslatable' => false]);
        self::assertFalse($block->isTranslatable);

        $this->expectException(ReadOnlyStorageException::class);
        $this->createBlockHandler()->updateBlockTranslation($block, 'de_DE', BlockTranslationUpdateStruct::fromArray(['parameters' => ['title' => 'Neu']]));
    }

    protected function createTransactionHandler(): TransactionHandlerInterface
    {
        return new TransactionHandler($this->databaseConnection);
    }

    private function createHistory(): LayoutHistory
    {
        return new LayoutHistory(new StorageSelector($this->gateway, StorageSelector::STORAGE_EXPONENTIAL), $this->layoutLoader, $this->gateway);
    }

    private function createCapabilities(): StorageCapabilities
    {
        return new StorageCapabilities(new StorageSelector($this->gateway, StorageSelector::STORAGE_EXPONENTIAL), $this->gateway);
    }

    private function loadPublishedLayout(): Layout
    {
        return $this->layoutService->loadLayout(Uuid::fromString(self::LAYOUT_UUID));
    }

    private function publish(string $name, ?string $title = null): void
    {
        $draft = $this->layoutService->createDraft($this->loadPublishedLayout(), true);
        $struct = $this->layoutService->newLayoutUpdateStruct($draft);
        $struct->name = $name;
        $draft = $this->layoutService->updateLayout($draft, $struct);

        if ($title !== null) {
            $block = $this->blockService->loadBlockDraft(Uuid::fromString(self::TITLE_UUID));
            $blockStruct = $this->blockService->newBlockUpdateStruct('en_GB', $block);
            $blockStruct->setParameterValue('title', $title);
            $this->blockService->updateBlock($block, $blockStruct);
        }

        $this->layoutService->publishLayout($draft);
    }

    private function loadTitle(Layout $layout): string
    {
        foreach ($this->blockService->loadZoneBlocks($layout->getZone('main')) as $block) {
            if ($block->id->toString() === self::TITLE_UUID) {
                return (string) $block->getParameter('title')->value;
            }
        }

        self::fail('The block does not exist.');
    }

    /**
     * Returns the names of all blocks with the number of their items.
     *
     * @return array<string, mixed>
     */
    private function describeLayout(Layout $layout, bool $withNames = true): array
    {
        $describe = static function ($blocks) use (&$describe, $withNames): array {
            $description = [];
            foreach ($blocks as $block) {
                $children = [];
                foreach ($block->placeholders as $placeholder) {
                    $children[] = $describe($placeholder->blocks);
                }

                $items = [];
                foreach ($block->collections as $collection) {
                    $items[] = [count($collection->items), $collection->hasQuery];
                }

                $description[] = [$withNames ? $block->name : '', $block->definition->identifier, $block->viewType, $items, $children];
            }

            return $description;
        };

        $zones = [];
        foreach ($layout->zones as $zone) {
            $zones[$zone->identifier] = $describe($this->blockService->loadZoneBlocks($zone));
        }

        return $zones;
    }

    private function findBlock(int $layoutId, Status $status, string $name): PersistenceBlock
    {
        foreach ($this->createBlockHandler()->loadLayoutBlocks($this->createLayoutHandler()->loadLayout($layoutId, $status)) as $block) {
            if ($block->name === $name) {
                return $block;
            }
        }

        self::fail('The block does not exist.');
    }

    private function loadDraftBlock(string $name): PersistenceBlock
    {
        return $this->findBlock($this->getDraftId(), Status::Draft, $name);
    }

    /**
     * @param array<string, mixed> $values
     */
    private function updateBlock(PersistenceBlock $block, array $values): PersistenceBlock
    {
        return $this->createBlockHandler()->updateBlock($block, PersistenceBlockUpdateStruct::fromArray($values));
    }

    private function getDraftId(): int
    {
        return (int) $this->databaseConnection->fetchOne('SELECT id FROM explayouts_layout WHERE identifier = ? AND status = 1', [self::IDENTIFIER]);
    }

    /**
     * @param array<string, array<string, mixed>> $config
     */
    private function createItemStruct(int $locationId, array $config = [], int $position = 0): ItemCreateStruct
    {
        return ItemCreateStruct::fromArray(['position' => $position, 'value' => $locationId, 'valueType' => 'ibexa_location', 'viewType' => null, 'config' => $config]);
    }

    /**
     * Returns the values of the items in the copy, and if they have a configuration.
     *
     * @return array<int, array{int, bool}>
     */
    private function describeCopiedItems(int $blockId): array
    {
        return array_map(
            static fn (array $item): array => [$item['value_id'], count($item['config']) > 0],
            $this->loadCopy($blockId)['items'] ?? [],
        );
    }

    /**
     * @return array<string, mixed>|null
     */
    private function loadCopy(int $blockId): ?array
    {
        $value = $this->databaseConnection->fetchOne('SELECT value FROM explayouts_block_parameter WHERE block_id = ? AND name = ?', [$blockId, BlockSettings::PARAMETER]);

        return $value !== false ? json_decode((string) $value, true, 512, JSON_THROW_ON_ERROR) : null;
    }

    /**
     * @return array<string, mixed>
     */
    private function loadRow(string $table, int $id): array
    {
        $row = $this->databaseConnection->executeQuery('SELECT * FROM ' . $table . ' WHERE id = ?', [$id])->fetchAssociative();
        self::assertIsArray($row);

        return $row;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function loadVersionRows(): array
    {
        return $this->databaseConnection->executeQuery('SELECT * FROM explayouts_layout_version ORDER BY id ASC')->fetchAllAssociative();
    }

    /**
     * Returns the rows of the layout as Exponential writes them into a version, read in a way of its own.
     *
     * @return array<string, mixed>
     */
    private function loadLayoutContent(int $layoutId): array
    {
        $rows = $this->loadAllRows();
        $layoutRow = $rows['explayouts_layout'][$layoutId];
        $select = static fn (string $table, string $column, array $parentRows): array => array_values(
            array_filter($rows[$table], static fn (array $row): bool => in_array($row[$column], array_column($parentRows, 'id'), true)),
        );

        $zones = $select('explayouts_zone', 'layout_id', [$layoutRow]);
        $blocks = $select('explayouts_block', 'zone_id', $zones);
        $collections = $select('explayouts_collection', 'block_id', $blocks);

        return [
            'layout' => $layoutRow,
            'zones' => $zones,
            'blocks' => $blocks,
            'block_parameters' => $select('explayouts_block_parameter', 'block_id', $blocks),
            'block_translations' => $select('explayouts_block_parameter_translation', 'block_id', $blocks),
            'collections' => $collections,
            'items' => $select('explayouts_collection_item', 'collection_id', $collections),
            'queries' => $select('explayouts_collection_query', 'collection_id', $collections),
        ];
    }
}
