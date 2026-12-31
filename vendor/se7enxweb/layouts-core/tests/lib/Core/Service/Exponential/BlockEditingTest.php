<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Core\Service\Exponential;

use Netgen\Layouts\API\Values\Block\Block;
use Netgen\Layouts\API\Values\Block\BlockCreateStruct;
use Netgen\Layouts\API\Values\Collection\CollectionCreateStruct;
use Netgen\Layouts\API\Values\Layout\Layout;
use Netgen\Layouts\API\Values\Layout\Zone;
use Netgen\Layouts\Exception\BadStateException;
use Netgen\Layouts\Exception\NotFoundException;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Persistence\Doctrine\TransactionHandler;
use Netgen\Layouts\Persistence\Exponential\Handler\BlockHandler;
use Netgen\Layouts\Persistence\Exponential\LayoutWriter;
use Netgen\Layouts\Persistence\Exponential\UuidFactory;
use Netgen\Layouts\Persistence\TransactionHandlerInterface;
use Netgen\Layouts\Tests\Core\CoreTestCase;
use Netgen\Layouts\Tests\Persistence\Exponential\TestCaseTrait;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Component\Uid\Uuid;

use function array_column;
use function array_diff_key;
use function array_filter;
use function array_map;
use function array_slice;
use function array_unique;
use function array_values;
use function count;
use function implode;
use function in_array;
use function sha1;
use function sort;
use function sprintf;

/**
 * Adds, copies, moves, translates and deletes blocks of the layouts stored by Exponential, through the services of the
 * platform, and checks the rows. The blocks of the landing page are known by their names, e.g. "Block 203".
 */
#[CoversClass(BlockHandler::class)]
#[CoversClass(LayoutWriter::class)]
final class BlockEditingTest extends CoreTestCase
{
    use RegistriesTrait;
    use TestCaseTrait {
        createLayoutHandler as protected;
        createBlockHandler as protected;
        createCollectionHandler as protected;
        createLayoutResolverHandler as protected;
    }

    private const string LANDING_PAGE_UUID = 'bbbbbbbb-2222-5222-8000-2222222222bb';

    /**
     * The blocks of the main zone and of the container in it, in the order in which they are shown.
     */
    private const array MAIN = ['Block 201', 'Block 203', 'Block 207', 'Block 208', 'Block 209', 'Block 210', 'Block 211', 'Block 212'];

    private Layout $draft;

    protected function setUp(): void
    {
        $this->createExponentialDatabase();

        parent::setUp();

        $this->draft = $this->layoutService->createDraft($this->layoutService->loadLayout(Uuid::fromString(self::LANDING_PAGE_UUID)), true);
    }

    protected function tearDown(): void
    {
        $this->closeExponentialDatabase();
    }

    public function testCreateBlockInZone(): void
    {
        $before = $this->loadAllRows();

        $struct = $this->createStruct('title', 'section_centered');
        $struct->setParameterValue('title', 'Größer');
        $struct->setParameterValue('tag', 'h3');
        $block = $this->blockService->createBlockInZone($struct, $this->getZone('main'), 1);

        self::assertSame('Größer', $block->getParameter('title')->value);
        self::assertSame('section_centered', $block->viewType);
        self::assertSame(1, $block->position);
        $this->assertBlocks('Block 201', 'New', 'Block 203');

        $row = $this->getRow('New');
        self::assertSame($block->id->toString(), $row['uuid']);
        self::assertSame(['title', 'section_centered', '0', '', '1', '1'], [$row['definition_identifier'], $row['view_type'], $row['parent_id'], $row['placeholder'], $row['position'], $row['status']]);
        self::assertSame(
            ['tag' => 'h3', 'title' => 'Größer', 'use_link' => '0'],
            $this->getParameters($row),
        );

        // Nothing else is changed than the positions of the blocks after it
        $after = $this->loadAllRows();
        foreach (['explayouts_layout', 'explayouts_zone', 'explayouts_collection', 'explayouts_rule'] as $table) {
            self::assertSame($before[$table], $after[$table]);
        }
        foreach ($before['explayouts_block'] as $id => $blockRow) {
            self::assertSame(array_diff_key($blockRow, ['position' => true]), array_diff_key($after['explayouts_block'][$id], ['position' => true]));
        }

        $this->publish();
        $this->assertBlocks('Block 201', 'New', 'Block 203');
    }

