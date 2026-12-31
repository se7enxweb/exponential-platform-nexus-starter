<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Core\Service\Exponential;

use Netgen\Layouts\API\Values\Block\BlockUpdateStruct;
use Netgen\Layouts\API\Values\Layout\Layout;
use Netgen\Layouts\API\Values\Status;
use Netgen\Layouts\Block\NullBlockDefinition;
use Netgen\Layouts\Exception\BadStateException;
use Netgen\Layouts\Exception\NotFoundException;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Layout\Type\LayoutType;
use Netgen\Layouts\Layout\Type\Zone;
use Netgen\Layouts\Parameters\Value\LinkValue;
use Netgen\Layouts\Persistence\Doctrine\TransactionHandler;
use Netgen\Layouts\Persistence\Exponential\Handler\LayoutHandler;
use Netgen\Layouts\Persistence\Exponential\LayoutWriter;
use Netgen\Layouts\Persistence\Exponential\UuidFactory;
use Netgen\Layouts\Persistence\TransactionHandlerInterface;
use Netgen\Layouts\Persistence\Values\Status as PersistenceStatus;
use Netgen\Layouts\Tests\Core\CoreTestCase;
use Netgen\Layouts\Tests\Persistence\Exponential\TestCaseTrait;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Component\Uid\Uuid;
use Throwable;

use function array_column;
use function array_combine;
use function array_diff_key;
use function array_filter;
use function array_flip;
use function array_intersect;
use function array_intersect_key;
use function array_keys;
use function array_map;
use function array_unique;
use function in_array;
use function ksort;
use function str_replace;
use function time;

/**
 * Edits the layouts stored by Exponential through the services of the platform and checks the rows.
 */
#[CoversClass(LayoutHandler::class)]
#[CoversClass(LayoutWriter::class)]
final class LayoutEditingTest extends CoreTestCase
{
    use RegistriesTrait;
    use TestCaseTrait {
        createLayoutHandler as protected;
        createBlockHandler as protected;
        createCollectionHandler as protected;
        createLayoutResolverHandler as protected;
    }

    private const string LANDING_PAGE_UUID = 'bbbbbbbb-2222-5222-8000-2222222222bb';

    private const string SHARED_UUID = 'aaaaaaaa-1111-5111-8000-1111111111aa';

    private const string UNFINISHED_UUID = 'cccccccc-3333-5333-8000-3333333333cc';

    private const string TITLE_UUID = 'd0000000-0000-4000-8000-000000000201';

    protected function setUp(): void
    {
        $this->createExponentialDatabase();

        parent::setUp();
    }

    protected function tearDown(): void
    {
        $this->closeExponentialDatabase();
    }

    public function testCreateDraft(): void
    {
        $before = $this->loadAllRows();
        $draft = $this->createDraft();
        $after = $this->loadAllRows();

        self::assertTrue($draft->isDraft);
        self::assertSame(self::LANDING_PAGE_UUID, $draft->id->toString());

        $draftId = $this->getRowId($after, 'bbbbbbbb2222522280002222222222bb', '1');
        self::assertNotSame(3, $draftId);

        // Everything else stays as it was, except that the blocks which are edited now have the UUID which their draft has
        self::assertSame($this->getOtherRows($before, [3], [2]), $this->getOtherRows($after, [$draftId], [2]));
        self::assertSame($this->withoutUuids($this->getLayoutRows($before, 2)), $this->withoutUuids($this->getLayoutRows($after, 2)));

        $publishedContent = $this->getContent($after, 2);
        self::assertSame($publishedContent, $this->getContent($after, $draftId));
        self::assertCount(12, $publishedContent['explayouts_block']);
        self::assertCount(2, $publishedContent['explayouts_collection_query']);
        self::assertNotContains('', array_column($publishedContent['explayouts_block'], 'uuid'));

        $draftBlockIds = array_keys($this->getLayoutRows($after, $draftId)['explayouts_block']);
        self::assertSame([], array_intersect_key(array_flip($draftBlockIds), $before['explayouts_block']));
    }

