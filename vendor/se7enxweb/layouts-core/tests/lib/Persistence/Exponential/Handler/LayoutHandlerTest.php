<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential\Handler;

use Netgen\Layouts\Exception\NotFoundException;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Persistence\Exponential\Definitions;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\Handler\LayoutHandler;
use Netgen\Layouts\Persistence\Exponential\IdentifierMap;
use Netgen\Layouts\Persistence\Exponential\LayoutLoader;
use Netgen\Layouts\Persistence\Exponential\LayoutTypeFilter;
use Netgen\Layouts\Persistence\Exponential\LocaleMapper;
use Netgen\Layouts\Persistence\Exponential\UuidFactory;
use Netgen\Layouts\Persistence\Handler\LayoutHandlerInterface;
use Netgen\Layouts\Persistence\Values\Layout\Layout;
use Netgen\Layouts\Persistence\Values\Layout\Zone;
use Netgen\Layouts\Persistence\Values\Status;
use Netgen\Layouts\Tests\Persistence\Exponential\ReadOnlyTestTrait;
use Netgen\Layouts\Tests\Persistence\Exponential\TestCaseTrait;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Uuid;

use function array_keys;
use function array_map;
use function array_values;

#[CoversClass(ReadOnlyStorageException::class)]
#[CoversClass(Definitions::class)]
#[CoversClass(Gateway::class)]
#[CoversClass(LayoutHandler::class)]
#[CoversClass(IdentifierMap::class)]
#[CoversClass(LayoutLoader::class)]
#[CoversClass(LayoutTypeFilter::class)]
#[CoversClass(LocaleMapper::class)]
#[CoversClass(UuidFactory::class)]
final class LayoutHandlerTest extends TestCase
{
    use ReadOnlyTestTrait;
    use TestCaseTrait;

    private const string LANDING_PAGE_UUID = 'bbbbbbbb-2222-5222-8000-2222222222bb';

    private const string SHARED_UUID = 'aaaaaaaa-1111-5111-8000-1111111111aa';

    private LayoutHandlerInterface $layoutHandler;

    protected function setUp(): void
    {
        $this->createExponentialDatabase();
        $this->layoutHandler = $this->createLayoutHandler();
    }

    protected function tearDown(): void
    {
        $this->closeExponentialDatabase();
    }

    public function testLoadLayout(): void
    {
        $layout = $this->layoutHandler->loadLayout(2, Status::Published);

        self::assertSame(2, $layout->id);
        self::assertSame(self::LANDING_PAGE_UUID, $layout->uuid);
        self::assertSame('layout_2', $layout->type);
        self::assertSame('Landing page', $layout->name);
        self::assertSame('', $layout->description);
        self::assertSame(1_700_000_002, $layout->modified);
        self::assertSame(Status::Published, $layout->status);
        self::assertFalse($layout->isShared);
        // The layout has no main language, so it is the first language of the site
        self::assertSame('en_GB', $layout->mainLocale);
        self::assertSame(['de_DE', 'en_GB'], $layout->availableLocales);
    }

    public function testDraftAndPublishedLayoutShareTheUuid(): void
    {
        $uuid = Uuid::fromString(self::LANDING_PAGE_UUID);

        self::assertSame(2, $this->layoutHandler->loadLayout($uuid, Status::Published)->id);
        self::assertSame(3, $this->layoutHandler->loadLayout($uuid, Status::Draft)->id);
        self::assertSame(3, $this->layoutHandler->loadLayout(2, Status::Draft)->id);
        self::assertSame(2, $this->layoutHandler->loadLayout(3, Status::Published)->id);
        self::assertTrue($this->layoutHandler->layoutExists($uuid));
        self::assertTrue($this->layoutHandler->layoutExists($uuid, Status::Draft));
        self::assertFalse($this->layoutHandler->layoutExists($uuid, Status::Archived));
    }

    public function testLayoutWhichHasNoUuidInExponential(): void
    {
        $layout = $this->layoutHandler->loadLayout(4, Status::Published);

        self::assertTrue(Uuid::isValid($layout->uuid));
        self::assertSame('de_DE', $layout->mainLocale);
        // There is no "hero" layout type in the platform
        self::assertSame('layout_2', $layout->type);
        self::assertSame(4, $this->layoutHandler->loadLayout(Uuid::fromString($layout->uuid), Status::Published)->id);
    }