    public function testCreateBlockAtTheEndAndInContainer(): void
    {
        $this->blockService->createBlockInZone($this->createStruct('title', 'title', 'Last'), $this->getZone('main'));
        self::assertSame([...self::MAIN, 'Last'], $this->getBlockNames());

        $container = $this->getBlock('Block 203');
        $this->blockService->createBlock($this->createStruct('title', 'title', 'First'), $container, 'right', 0);
        $this->blockService->createBlock($this->createStruct('title', 'title', 'Second'), $container, 'left', 1);

        self::assertSame(['Block 204', 'Second'], $this->getChildNames('Block 203', 'left'));
        self::assertSame(['First', 'Block 205', 'Block 206'], $this->getChildNames('Block 203', 'right'));
        self::assertSame($this->getRow('Block 203')['id'], $this->getRow('First')['parent_id']);
        self::assertSame($this->getRow('Block 203')['zone_id'], $this->getRow('First')['zone_id']);
    }

    #[DataProvider('definitionDataProvider')]
    public function testNewBlocksUseTheDefinitionsOfExponential(string $identifier, string $viewType, string $storedIdentifier): void
    {
        $block = $this->blockService->createBlockInZone($this->createStruct($identifier, $viewType), $this->getZone('main'), 0);

        self::assertSame($identifier, $block->definition->identifier);
        self::assertSame($storedIdentifier, $this->getRow('New')['definition_identifier']);
        self::assertSame($viewType, $this->getRow('New')['view_type']);
    }

    /**
     * @return iterable<string, array{string, string, string}>
     */
    public static function definitionDataProvider(): iterable
    {
        yield 'other name' => ['twig_block', 'twig_block', 'tpl_block'];

        yield 'component' => ['ibexa_component_hero', 'hero_style_2', 'exp_component_hero'];

        yield 'container' => ['two_columns', 'two_columns_33_66', 'two_columns'];

        yield 'view type which can be a block of its own' => ['gallery', 'slider', 'gallery'];
    }

    public function testNewListHasAnEmptyCollection(): void
    {
        $struct = $this->createStruct('list', 'grid');
        $struct->addCollectionCreateStruct('default', new CollectionCreateStruct());
        $block = $this->blockService->createBlockInZone($struct, $this->getZone('main'), 0);

        self::assertCount(0, $block->getCollection('default')->items);

        $rows = $this->getCollectionRows($this->getRow('New'));
        self::assertSame(['manual', '0', '0', '1'], [$rows[0]['collection_type'], $rows[0]['offset_value'], $rows[0]['limit_value'], $rows[0]['status']]);
        self::assertCount(1, $rows);
    }

    public function testMoveBlocks(): void
    {
        // Up and down in the zone
        $this->blockService->moveBlockToZone($this->getBlock('Block 208'), $this->getZone('main'), 0);
        $this->assertBlocks('Block 208', 'Block 201', 'Block 203', 'Block 207');
        $this->blockService->moveBlockToZone($this->getBlock('Block 208'), $this->getZone('main'), 2);
        $this->assertBlocks('Block 201', 'Block 203', 'Block 208', 'Block 207');

        // To the container and out of it
        $this->blockService->moveBlock($this->getBlock('Block 201'), $this->getBlock('Block 203'), 'right', 1);
        $this->assertBlocks('Block 203', 'Block 208', 'Block 207');
        self::assertSame(['Block 205', 'Block 201', 'Block 206'], $this->getChildNames('Block 203', 'right'));

        $this->blockService->moveBlock($this->getBlock('Block 206'), $this->getBlock('Block 203'), 'left', 0);
        self::assertSame(['Block 206', 'Block 204'], $this->getChildNames('Block 203', 'left'));
        self::assertSame(['Block 205', 'Block 201'], $this->getChildNames('Block 203', 'right'));

        $this->blockService->moveBlockToZone($this->getBlock('Block 205'), $this->getZone('main'), 1);
        $this->assertBlocks('Block 203', 'Block 205', 'Block 208');
        self::assertSame(['0', ''], [$this->getRow('Block 205')['parent_id'], $this->getRow('Block 205')['placeholder']]);

        $this->publish();
        $this->assertBlocks('Block 203', 'Block 205', 'Block 208');
        self::assertSame(['Block 201'], $this->getChildNames('Block 203', 'right'));
    }