    public function testChangeAndPublish(): void
    {
        $before = $this->loadAllRows();
        $this->createDraft();

        $block = $this->blockService->loadBlockDraft(Uuid::fromString(self::TITLE_UUID));
        $struct = $this->blockService->newBlockUpdateStruct('en_GB', $block);
        $struct->name = 'New name';
        $struct->setParameterValue('title', 'Größer <b>&</b> "besser" 日本');
        $struct->setParameterValue('tag', 'h3');
        $struct->setParameterValue('set_container', false);
        $struct->setParameterValue(
            'link',
            LinkValue::fromArray(['linkType' => 'internal', 'link' => 'ibexa-location://183', 'linkSuffix' => '#top', 'newWindow' => true]),
        );

        $updatedBlock = $this->blockService->updateBlock($block, $struct);
        self::assertSame('New name', $updatedBlock->name);
        self::assertSame('Größer <b>&</b> "besser" 日本', $updatedBlock->getParameter('title')->value);

        // Nothing is visible before the layout is published
        self::assertSame(
            $this->withoutUuids($this->getLayoutRows($before, 2)),
            $this->withoutUuids($this->getLayoutRows($this->loadAllRows(), 2)),
        );

        $published = $this->layoutService->publishLayout($this->layoutService->loadLayoutDraft(Uuid::fromString(self::LANDING_PAGE_UUID)));
        $after = $this->loadAllRows();

        self::assertTrue($published->isPublished);
        self::assertFalse($this->layoutService->layoutExists(Uuid::fromString(self::LANDING_PAGE_UUID), Status::Draft));

        // Rules and linked zones find the layout under the same ID, and other layouts are the same row by row
        self::assertSame($before['explayouts_rule'], $after['explayouts_rule']);
        self::assertSame($before['explayouts_rule_target'], $after['explayouts_rule_target']);
        self::assertSame($before['explayouts_rule_condition'], $after['explayouts_rule_condition']);
        self::assertSame($this->getOtherRows($before, [2, 3]), $this->getOtherRows($after, [2]));

        self::assertSame(
            array_diff_key($before['explayouts_layout'][2], ['modified' => true]),
            array_diff_key($after['explayouts_layout'][2], ['modified' => true]),
        );
        self::assertGreaterThan($before['explayouts_layout'][2]['modified'], $after['explayouts_layout'][2]['modified']);

        // Only the changed values differ from what was there before
        $expected = $this->getContent($before, 2);
        $actual = $this->getContent($after, 2);

        foreach ($expected['explayouts_block'] as $path => $row) {
            $expected['explayouts_block'][$path]['uuid'] = $row['uuid'] !== '' ? $row['uuid'] : $actual['explayouts_block'][$path]['uuid'];
        }

        $path = $this->getPath($expected, 'Block 201');
        $expected['explayouts_block'][$path]['name'] = 'New name';
        $expected['explayouts_block_parameter'][$path] = [
            'link' => 'ezlocation://183',
            'link:link_suffix' => '#top',
            'link:link_type' => 'internal',
            'link:new_window' => '1',
            'set_container' => '0',
            'tag' => 'h3',
            'title' => 'Größer <b>&</b> "besser" 日本',
        ] + $expected['explayouts_block_parameter'][$path];
        ksort($expected['explayouts_block_parameter'][$path]);

        self::assertSame($expected, $actual);

        $publishedBlock = $this->blockService->loadBlock(Uuid::fromString(self::TITLE_UUID));
        self::assertSame('ibexa-location://183', $publishedBlock->getParameter('link')->value->link);
        self::assertSame('Neueste Nachrichten', $this->blockService->loadBlock(Uuid::fromString(self::TITLE_UUID), ['de_DE'], false)->getParameter('title')->value);
    }

    public function testSavingWithoutChangesWritesNothing(): void
    {
        $this->createDraft();
        $before = $this->loadAllRows();

        $count = 0;
        foreach ($this->loadDraftBlocks() as $block) {
            // The services refuse to save a block whose definition is not known
            if ($block->definition instanceof NullBlockDefinition) {
                continue;
            }

            foreach ($block->availableLocales as $locale) {
                $localeBlock = $this->blockService->loadBlockDraft($block->id, [$locale], false);
                $this->blockService->updateBlock($localeBlock, $this->blockService->newBlockUpdateStruct($locale, $localeBlock));
                ++$count;
            }
        }

        self::assertGreaterThan(10, $count);
        self::assertSame($before, $this->loadAllRows());
    }

    public function testTranslationOfUntranslatableParameterIsKept(): void
    {
        $this->databaseConnection->insert(
            'explayouts_block_parameter_translation',
            ['block_id' => 201, 'name' => 'css_class', 'language_code' => 'ger-DE', 'value' => 'german'],
        );

        $this->createDraft();
        $block = $this->blockService->loadBlockDraft(Uuid::fromString(self::TITLE_UUID));
        $struct = $this->blockService->newBlockUpdateStruct('en_GB', $block);
        $struct->setParameterValue('css_class', 'english');
        $this->blockService->updateBlock($block, $struct);

        $rows = $this->loadAllRows();
        $draftId = $this->getRowId($rows, 'bbbbbbbb2222522280002222222222bb', '1');
        $path = $this->getPath($this->getContent($rows, $draftId), 'Block 201');

        self::assertSame('english', $this->getContent($rows, $draftId)['explayouts_block_parameter'][$path]['css_class']);
        self::assertSame(
            $this->getContent($rows, 2)['explayouts_block_parameter_translation'],
            $this->getContent($rows, $draftId)['explayouts_block_parameter_translation'],
        );
    }

