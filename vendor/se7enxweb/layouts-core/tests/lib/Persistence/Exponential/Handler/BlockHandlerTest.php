<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential\Handler;

use Netgen\Layouts\Exception\NotFoundException;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Persistence\Exponential\Definitions;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\Handler\BlockHandler;
use Netgen\Layouts\Persistence\Exponential\Handler\LayoutHandler;
use Netgen\Layouts\Persistence\Exponential\IdentifierMap;
use Netgen\Layouts\Persistence\Exponential\LayoutLoader;
use Netgen\Layouts\Persistence\Exponential\LayoutTypeFilter;
use Netgen\Layouts\Persistence\Exponential\LocaleMapper;
use Netgen\Layouts\Persistence\Exponential\ParameterNormalizer;
use Netgen\Layouts\Persistence\Exponential\ReferenceResolver;
use Netgen\Layouts\Persistence\Exponential\UuidFactory;
use Netgen\Layouts\Persistence\Handler\BlockHandlerInterface;
use Netgen\Layouts\Persistence\Handler\LayoutHandlerInterface;
use Netgen\Layouts\Persistence\Values\Block\Block;
use Netgen\Layouts\Persistence\Values\Status;
use Netgen\Layouts\Tests\Persistence\Exponential\ReadOnlyTestTrait;
use Netgen\Layouts\Tests\Persistence\Exponential\TestCaseTrait;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Uuid;

use function array_filter;
use function array_map;
use function array_values;

#[CoversClass(ReadOnlyStorageException::class)]
#[CoversClass(Definitions::class)]
#[CoversClass(Gateway::class)]
#[CoversClass(BlockHandler::class)]
#[CoversClass(LayoutHandler::class)]
#[CoversClass(IdentifierMap::class)]
#[CoversClass(LayoutLoader::class)]
#[CoversClass(LayoutTypeFilter::class)]
#[CoversClass(LocaleMapper::class)]
#[CoversClass(ParameterNormalizer::class)]
#[CoversClass(ReferenceResolver::class)]
#[CoversClass(UuidFactory::class)]
final class BlockHandlerTest extends TestCase
{
    use ReadOnlyTestTrait;
    use TestCaseTrait;

    private BlockHandlerInterface $blockHandler;

    private LayoutHandlerInterface $layoutHandler;

    protected function setUp(): void
    {
        $this->createExponentialDatabase();
        $this->blockHandler = $this->createBlockHandler();
        $this->layoutHandler = $this->createLayoutHandler();
    }

    protected function tearDown(): void
    {
        $this->closeExponentialDatabase();
    }

    public function testRootBlock(): void
    {
        $block = $this->blockHandler->loadBlock(-22, Status::Published);

        self::assertSame(-22, $block->id);
        self::assertSame(2, $block->layoutId);
        self::assertSame(0, $block->depth);
        self::assertSame('/-22/', $block->path);
        self::assertNull($block->parentId);
        self::assertNull($block->placeholder);
        self::assertNull($block->position);
        self::assertSame('', $block->definitionIdentifier);
        self::assertSame(-22, $this->blockHandler->loadBlock(Uuid::fromString($block->uuid), Status::Published)->id);
        self::assertFalse($this->blockHandler->blockExists(-22, Status::Draft));
    }

    public function testBlocksOfZoneAreNumberedAndHaveNoGaps(): void
    {
        $blocks = $this->blockHandler->loadChildBlocks($this->blockHandler->loadBlock(-22, Status::Published));

        // The block below the row without a definition is shown directly in the zone
        self::assertSame([201, 203, 207, 208, 209, 210, 211, 212], $this->getIds($blocks));
        self::assertSame([0, 1, 2, 3, 4, 5, 6, 7], array_map(static fn (Block $block): ?int => $block->position, $blocks));

        foreach ($blocks as $block) {
            self::assertSame('root', $block->placeholder);
            self::assertSame(-22, $block->parentId);
            self::assertSame(1, $block->depth);
            self::assertSame('/-22/' . $block->id . '/', $block->path);
        }
    }

    public function testNestedBlocks(): void
    {
        $columns = $this->blockHandler->loadBlock(203, Status::Published);

        self::assertSame('two_columns_33_66', $columns->viewType);
        self::assertSame([204], $this->getIds($this->blockHandler->loadChildBlocks($columns, 'left')));

        $right = $this->blockHandler->loadChildBlocks($columns, 'right');

        self::assertSame([205, 206], $this->getIds($right));
        self::assertSame([0, 1], array_map(static fn (Block $block): ?int => $block->position, $right));
        self::assertSame(2, $right[1]->depth);
        self::assertSame('/-22/203/206/', $right[1]->path);
        self::assertSame($columns->uuid, $right[1]->parentUuid);
    }

    public function testLoadLayoutBlocks(): void
    {
        $blocks = $this->blockHandler->loadLayoutBlocks($this->layoutHandler->loadLayout(2, Status::Published));

        self::assertSame(
            [-20, -21, -22, 201, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, -24, -23],
            $this->getIds($blocks),
        );
    }

    public function testMergedZonesKeepTheOrderAndTheBlocksOfLinkedZones(): void
    {
        $blocks = $this->blockHandler->loadLayoutBlocks($this->layoutHandler->loadLayout(4, Status::Published));

        self::assertSame([-40, 401, -41, 402, 101, 403], $this->getIds($blocks));
        self::assertSame([0, 1, 2], array_map(static fn (Block $block): ?int => $block->position, array_values(array_filter($blocks, static fn (Block $block): bool => $block->parentId === -41))));
        self::assertSame('twig_block', $blocks[4]->definitionIdentifier);
        self::assertSame(['de_DE' => ['block_name' => 'site_header']], $blocks[4]->parameters);
    }