    public function testBlocksInTheContainerMoveWithItToAnotherZone(): void
    {
        // The link is broken: the zone belongs to a layout which does not exist
        $this->blockService->moveBlockToZone($this->getBlock('Block 203'), $this->getZone('pre_footer'), 0);

        self::assertSame(['Block 203'], $this->getBlockNames('pre_footer'));
        self::assertNotContains('Block 203', $this->getBlockNames());
        self::assertNotContains('Block 204', $this->getBlockNames());
        self::assertSame(['Block 205', 'Block 206'], $this->getChildNames('Block 203', 'right'));

        $zoneIds = array_map(fn (string $name): ?string => $this->getRow($name)['zone_id'], ['Block 203', 'Block 204', 'Block 205', 'Block 206']);
        self::assertCount(1, array_unique($zoneIds));
    }

    public function testCopyContainer(): void
    {
        $this->blockService->copyBlockToZone($this->getBlock('Block 203'), $this->getZone('main'), 2);
        self::assertSame(['Block 201', 'Block 203', 'Block 203', 'Block 207'], $this->getBlockNames('main', 4));

        $containers = $this->getRows('Block 203');
        self::assertCount(2, $containers);
        self::assertNotSame($containers[0]['uuid'], $containers[1]['uuid']);

        foreach (['Block 204', 'Block 205', 'Block 206'] as $name) {
            [$source, $copy] = $this->getRows($name);
            self::assertSame($containers[0]['id'], $source['parent_id']);
            self::assertSame($containers[1]['id'], $copy['parent_id']);
            self::assertNotSame($source['uuid'], $copy['uuid']);
            self::assertSame($source['placeholder'], $copy['placeholder']);
            self::assertSame($this->getParameters($source), $this->getParameters($copy));
            self::assertSame($this->getItems($source), $this->getItems($copy));
        }

        // The copy is a block of its own
        self::assertCount(1, $this->getItems($this->getRows('Block 205')[1]));
        $copy = $this->blockService->loadBlockDraft(Uuid::fromString((string) $containers[1]['uuid']));
        $this->blockService->deleteBlock($copy);
        self::assertSame([], $this->getDifferences($containers[0]));
    }

    public function testCopyBlockWithTranslation(): void
    {
        $copy = $this->blockService->copyBlock($this->getBlock('Block 201'), $this->getBlock('Block 203'), 'left');
        self::assertSame(['Block 204', 'Block 201'], $this->getChildNames('Block 203', 'left'));

        $translation = $this->blockService->loadBlockDraft($copy->id, ['de_DE'], false);
        self::assertSame('Neueste Nachrichten', $translation->getParameter('title')->value);
    }