    public function testDiscardDraft(): void
    {
        $this->createDraft();
        $draft = $this->layoutService->loadLayoutDraft(Uuid::fromString(self::LANDING_PAGE_UUID));
        $block = $this->blockService->loadBlockDraft(Uuid::fromString(self::TITLE_UUID));
        $struct = $this->blockService->newBlockUpdateStruct('en_GB', $block);
        $struct->setParameterValue('title', 'Never seen');
        $this->blockService->updateBlock($block, $struct);

        $published = $this->getLayoutRows($this->loadAllRows(), 2);
        $this->layoutService->discardDraft($draft);
        $after = $this->loadAllRows();

        self::assertSame($published, $this->getLayoutRows($after, 2));

        // There are no rows left behind
        $this->createExponentialDatabase();
        $fresh = $this->loadAllRows();
        self::assertSame($this->withoutUuids($this->getOtherRows($fresh, [3])), $this->withoutUuids($this->getOtherRows($after, [])));
    }

    public function testRenameLayout(): void
    {
        $draft = $this->createDraft();
        $struct = $this->layoutService->newLayoutUpdateStruct($draft);
        $struct->name = 'Start page';

        self::assertSame('Start page', $this->layoutService->updateLayout($draft, $struct)->name);
        self::assertSame('Landing page', $this->loadAllRows()['explayouts_layout'][2]['name']);

        $this->layoutService->publishLayout($this->layoutService->loadLayoutDraft($draft->id));
        self::assertSame('Start page', $this->loadAllRows()['explayouts_layout'][2]['name']);
    }

    public function testPublishSharedLayoutKeepsTheLinksToIt(): void
    {
        $layout = $this->layoutService->loadLayout(Uuid::fromString(self::SHARED_UUID));
        $before = $this->loadAllRows();

        $this->layoutService->publishLayout($this->layoutService->createDraft($layout));
        $after = $this->loadAllRows();

        self::assertSame($this->getOtherRows($before, [1]), $this->getOtherRows($after, [1]));
        self::assertSame(
            ['1', 'header'],
            [
                $after['explayouts_zone'][20]['linked_layout_id'],
                $this->getContent($after, 1)['explayouts_zone']['footer']['linked_zone_identifier'],
            ],
        );
        self::assertSame($this->withoutUuids($this->getContent($before, 1)), $this->withoutUuids($this->getContent($after, 1)));
    }

    public function testPublishLayoutForTheFirstTime(): void
    {
        $before = $this->loadAllRows();
        $published = $this->layoutService->publishLayout($this->layoutService->loadLayoutDraft(Uuid::fromString(self::UNFINISHED_UUID)));
        $after = $this->loadAllRows();

        self::assertTrue($published->isPublished);
        self::assertSame('2', $after['explayouts_layout'][6]['status']);
        self::assertSame('2', $after['explayouts_zone'][60]['status']);
        self::assertSame($this->getOtherRows($before, [6]), $this->getOtherRows($after, [6]));
    }

    /**
     * @param callable(\Netgen\Layouts\API\Values\Block\BlockUpdateStruct): void $change
     */
    #[DataProvider('refusedBlockChangeDataProvider')]
    public function testBlockChangeIsRefused(callable $change, string $locale, string $message): void
    {
        $this->createDraft();
        $before = $this->loadAllRows();

        $block = $this->blockService->loadBlockDraft(Uuid::fromString(self::TITLE_UUID), [$locale], false);
        $struct = $this->blockService->newBlockUpdateStruct($locale, $block);
        $struct->setParameterValue('css_class', $block->getParameter('css_class')->value);
        $change($struct);

        $this->assertRefused(fn () => $this->blockService->updateBlock($block, $struct), $message, $before);
    }