    public function testLoadLayoutThrowsNotFoundException(): void
    {
        $this->expectException(NotFoundException::class);

        $this->layoutHandler->loadLayout(999, Status::Published);
    }

    public function testAdministrationLayoutsAreHidden(): void
    {
        self::assertFalse($this->layoutHandler->layoutExists(5));
        self::assertFalse($this->layoutHandler->layoutNameExists('Administration'));
    }

    public function testLayoutLists(): void
    {
        self::assertSame([4, 2], $this->getIds($this->layoutHandler->loadLayouts()));
        self::assertSame(2, $this->layoutHandler->getLayoutsCount());
        self::assertSame([2], $this->getIds($this->layoutHandler->loadLayouts(false, 1, 1)));

        // A draft is only listed when the layout was never published
        self::assertSame([4, 2, 6], $this->getIds($this->layoutHandler->loadLayouts(true)));
        self::assertSame(3, $this->layoutHandler->getLayoutsCount(true));

        self::assertSame([1], $this->getIds($this->layoutHandler->loadSharedLayouts()));
        self::assertSame(1, $this->layoutHandler->getSharedLayoutsCount());

        self::assertSame([1, 4, 2], $this->getIds($this->layoutHandler->loadAllLayouts()));
        self::assertSame(3, $this->layoutHandler->getAllLayoutsCount());
    }

    public function testRelatedLayouts(): void
    {
        $sharedLayout = $this->layoutHandler->loadLayout(1, Status::Published);

        self::assertSame([4, 2], $this->getIds($this->layoutHandler->loadRelatedLayouts($sharedLayout)));
        self::assertSame(2, $this->layoutHandler->getRelatedLayoutsCount($sharedLayout));
    }

    public function testLoadLayoutZones(): void
    {
        $zones = $this->layoutHandler->loadLayoutZones($this->layoutHandler->loadLayout(2, Status::Published));

        self::assertSame(['header', 'post_header', 'main', 'pre_footer', 'footer'], array_keys($zones));
        self::assertSame([-20, -21, -22, -24, -23], array_map(static fn (Zone $zone): int => $zone->rootBlockId, array_values($zones)));

        self::assertSame(self::SHARED_UUID, $zones['header']->linkedLayoutUuid);
        self::assertSame('header', $zones['header']->linkedZoneIdentifier);

        // Half of a link and a link to a layout which does not exist are not links
        self::assertNull($zones['post_header']->linkedLayoutUuid);
        self::assertNull($zones['post_header']->linkedZoneIdentifier);
        self::assertNull($zones['pre_footer']->linkedLayoutUuid);

        // The link leads to the zone at the end of the chain
        self::assertSame(self::SHARED_UUID, $zones['footer']->linkedLayoutUuid);
        self::assertSame('header', $zones['footer']->linkedZoneIdentifier);
    }

    public function testZonesOfUnknownLayoutTypeAreMerged(): void
    {
        $zones = $this->layoutHandler->loadLayoutZones($this->layoutHandler->loadLayout(4, Status::Published));

        self::assertSame(['post_header', 'main'], array_keys($zones));
        self::assertNull($zones['main']->linkedLayoutUuid);
    }

    public function testLoadZone(): void
    {
        self::assertSame(-22, $this->layoutHandler->loadZone(2, Status::Published, 'main')->rootBlockId);

        $this->expectException(NotFoundException::class);
        $this->layoutHandler->loadZone(2, Status::Published, 'unknown');
    }

    public function testLayoutNameExists(): void
    {
        self::assertTrue($this->layoutHandler->layoutNameExists('Landing page'));
        self::assertFalse($this->layoutHandler->layoutNameExists('Unknown'));
        self::assertFalse($this->layoutHandler->layoutNameExists('Home', 4));
        self::assertFalse($this->layoutHandler->layoutNameExists('Landing page', Uuid::fromString(self::LANDING_PAGE_UUID)));
    }

    public function testWritesAreRefused(): void
    {
        self::assertSame(
            4,
            $this->assertAllWritesAreRefused(
                $this->layoutHandler,
                ['createLayout', 'createZone', 'updateZone', 'copyLayout', 'updateLayout', 'createLayoutStatus', 'publishLayout', 'deleteLayout'],
            ),
        );
    }

    /**
     * @param \Netgen\Layouts\Persistence\Values\Layout\Layout[] $layouts
     *
     * @return int[]
     */
    private function getIds(array $layouts): array
    {
        return array_map(static fn (Layout $layout): int => $layout->id, $layouts);
    }
}