    /**
     * Newer versions of Exponential have more columns, and keep the values in a reserved parameter before the columns
     * exist. This code does not know them, but must not lose them.
     */
    public function testUnknownColumnsAndTheReservedParameterAreKept(): void
    {
        $this->addColumns();
        $expected = $this->getExtraValues('Block 205');
        self::assertSame(['{"x":{"y":1}}', '0', '0', '{"config":{},"always_available":0}', ['overlay {"visibility":1}']], $expected);

        // Changed, moved into another place, and moved to a zone together with its container
        $this->updateBlock('Block 205', 'grid', 'standard');
        $this->blockService->moveBlock($this->getBlock('Block 205'), $this->getBlock('Block 203'), 'left', 0);
        self::assertSame($expected, $this->getExtraValues('Block 205'));
        $this->blockService->moveBlockToZone($this->getBlock('Block 203'), $this->getZone('main'), 0);
        self::assertSame($expected, $this->getExtraValues('Block 205'));

        // Copied alone and in the container
        $this->blockService->copyBlockToZone($this->getBlock('Block 205'), $this->getZone('main'));
        $this->blockService->copyBlockToZone($this->getBlock('Block 203'), $this->getZone('main'));
        self::assertCount(3, $this->getRows('Block 205'));
        foreach ([0, 1, 2] as $index) {
            self::assertSame($expected, $this->getExtraValues('Block 205', $index));
        }

        // Reverted: the values are those of the published block
        $row = $this->getRow('Block 205');
        $this->databaseConnection->update('explayouts_block', ['config' => null, 'always_available' => 1], ['id' => (int) $row['id']]);
        $this->databaseConnection->delete('explayouts_block_parameter', ['block_id' => (int) $row['id'], 'name' => '_exp_fields']);
        $this->blockService->restoreBlock($this->getBlock('Block 205'));
        self::assertSame($expected, $this->getExtraValues('Block 205'));

        // Deleted with everything they have
        foreach ($this->getRows('Block 205') as $row) {
            $this->blockService->deleteBlock($this->blockService->loadBlockDraft(Uuid::fromString((string) $row['uuid'])));
            self::assertSame([], $this->getParameters($row));
            self::assertSame([], $this->getItems($row));
        }
    }

    public function testDeleteBlocks(): void
    {
        $before = $this->loadAllRows();
        $ids = array_map(fn (string $name): int => (int) $this->getRow($name)['id'], ['Block 203', 'Block 204', 'Block 205', 'Block 206']);

        $this->blockService->deleteBlock($this->getBlock('Block 203'));
        $this->assertBlocks('Block 201', 'Block 207', 'Block 208');

        $after = $this->loadAllRows();
        self::assertCount(count($before['explayouts_block']) - 4, $after['explayouts_block']);

        // Nothing is left behind, and nothing is deleted from other blocks
        $isKept = static fn (array $row): bool => !in_array((int) $row['block_id'], $ids, true);
        self::assertSame(array_filter($before['explayouts_block_parameter'], $isKept), $after['explayouts_block_parameter']);
        self::assertSame(array_filter($before['explayouts_collection'], $isKept), $after['explayouts_collection']);

        $collectionIds = array_column(array_filter($before['explayouts_collection'], static fn (array $row): bool => !$isKept($row)), 'id');
        $isItemKept = static fn (array $row): bool => !in_array($row['collection_id'], $collectionIds, true);
        self::assertSame(array_filter($before['explayouts_collection_item'], $isItemKept), $after['explayouts_collection_item']);
        self::assertSame(array_filter($before['explayouts_collection_query'], $isItemKept), $after['explayouts_collection_query']);

        $this->publish();
        $this->assertBlocks('Block 201', 'Block 207', 'Block 208');
    }

    public function testChangeViewType(): void
    {
        $this->updateBlock('Block 201', 'title', 'standard');
        self::assertSame(['title', 'title', 'standard'], $this->getView('Block 201'));

        $this->updateBlock('Block 205', 'grid', 'standard');
        self::assertSame(['list', 'grid', 'standard'], $this->getView('Block 205'));

        // A gallery can have the view type of another one
        $this->updateBlock('Block 210', 'slider', 'standard');
        self::assertSame(['thumb_gallery', 'slider', 'standard'], $this->getView('Block 210'));

        $this->publish();
        self::assertSame(['title', 'title', 'standard'], $this->getView('Block 201'));

        // The definition of this block is only another name for a view type of the list
        $this->draft = $this->layoutService->createDraft($this->layoutService->loadLayout($this->draft->id));
        $this->updateBlock('Block 212', 'grid', 'standard');
        self::assertSame(['list', 'grid', 'standard'], $this->getView('Block 212'));
    }

    public function testTranslateBlock(): void
    {
        // The block was never translated
        $this->translate('Block 204', 'Titel links');
        $row = $this->getRow('Block 204');

        $translations = $this->getTranslations($row);
        self::assertSame(
            ['title', 'ger-DE', 'Titel links', sha1('Left title'), '0'],
            [$translations[0]['name'], $translations[0]['language_code'], $translations[0]['value'], $translations[0]['source_hash'], $translations[0]['outdated']],
        );
        self::assertCount(1, $translations);

        $this->publish();
        $uuid = Uuid::fromString((string) $row['uuid']);
        self::assertSame('Titel links', $this->blockService->loadBlock($uuid, ['de_DE'], false)->getParameter('title')->value);
        self::assertSame('Left title', $this->blockService->loadBlock($uuid, ['en_GB'], false)->getParameter('title')->value);
    }