    /**
     * @return iterable<string, array{callable, string, string}>
     */
    public static function refusedBlockChangeDataProvider(): iterable
    {
        yield 'availability' => [
            static function (BlockUpdateStruct $struct): void {
                // The parameter is written first and has to be rolled back
                $struct->setParameterValue('title', 'New title');
                $struct->isAlwaysAvailable = false;
            },
            'en_GB',
            'availability of translations',
        ];

        yield 'parameter which has no translation in Exponential' => [
            static function (BlockUpdateStruct $struct): void {
                $struct->setParameterValue('link', LinkValue::fromArray(['linkType' => 'url', 'link' => 'https://example.com']));
            },
            'de_DE',
            '"link" is the same in all languages',
        ];

        yield 'link which would be read differently' => [
            static function (BlockUpdateStruct $struct): void {
                $struct->setParameterValue('link', LinkValue::fromArray(['linkType' => 'internal', 'link' => 'ibexa-content://301']));
            },
            'en_GB',
            '"link" cannot be stored without changing it',
        ];
    }

    public function testRestoreFromArchiveIsNotPossible(): void
    {
        $this->expectException(NotFoundException::class);
        $this->layoutService->loadLayoutArchive(Uuid::fromString(self::LANDING_PAGE_UUID));
    }

    public function testPublishIsRefusedWhenMappingWaitsForTheLayout(): void
    {
        $layout = $this->layoutService->loadLayout(Uuid::fromString(UuidFactory::createForLayout('home')));
        $draft = $this->layoutService->createDraft($layout);

        $this->assertRefused(fn () => $this->layoutService->publishLayout($draft), 'mapping 3 is waiting', $this->loadAllRows());
    }

    public function testExponentialActivatesTheMappingWhichWaitsForTheLayout(): void
    {
        $this->databaseConnection->insert('ezsite_data', ['name' => 'explayouts_server_sync', 'value' => '1']);

        $this->layoutService->publishLayout(
            $this->layoutService->createDraft($this->layoutService->loadLayout(Uuid::fromString(UuidFactory::createForLayout('home')))),
        );

        self::assertSame(
            [['explayouts_change', ''], ['explayouts_once', '{"identifier":"home"}']],
            $this->databaseConnection->executeQuery('SELECT action, param FROM ezpending_actions ORDER BY id ASC')->fetchAllNumeric(),
        );

        // The mapping is left to Exponential, which did not do it for too long here
        self::assertSame('0', $this->loadAllRows()['explayouts_rule'][3]['enabled']);
        $this->databaseConnection->executeStatement('UPDATE ezpending_actions SET created = created - 1000');

        $draft = $this->layoutService->createDraft($this->layoutService->loadLayout(Uuid::fromString(UuidFactory::createForLayout('home'))));
        $this->assertRefused(fn () => $this->layoutService->publishLayout($draft), 'did not react', $this->loadAllRows());
    }

    public function testDiscardDeletesLayoutWhichWasNeverPublished(): void
    {
        $this->databaseConnection->update('explayouts_rule', ['activate_with_layout' => 'cccccccc3333533380003333333333cc'], ['id' => 8]);
        $before = $this->loadAllRows();

        $this->layoutService->discardDraft($this->layoutService->loadLayoutDraft(Uuid::fromString(self::UNFINISHED_UUID)));

        $after = $this->loadAllRows();
        $expected = $this->getOtherRows($before, [6]);
        $expected['explayouts_rule'][8]['activate_with_layout'] = '';
        self::assertSame($expected, $after);
        self::assertArrayNotHasKey(6, $after['explayouts_layout']);

        // Mappings which wait for other layouts still do
        self::assertSame('home', $after['explayouts_rule'][3]['activate_with_layout']);
    }

    public function testPublishedLayoutIsNotDeleted(): void
    {
        $layout = $this->layoutService->loadLayout(Uuid::fromString(self::LANDING_PAGE_UUID));

        $this->assertRefused(fn () => $this->layoutService->deleteLayout($layout), 'used by mappings', $this->loadAllRows());
    }

    public function testLinkZone(): void
    {
        $draft = $this->createDraft();
        $before = $this->loadAllRows();
        $shared = $this->layoutService->loadLayout(Uuid::fromString(self::SHARED_UUID));

        $this->layoutService->linkZone($draft->getZone('main'), $shared->getZone('header'));

        $draftId = $this->getRowId($before, 'bbbbbbbb2222522280002222222222bb', '1');
        $after = $this->loadAllRows();
        self::assertSame(['1', 'header'], $this->getLink($after, $draftId, 'main'));

        // The blocks of the zone stay and are shown again without the link
        self::assertSame($before['explayouts_block'], $after['explayouts_block']);

        $zone = $this->layoutService->loadLayoutDraft($draft->id)->getZone('main');
        self::assertTrue($zone->hasLinkedZone);
        self::assertSame('header', $zone->linkedZone !== null ? $zone->linkedZone->identifier : null);

        $this->layoutService->unlinkZone($zone);
        self::assertSame($before, $this->loadAllRows());
        self::assertSame([null, null], $this->getLink($this->loadAllRows(), $draftId, 'main'));

        // What is linked in the draft is linked in the published layout
        $this->layoutService->linkZone($this->layoutService->loadLayoutDraft($draft->id)->getZone('main'), $shared->getZone('main'));
        $this->layoutService->publishLayout($this->layoutService->loadLayoutDraft($draft->id));
        self::assertSame(['1', 'main'], $this->getLink($this->loadAllRows(), 2, 'main'));
    }