    public function testParametersAndTranslations(): void
    {
        $block = $this->blockHandler->loadBlock(201, Status::Published);

        $parameters = [
            'title' => 'Latest news',
            'tag' => 'h2',
            'use_link' => true,
            'link' => [
                'link_type' => 'internal',
                'link' => 'ibexa-location://152',
                'link_suffix' => '',
                'new_window' => false,
            ],
            'css_class' => null,
            'set_container' => true,
        ];

        self::assertSame('en_GB', $block->mainLocale);
        self::assertSame(['de_DE', 'en_GB'], $block->availableLocales);
        self::assertTrue($block->isTranslatable);
        self::assertSame('section_centered', $block->viewType);
        self::assertSame($parameters, $block->parameters['en_GB']);
        self::assertSame(['title' => 'Neueste Nachrichten'] + $parameters, $block->parameters['de_DE']);

        // Exponential shows the main language if the translation is empty
        $this->databaseConnection->update('explayouts_block_parameter_translation', ['value' => ''], ['id' => 1]);
        self::assertSame($parameters, $this->blockHandler->loadBlock(201, Status::Published)->parameters['de_DE']);
    }

    public function testParametersAreTypedAndHaveDefaults(): void
    {
        self::assertSame(
            [
                'number_of_columns' => 3,
                'paged_collections:enabled' => true,
                'paged_collections:type' => 'load_more',
                'paged_collections:max_pages' => null,
            ],
            $this->blockHandler->loadBlock(205, Status::Published)->parameters['en_GB'],
        );

        $title = $this->blockHandler->loadBlock(204, Status::Published)->parameters['en_GB'];

        self::assertFalse($title['set_container']);
        self::assertSame('relative_url', $title['link']['link_type']);
        self::assertSame('/recipes', $title['link']['link']);
    }

    public function testBlocksOfOtherDefinitions(): void
    {
        $component = $this->blockHandler->loadBlock(208, Status::Published);
        self::assertSame('ibexa_component_hero', $component->definitionIdentifier);
        self::assertSame('hero_style_1', $component->viewType);
        self::assertSame(205, $component->parameters['en_GB']['content']);

        $gallery = $this->blockHandler->loadBlock(210, Status::Published);
        self::assertSame('gallery', $gallery->definitionIdentifier);
        self::assertSame('thumb_gallery', $gallery->viewType);

        // The number of columns is not one of the options, for which the platform would have no template
        $highlight = $this->blockHandler->loadBlock(212, Status::Published);
        self::assertSame('list', $highlight->definitionIdentifier);
        self::assertSame('list', $highlight->viewType);
        self::assertSame(1, $highlight->parameters['en_GB']['number_of_columns']);

        // Unknown view types are replaced
        $list = $this->blockHandler->loadBlock(206, Status::Published);
        self::assertSame('list', $list->viewType);
        self::assertSame('standard', $list->itemViewType);

        // A block without a counterpart keeps its data
        $image = $this->blockHandler->loadBlock(209, Status::Published);
        self::assertSame('image', $image->definitionIdentifier);
        self::assertSame(['de_DE' => ['image_url' => '/var/image.png'], 'en_GB' => ['image_url' => '/var/image.png']], $image->parameters);

        // A gallery of any kind can have the view type of another one
        $this->databaseConnection->update('explayouts_block', ['view_type' => 'slider'], ['id' => 210]);
        self::assertSame('slider', $this->blockHandler->loadBlock(210, Status::Published)->viewType);
    }

    public function testBlockIsFoundByItsUuidInBothStatuses(): void
    {
        $uuid = Uuid::fromString('d0000000-0000-4000-8000-000000000201');

        self::assertSame(201, $this->blockHandler->loadBlock($uuid, Status::Published)->id);
        self::assertSame(301, $this->blockHandler->loadBlock($uuid, Status::Draft)->id);

        $generatedUuid = $this->blockHandler->loadBlock(205, Status::Published)->uuid;
        self::assertSame(205, $this->blockHandler->loadBlock(Uuid::fromString($generatedUuid), Status::Published)->id);
    }

    public function testBlockWhichDoesNotExist(): void
    {
        self::assertTrue($this->blockHandler->blockExists(201, Status::Published));
        self::assertFalse($this->blockHandler->blockExists(201, Status::Draft));
        self::assertFalse($this->blockHandler->blockExists(201, Status::Archived));
        // The row without a definition, and a block of an administration layout
        self::assertFalse($this->blockHandler->blockExists(200, Status::Published));
        self::assertFalse($this->blockHandler->blockExists(501, Status::Published));

        $this->expectException(NotFoundException::class);
        $this->blockHandler->loadBlock(999, Status::Published);
    }

    public function testWritesAreRefused(): void
    {
        $supportedMethods = [
            'createBlock',
            'createBlockTranslation',
            'updateBlock',
            'updateBlockTranslation',
            'setMainTranslation',
            'copyBlock',
            'moveBlock',
            'moveBlockToPosition',
            'restoreBlock',
            'deleteBlock',
        ];

        self::assertSame(4, $this->assertAllWritesAreRefused($this->blockHandler, $supportedMethods));
    }

    /**
     * @param \Netgen\Layouts\Persistence\Values\Block\Block[] $blocks
     *
     * @return int[]
     */
    private function getIds(array $blocks): array
    {
        return array_map(static fn (Block $block): int => $block->id, $blocks);
    }
}