    public function testChangeAndRemoveTranslation(): void
    {
        $this->translate('Block 201', 'Neu');
        self::assertSame(['["x"]', 'Neu'], array_column($this->getTranslations($this->getRow('Block 201')), 'value'));

        // Without the translation the main language is shown again
        $this->translate('Block 201', '');
        self::assertSame(['["x"]'], array_column($this->getTranslations($this->getRow('Block 201')), 'value'));

        $block = $this->blockService->loadBlockDraft(Uuid::fromString((string) $this->getRow('Block 201')['uuid']), ['de_DE'], false);
        self::assertSame('Latest news', $block->getParameter('title')->value);
    }

    public function testChangeOfTheMainLanguageIsNotATranslation(): void
    {
        $block = $this->getBlock('Block 204');
        $struct = $this->blockService->newBlockUpdateStruct('en_GB', $block);
        $struct->setParameterValue('title', 'Changed');
        $struct->setParameterValue('tag', 'h1');
        $this->blockService->updateBlock($block, $struct);

        self::assertSame([], $this->getTranslations($this->getRow('Block 204')));
    }

    public function testRestoreBlock(): void
    {
        $this->blockService->moveBlock($this->getBlock('Block 201'), $this->getBlock('Block 203'), 'left', 0);
        $this->updateBlock('Block 201', 'title', 'standard', 'Changed');
        $this->translate('Block 201', 'Neu');

        $block = $this->blockService->restoreBlock($this->getBlock('Changed'));

        self::assertSame('Latest news', $block->getParameter('title')->value);
        self::assertSame(['title', 'section_centered', 'standard'], $this->getView('Block 201'));
        self::assertSame(['["x"]', 'Neueste Nachrichten'], array_column($this->getTranslations($this->getRow('Block 201')), 'value'));

        // It stays where it was moved to
        self::assertSame(['Block 201', 'Block 204'], $this->getChildNames('Block 203', 'left'));

        // The blocks in a container are not restored with it
        $this->blockService->restoreBlock($this->getBlock('Block 203'));
        self::assertSame(['Block 201', 'Block 204'], $this->getChildNames('Block 203', 'left'));
    }

    public function testRestoreOfNewBlockIsNotPossible(): void
    {
        $block = $this->blockService->createBlockInZone($this->createStruct('title', 'title'), $this->getZone('main'));

        $this->expectException(NotFoundException::class);
        $this->blockService->restoreBlock($block);
    }

    public function testChangesWhichExponentialCannotHoldAreRefused(): void
    {
        $this->assertRefused(
            fn () => $this->blockService->createBlockInZone($this->createStruct('title', 'title'), $this->getZone('header')),
            'shows the blocks of a shared layout',
        );
        $this->assertRefused(
            fn () => $this->blockService->moveBlockToZone($this->getBlock('Block 201'), $this->getZone('header'), 0),
            'shows the blocks of a shared layout',
        );
        $this->assertRefused(
            function (): void {
                $struct = $this->createStruct('title', 'title');
                $struct->isAlwaysAvailable = false;
                $this->blockService->createBlockInZone($struct, $this->getZone('main'));
            },
            'availability of translations',
        );
        $this->assertRefused(fn () => $this->blockService->disableTranslations($this->getBlock('Block 201')), 'availability of translations');
    }

    public function testBlockWhichExponentialDoesNotKnowIsRefused(): void
    {
        // The definition is made by the project, and no block of Exponential uses it
        $struct = $this->createStruct('project_block', 'default');

        $create = fn () => $this->blockService->createBlockInZone($struct, $this->getZone('main'));
        $this->assertRefused($create, 'does not have the "project_block" block');

        $this->databaseConnection->update('explayouts_block', ['definition_identifier' => 'project_block'], ['id' => 501]);
        $create();
        self::assertSame('project_block', $this->getRow('New')['definition_identifier']);
    }