    public function testLinkOfZonesShownTogetherIsRefused(): void
    {
        // The zones "left", "main" and "right" of this layout are all shown in the main zone
        $draft = $this->layoutService->createDraft($this->layoutService->loadLayout(Uuid::fromString(UuidFactory::createForLayout('home'))));
        $shared = $this->layoutService->loadLayout(Uuid::fromString(self::SHARED_UUID));

        $this->assertRefused(
            fn () => $this->layoutService->linkZone($draft->getZone('main'), $shared->getZone('header')),
            '(left, main, right)',
            $this->loadAllRows(),
        );

        // Zones have the identifier of Exponential in the row
        $this->layoutService->linkZone($draft->getZone('post_header'), $shared->getZone('header'));
        self::assertSame(['1', 'header'], $this->getLink($this->loadAllRows(), $this->getRowId($this->loadAllRows(), 'home', '1'), 'top'));
    }

    public function testCreateLayout(): void
    {
        $before = $this->loadAllRows();

        $struct = $this->layoutService->newLayoutCreateStruct($this->createLayoutType('layout_2', ['header', 'main', 'footer']), ' My layout ', 'de_DE');
        $struct->isShared = true;
        $layout = $this->layoutService->createLayout($struct);

        self::assertTrue($layout->isDraft);
        self::assertTrue($layout->isShared);
        self::assertSame('My layout', $layout->name);
        self::assertSame('de_DE', $layout->mainLocale);

        $after = $this->loadAllRows();
        $identifier = str_replace('-', '', $layout->id->toString());
        $layoutId = $this->getRowId($after, $identifier, '1');
        $row = $after['explayouts_layout'][$layoutId];
        self::assertSame(
            ['My layout', 'layout_2', '1', '1', 'ger-DE'],
            [$row['name'], $row['layout_type'], $row['status'], $row['shared'], $row['main_language_code']],
        );
        self::assertGreaterThan(time() - 60, (int) $row['created']);
        self::assertSame($before, $this->getOtherRows($after, [$layoutId]));

        $zones = [];
        foreach ($this->getLayoutRows($after, $layoutId)['explayouts_zone'] as $zoneRow) {
            $zones[] = [$zoneRow['identifier'], $zoneRow['position'], $zoneRow['status'], $zoneRow['linked_layout_id'], $zoneRow['linked_zone_identifier']];
        }

        self::assertSame([['header', '0', '1', null, null], ['main', '1', '1', null, null], ['footer', '2', '1', null, null]], $zones);

        // It can be published like the ones made in Exponential
        self::assertTrue($this->layoutService->publishLayout($layout)->isPublished);
        self::assertSame('2', $this->loadAllRows()['explayouts_layout'][$layoutId]['status']);
    }

    public function testCreateLayoutWithGivenUuid(): void
    {
        $struct = $this->layoutService->newLayoutCreateStruct($this->layoutTypeRegistry->getLayoutType('layout_2'), 'My layout', 'en_GB');
        $struct->uuid = Uuid::fromString('eeeeeeee-1111-4111-8111-eeeeeeeeeeee');

        self::assertSame('eeeeeeee-1111-4111-8111-eeeeeeeeeeee', $this->layoutService->createLayout($struct)->id->toString());

        $struct->name = 'Another one';
        $this->expectException(BadStateException::class);
        $this->layoutService->createLayout($struct);
    }

    public function testLayoutsWhichExponentialCannotHoldAreNotCreated(): void
    {
        $before = $this->loadAllRows();
        $type = $this->createLayoutType('layout_2', ['main']);

        $struct = $this->layoutService->newLayoutCreateStruct($type, 'My layout', 'fr_FR');
        $this->assertRefused(fn () => $this->layoutService->createLayout($struct), 'language "fr_FR"', $before);

        $struct = $this->layoutService->newLayoutCreateStruct($type, 'My layout', 'en_GB');
        $struct->description = 'Some description';
        $this->assertRefused(fn () => $this->layoutService->createLayout($struct), 'description', $before);

        $struct = $this->layoutService->newLayoutCreateStruct($this->createLayoutType('project_type', ['main']), 'My layout', 'en_GB');
        $this->assertRefused(fn () => $this->layoutService->createLayout($struct), 'layout type "project_type"', $before);

        $struct = $this->layoutService->newLayoutCreateStruct($this->createLayoutType('layout_2', ['main', 'aside']), 'My layout', 'en_GB');
        $this->assertRefused(fn () => $this->layoutService->createLayout($struct), 'zone "aside"', $before);
    }