    public function testZonesWhichAreShownAsOneTakeNoBlocks(): void
    {
        // The layout type does not exist here
        $draft = $this->layoutService->createDraft($this->layoutService->loadLayout(Uuid::fromString(UuidFactory::createForLayout('home'))));

        $this->assertRefused(
            fn () => $this->blockService->createBlockInZone($this->createStruct('title', 'title'), $draft->getZone('main')),
            'the layout type "hero" does not exist here',
        );

        // Blocks can be deleted there. The blocks of the other zones keep their positions.
        foreach ($this->blockService->loadZoneBlocks($draft->getZone('main')) as $block) {
            if ($block->name === 'Block 402') {
                $this->blockService->deleteBlock($block);
            }
        }

        self::assertSame(['2'], array_column($this->getRows('Block 402'), 'status'));
        self::assertCount(2, $this->getRows('Block 403', null));
    }

    public function testPositionOutOfRange(): void
    {
        $before = $this->loadAllRows();

        try {
            $this->blockService->createBlockInZone($this->createStruct('title', 'title'), $this->getZone('main'), 9);
            self::fail('The block was created.');
        } catch (BadStateException $e) {
            self::assertStringContainsString('out of range', $e->getMessage());
        }

        self::assertSame($before, $this->loadAllRows());
    }

    public function testOlderVersionWithoutUuidsAndTranslations(): void
    {
        $this->databaseConnection->executeStatement('ALTER TABLE explayouts_block DROP COLUMN uuid');
        $this->databaseConnection->executeStatement('DROP TABLE explayouts_block_parameter_translation');
        $this->gateway->reset();

        $block = $this->blockService->createBlockInZone($this->createStruct('title', 'title'), $this->getZone('main'), 0);
        $this->blockService->copyBlockToZone($block, $this->getZone('main'), 1);
        $this->blockService->deleteBlock($block);
        self::assertSame(['New', 'Block 201'], $this->getBlockNames('main', 2));
    }

    protected function createTransactionHandler(): TransactionHandlerInterface
    {
        return new TransactionHandler($this->databaseConnection);
    }

    private function createStruct(string $identifier, string $viewType, string $name = 'New'): BlockCreateStruct
    {
        $struct = $this->blockService->newBlockCreateStruct($this->blockDefinitionRegistry->getBlockDefinition($identifier));
        $struct->name = $name;
        $struct->viewType = $viewType;
        $struct->itemViewType = 'standard';

        return $struct;
    }

    private function getZone(string $identifier): Zone
    {
        return $this->layoutService->loadLayoutDraft($this->draft->id)->getZone($identifier);
    }

    private function getBlock(string $name): Block
    {
        return $this->blockService->loadBlockDraft(
            Uuid::fromString((string) $this->getRow($name)['uuid']),
        );
    }

    /**
     * Adds the columns of newer versions, with values for "Block 205" of the draft and of the published layout.
     */
    private function addColumns(): void
    {
        foreach (['explayouts_block' => ['config', 'always_available', 'translatable'], 'explayouts_collection_item' => ['view_type', 'config']] as $table => $columns) {
            foreach ($columns as $column) {
                $this->databaseConnection->executeStatement(
                    sprintf('ALTER TABLE %s ADD COLUMN %s %s', $table, $column, in_array($column, ['always_available', 'translatable'], true) ? 'INT DEFAULT 1' : 'TEXT'),
                );
            }
        }

        $uuid = $this->getRow('Block 205')['uuid'];
        $rows = array_filter($this->loadAllRows()['explayouts_block'], static fn (array $row): bool => $row['uuid'] === $uuid);
        self::assertCount(2, $rows);

        foreach ($rows as $row) {
            $this->databaseConnection->update('explayouts_block', ['config' => '{"x":{"y":1}}', 'always_available' => 0, 'translatable' => 0], ['id' => (int) $row['id']]);
            $this->databaseConnection->insert('explayouts_block_parameter', ['block_id' => (int) $row['id'], 'name' => '_exp_fields', 'value' => '{"config":{},"always_available":0}']);
            foreach ($this->getCollectionRows($row) as $collectionRow) {
                $this->databaseConnection->update('explayouts_collection_item', ['view_type' => 'overlay', 'config' => '{"visibility":1}'], ['collection_id' => (int) $collectionRow['id']]);
            }
        }
    }