    public function testCopyLayout(): void
    {
        $before = $this->loadAllRows();
        $layout = $this->layoutService->loadLayout(Uuid::fromString(self::LANDING_PAGE_UUID));

        $struct = $this->layoutService->newLayoutCopyStruct($layout);
        $struct->name = 'Second landing page';
        $copy = $this->layoutService->copyLayout($layout, $struct);

        self::assertTrue($copy->isDraft);
        self::assertSame('Second landing page', $copy->name);

        $after = $this->loadAllRows();
        $copyId = $this->getRowId($after, str_replace('-', '', $copy->id->toString()), '1');
        self::assertSame($before, $this->getOtherRows($after, [$copyId]));

        // Everything is copied, and the blocks are new ones
        $copiedUuids = array_column($this->getLayoutRows($after, $copyId)['explayouts_block'], 'uuid');
        self::assertCount(12, array_unique($copiedUuids));
        self::assertSame([], array_intersect($copiedUuids, array_column($before['explayouts_block'], 'uuid')));

        $expected = $this->getContent($before, 2);
        $actual = $this->getContent($after, $copyId);
        foreach ([&$expected, &$actual] as &$content) {
            $content['explayouts_block'] = array_map(static fn (array $row): array => array_diff_key($row, ['uuid' => true]), $content['explayouts_block']);
        }

        unset($content);
        self::assertSame($expected, $actual);

        // The copy of a draft gets the zones which its type has
        $draftCopyStruct = $this->layoutService->newLayoutCopyStruct();
        $draftCopyStruct->name = 'Third landing page';
        $draftCopy = $this->layoutService->copyLayout($this->layoutService->loadLayoutDraft(Uuid::fromString(self::UNFINISHED_UUID)), $draftCopyStruct);
        self::assertSame(['main', 'header', 'post_header', 'pre_footer', 'footer'], $draftCopy->zones->getKeys());
    }

    public function testCopyWithDescriptionOrRepeatedZoneIsRefused(): void
    {
        $layout = $this->layoutService->loadLayout(Uuid::fromString(self::LANDING_PAGE_UUID));
        $struct = $this->layoutService->newLayoutCopyStruct($layout);
        $struct->description = 'Some description';
        $this->assertRefused(fn () => $this->layoutService->copyLayout($layout, $struct), 'description', $this->loadAllRows());

        $struct->description = '';
        $this->databaseConnection->update('explayouts_zone', ['identifier' => 'main'], ['id' => 23]);
        $this->gateway->reset();
        $this->assertRefused(fn () => $this->layoutService->copyLayout($layout, $struct), 'more than once', $this->loadAllRows());
    }

    public function testDescriptionIsRefused(): void
    {
        $draft = $this->createDraft();
        $struct = $this->layoutService->newLayoutUpdateStruct($draft);
        $struct->description = 'Some description';

        $this->assertRefused(fn () => $this->layoutService->updateLayout($draft, $struct), 'description', $this->loadAllRows());
    }

    public function testOtherChangesAreRefused(): void
    {
        $draft = $this->createDraft();
        $block = $this->blockService->loadBlockDraft(Uuid::fromString(self::TITLE_UUID));
        $before = $this->loadAllRows();

        $this->assertRefused(fn () => $this->blockService->disableTranslations($block), 'availability of translations', $before);
        $this->assertRefused(fn () => $this->layoutService->deleteLayout($draft), 'used by mappings', $before);
        $this->assertRefused(fn () => $this->layoutService->setMainTranslation($draft, 'de_DE'), 'setMainTranslation', $before);
    }

    public function testFailureInTheMiddleChangesNothing(): void
    {
        $draft = $this->createDraft();
        $before = $this->loadAllRows();

        // The last thing which is copied
        $this->databaseConnection->executeStatement('ALTER TABLE explayouts_collection_item RENAME TO explayouts_collection_item_moved');

        try {
            $this->layoutService->publishLayout($draft);
            self::fail('The layout was published without its items.');
        } catch (Throwable $e) {
            self::assertStringContainsString('explayouts_collection_item', $e->getMessage());
        } finally {
            $this->databaseConnection->executeStatement('ALTER TABLE explayouts_collection_item_moved RENAME TO explayouts_collection_item');
        }

        self::assertFalse($this->databaseConnection->isTransactionActive());
        self::assertSame($before, $this->loadAllRows());
    }