    /**
     * @return array<int, mixed>
     */
    private function getExtraValues(string $name, int $index = 0): array
    {
        $row = $this->getRows($name)[$index];
        $collectionIds = array_column($this->getCollectionRows($row), 'id');
        $itemRows = array_filter($this->loadAllRows()['explayouts_collection_item'], static fn (array $itemRow): bool => in_array($itemRow['collection_id'], $collectionIds, true));

        return [
            $row['config'],
            $row['always_available'],
            $row['translatable'],
            $this->getParameters($row)['_exp_fields'] ?? null,
            array_values(array_map(static fn (array $itemRow): string => $itemRow['view_type'] . ' ' . $itemRow['config'], $itemRows)),
        ];
    }

    private function publish(): void
    {
        $this->layoutService->publishLayout($this->layoutService->loadLayoutDraft($this->draft->id));
    }

    private function updateBlock(string $name, string $viewType, string $itemViewType, ?string $newName = null): void
    {
        $block = $this->getBlock($name);
        $struct = $this->blockService->newBlockUpdateStruct('en_GB', $block);
        $struct->viewType = $viewType;
        $struct->itemViewType = $itemViewType;
        $struct->name = $newName ?? $name;

        $updatedBlock = $this->blockService->updateBlock($block, $struct);
        self::assertSame($viewType, $updatedBlock->viewType);
        self::assertSame($itemViewType, $updatedBlock->itemViewType);
    }

    private function translate(string $name, string $title): void
    {
        $rows = $this->getRows($name);
        $block = $this->blockService->loadBlockDraft(Uuid::fromString((string) ($rows[0] ?? $this->getRow('Changed'))['uuid']), ['de_DE'], false);
        $struct = $this->blockService->newBlockUpdateStruct('de_DE', $block);
        $struct->setParameterValue('title', $title);
        $this->blockService->updateBlock($block, $struct);
    }

    /**
     * Checks the first blocks of the main zone, and that the blocks of the zone are numbered without gaps.
     */
    private function assertBlocks(string ...$names): void
    {
        self::assertSame($names, $this->getBlockNames('main', count($names)));
    }

    /**
     * Returns the names of the blocks as Exponential orders them.
     *
     * @return string[]
     */
    private function getBlockNames(string $zoneIdentifier = 'main', ?int $count = null): array
    {
        $rows = $this->databaseConnection->fetchAllAssociative(
            'SELECT b.name, b.position, b.definition_identifier FROM explayouts_block b INNER JOIN explayouts_zone z ON z.id = b.zone_id'
            . ' WHERE z.layout_id = ? AND z.identifier = ? AND b.definition_identifier <> ? AND (b.parent_id = 0'
            . ' OR b.parent_id IN (SELECT id FROM explayouts_block WHERE definition_identifier = ?)) ORDER BY b.position ASC, b.id ASC',
            [$this->getLayoutRowId(), $zoneIdentifier, '', ''],
        );

        return array_slice($this->getNumberedNames($rows), 0, $count);
    }

    /**
     * @return string[]
     */
    private function getChildNames(string $parentName, string $placeholder): array
    {
        return $this->getNumberedNames(
            $this->databaseConnection->fetchAllAssociative(
                'SELECT name, position FROM explayouts_block WHERE parent_id = ? AND placeholder = ? ORDER BY position ASC, id ASC',
                [(int) $this->getRow($parentName)['id'], $placeholder],
            ),
        );
    }

    /**
     * @param array<int, array<string, mixed>> $rows
     *
     * @return string[]
     */
    private function getNumberedNames(array $rows): array
    {
        self::assertCount(count($rows), array_unique(array_column($rows, 'position')), 'Blocks have the same position.');

        return array_column($rows, 'name');
    }

    private function getLayoutRowId(): int
    {
        return (int) $this->databaseConnection->fetchOne(
            'SELECT id FROM explayouts_layout WHERE identifier = ? ORDER BY status ASC',
            ['bbbbbbbb2222522280002222222222bb'],
        );
    }