    protected function createTransactionHandler(): TransactionHandlerInterface
    {
        return new TransactionHandler($this->databaseConnection);
    }

    /**
     * @param string[] $zones
     */
    private function createLayoutType(string $identifier, array $zones): LayoutType
    {
        return LayoutType::fromArray(
            [
                'identifier' => $identifier,
                'isEnabled' => true,
                'zones' => array_map(static fn (string $zone): Zone => Zone::fromArray(['identifier' => $zone]), array_combine($zones, $zones)),
            ],
        );
    }

    /**
     * @param array<string, array<int, array<string, string|null>>> $allRows
     *
     * @return array<int, string|null>
     */
    private function getLink(array $allRows, int $layoutId, string $zone): array
    {
        foreach ($allRows['explayouts_zone'] as $row) {
            if ((int) $row['layout_id'] === $layoutId && $row['identifier'] === $zone) {
                return [$row['linked_layout_id'], $row['linked_zone_identifier']];
            }
        }

        self::fail('The layout does not have the zone.');
    }

    private function createDraft(): Layout
    {
        // The layout has a draft made in Exponential, which is replaced
        return $this->layoutService->createDraft($this->layoutService->loadLayout(Uuid::fromString(self::LANDING_PAGE_UUID)), true);
    }

    /**
     * @return \Netgen\Layouts\API\Values\Block\Block[]
     */
    private function loadDraftBlocks(): array
    {
        $blocks = [];
        foreach ($this->layoutHandler->loadLayoutZones($this->layoutHandler->loadLayout(self::LANDING_PAGE_UUID, PersistenceStatus::Draft)) as $zone) {
            foreach ($this->blockHandler->loadChildBlocks($this->blockHandler->loadBlock($zone->rootBlockId, PersistenceStatus::Draft)) as $block) {
                $blocks[] = $this->blockService->loadBlockDraft(Uuid::fromString($block->uuid));

                foreach ($this->blockHandler->loadChildBlocks($block) as $childBlock) {
                    $blocks[] = $this->blockService->loadBlockDraft(Uuid::fromString($childBlock->uuid));
                }
            }
        }

        return $blocks;
    }

    /**
     * @param array<string, array<int, array<string, string|null>>> $expectedRows
     */
    private function assertRefused(callable $change, string $message, array $expectedRows): void
    {
        try {
            $change();
            self::fail('The change was not refused.');
        } catch (ReadOnlyStorageException $e) {
            self::assertStringContainsString($message, $e->getMessage());
            self::assertStringContainsString('Exponential', $e->getMessage());
        }

        self::assertFalse($this->databaseConnection->isTransactionActive());
        self::assertSame($expectedRows, $this->loadAllRows());
    }

    /**
     * @param array<string, array<int, array<string, string|null>>> $rows
     */
    private function getRowId(array $rows, string $identifier, string $status): int
    {
        foreach ($rows['explayouts_layout'] as $id => $row) {
            if ($row['identifier'] === $identifier && $row['status'] === $status) {
                return $id;
            }
        }

        self::fail('The layout does not exist.');
    }

    /**
     * Returns the rows which belong to the layout, by the name of the table and the ID of the row.
     *
     * @param array<string, array<int, array<string, string|null>>> $rows
     *
     * @return array<string, array<int, array<string, string|null>>>
     */
    private function getLayoutRows(array $rows, int $layoutId): array
    {
        $select = static fn (string $table, string $column, array $ids): array => array_filter(
            $rows[$table],
            static fn (array $row): bool => in_array((int) $row[$column], $ids, true),
        );

        $layoutRows = [
            'explayouts_layout' => $select('explayouts_layout', 'id', [$layoutId]),
            'explayouts_zone' => $select('explayouts_zone', 'layout_id', [$layoutId]),
            'explayouts_block' => $select('explayouts_block', 'layout_id', [$layoutId]),
        ];

        foreach (['explayouts_block_parameter', 'explayouts_block_parameter_translation', 'explayouts_collection'] as $table) {
            $layoutRows[$table] = $select($table, 'block_id', array_keys($layoutRows['explayouts_block']));
        }

        foreach (['explayouts_collection_item', 'explayouts_collection_query'] as $table) {
            $layoutRows[$table] = $select($table, 'collection_id', array_keys($layoutRows['explayouts_collection']));
        }

        return $layoutRows;
    }

    /**
     * Returns the rows which do not belong to any of the layouts.
     *
     * @param array<string, array<int, array<string, string|null>>> $rows
     * @param int[] $layoutIds
     * @param int[] $layoutIdsWithoutUuids Layouts whose blocks are returned without their UUID
     *
     * @return array<string, array<int, array<string, string|null>>>
     */
    private function getOtherRows(array $rows, array $layoutIds, array $layoutIdsWithoutUuids = []): array
    {
        foreach ($layoutIds as $layoutId) {
            foreach ($this->getLayoutRows($rows, $layoutId) as $table => $layoutRows) {
                $rows[$table] = array_diff_key($rows[$table], $layoutRows);
            }
        }

        foreach ($rows['explayouts_block'] as $id => $row) {
            if (in_array((int) $row['layout_id'], $layoutIdsWithoutUuids, true)) {
                unset($rows['explayouts_block'][$id]['uuid']);
            }
        }

        return $rows;
    }

    /**
     * @param array<string, array<int|string, array<string, mixed>>> $rows
     *
     * @return array<string, array<int|string, array<string, mixed>>>
     */
    private function withoutUuids(array $rows): array
    {
        foreach (array_keys($rows['explayouts_block']) as $key) {
            unset($rows['explayouts_block'][$key]['uuid']);
        }

        return $rows;
    }

    /**
     * Returns everything in the layout by its place in the layout, without the IDs and the status, so the content of two
     * layouts can be compared.
     *
     * @param array<string, array<int, array<string, string|null>>> $rows
     *
     * @return array<string, array<string, mixed>>
     */
    private function getContent(array $rows, int $layoutId): array
    {
        $layoutRows = $this->getLayoutRows($rows, $layoutId);
        $strip = static fn (array $row): array => array_diff_key($row, array_flip(['id', 'layout_id', 'zone_id', 'parent_id', 'block_id', 'collection_id', 'status']));

        $status = $layoutRows['explayouts_layout'][$layoutId]['status'];
        $content = [];

        foreach ($layoutRows['explayouts_zone'] as $row) {
            self::assertSame($status, $row['status']);

            // Links without a zone are not links
            if ((int) $row['linked_layout_id'] === 0 || (string) $row['linked_zone_identifier'] === '') {
                $row['linked_layout_id'] = $row['linked_zone_identifier'] = null;
            }

            $content['explayouts_zone'][(string) $row['identifier']] = $strip($row);
        }

        $paths = [];
        $getPath = static function (int $id) use (&$getPath, $layoutRows): string {
            $row = $layoutRows['explayouts_block'][$id];
            $parentId = (int) $row['parent_id'];

            return ($parentId > 0 ?
                $getPath($parentId) . '/' . $row['placeholder'] :
                $layoutRows['explayouts_zone'][(int) $row['zone_id']]['identifier']) . '/' . $row['position'] . '-' . $row['definition_identifier'];
        };

        foreach ($layoutRows['explayouts_block'] as $id => $row) {
            self::assertSame($status, $row['status']);

            $paths[$id] = $getPath($id);
            $row['placeholder'] = (int) $row['parent_id'] > 0 ? $row['placeholder'] : '';
            self::assertArrayNotHasKey($paths[$id], $content['explayouts_block'] ?? []);
            $content['explayouts_block'][$paths[$id]] = $strip($row);
        }

        foreach ($layoutRows['explayouts_block_parameter'] as $row) {
            $content['explayouts_block_parameter'][$paths[(int) $row['block_id']]][(string) $row['name']] = $row['value'];
        }

        foreach ($content['explayouts_block_parameter'] ?? [] as $path => $parameters) {
            ksort($parameters);
            $content['explayouts_block_parameter'][$path] = $parameters;
        }

        foreach ($layoutRows['explayouts_block_parameter_translation'] as $row) {
            $content['explayouts_block_parameter_translation'][$paths[(int) $row['block_id']]][] = $strip($row);
        }

        foreach ($layoutRows['explayouts_collection'] as $row) {
            $content['explayouts_collection'][$paths[(int) $row['block_id']]] = $strip($row);
        }

        foreach (['explayouts_collection_item', 'explayouts_collection_query'] as $table) {
            foreach ($layoutRows[$table] as $row) {
                $blockId = (int) $layoutRows['explayouts_collection'][(int) $row['collection_id']]['block_id'];
                $content[$table][$paths[$blockId]][] = $strip($row);
            }
        }

        foreach ($content as &$tableContent) {
            ksort($tableContent);
        }

        return $content;
    }

    /**
     * @param array<string, array<string, mixed>> $content
     */
    private function getPath(array $content, string $blockName): string
    {
        foreach ($content['explayouts_block'] as $path => $row) {
            if ($row['name'] === $blockName) {
                return $path;
            }
        }

        self::fail('The block does not exist.');
    }
}