    /**
     * Returns the rows of the blocks in the layout, oldest first, or in all layouts if there is no layout.
     *
     * @return array<int, array<string, string|null>>
     */
    private function getRows(string $name, ?int $layoutId = 0): array
    {
        $layoutId = $layoutId === 0 && !in_array($name, ['Block 402', 'Block 403'], true) ? $this->getLayoutRowId() : null;

        return array_values(
            array_filter(
                $this->loadAllRows()['explayouts_block'],
                static fn (array $row): bool => $row['name'] === $name && ($layoutId === null || (int) $row['layout_id'] === $layoutId),
            ),
        );
    }

    /**
     * @return array<string, string|null>
     */
    private function getRow(string $name): array
    {
        $rows = $this->getRows($name);
        self::assertNotEmpty($rows, sprintf('There is no "%s".', $name));

        return $rows[0];
    }

    /**
     * @return array{string|null, string|null, string|null}
     */
    private function getView(string $name): array
    {
        $row = $this->getRow($name);

        return [$row['definition_identifier'], $row['view_type'], $row['item_view_type']];
    }

    /**
     * @param array<string, string|null> $blockRow
     *
     * @return array<string, string|null>
     */
    private function getParameters(array $blockRow): array
    {
        $rows = $this->databaseConnection->fetchAllAssociative('SELECT name, value FROM explayouts_block_parameter WHERE block_id = ? ORDER BY name ASC', [(int) $blockRow['id']]);

        return array_column($rows, 'value', 'name');
    }

    /**
     * @param array<string, string|null> $blockRow
     *
     * @return array<int, array<string, string|null>>
     */
    private function getTranslations(array $blockRow): array
    {
        return array_map(
            static fn (array $row): array => array_map(static fn ($value): string => (string) $value, $row),
            $this->databaseConnection->fetchAllAssociative('SELECT * FROM explayouts_block_parameter_translation WHERE block_id = ? ORDER BY name ASC', [(int) $blockRow['id']]),
        );
    }

    /**
     * @param array<string, string|null> $blockRow
     *
     * @return array<int, array<string, string|null>>
     */
    private function getCollectionRows(array $blockRow): array
    {
        return array_values(array_filter($this->loadAllRows()['explayouts_collection'], static fn (array $row): bool => $row['block_id'] === $blockRow['id']));
    }

    /**
     * @param array<string, string|null> $blockRow
     *
     * @return string[]
     */
    private function getItems(array $blockRow): array
    {
        $collectionIds = array_column($this->getCollectionRows($blockRow), 'id');
        $items = [];
        foreach ($this->loadAllRows()['explayouts_collection_item'] as $row) {
            if (in_array($row['collection_id'], $collectionIds, true)) {
                $items[] = implode(' ', [$row['position'], $row['value_type'], $row['value_id']]);
            }
        }

        sort($items);

        return $items;
    }

    /**
     * Returns the names of the blocks in the container which differ from the published ones.
     *
     * @param array<string, string|null> $containerRow
     *
     * @return string[]
     */
    private function getDifferences(array $containerRow): array
    {
        $names = [];
        foreach ($this->loadAllRows()['explayouts_block'] as $row) {
            if ($row['parent_id'] === $containerRow['id']) {
                $published = array_values(
                    array_filter(
                        $this->loadAllRows()['explayouts_block'],
                        static fn (array $publishedRow): bool => $publishedRow['uuid'] === $row['uuid'] && $publishedRow['status'] === '2',
                    ),
                )[0];

                if ($this->getParameters($row) !== $this->getParameters($published) || $this->getItems($row) !== $this->getItems($published)) {
                    $names[] = (string) $row['name'];
                }
            }
        }

        return $names;
    }

    private function assertRefused(callable $change, string $message): void
    {
        $before = $this->loadAllRows();

        try {
            $change();
            self::fail('The change was not refused.');
        } catch (ReadOnlyStorageException $e) {
            self::assertStringContainsString($message, $e->getMessage());
        }

        self::assertFalse($this->databaseConnection->isTransactionActive());
        self::assertSame($before, $this->loadAllRows());
    }
}
