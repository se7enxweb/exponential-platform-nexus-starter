<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential;

use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\LayoutTypeFilter;
use Netgen\Layouts\Persistence\Exponential\RowCache;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;

use function array_column;
use function array_map;
use function array_reverse;
use function count;
use function serialize;

#[CoversClass(Gateway::class)]
#[CoversClass(RowCache::class)]
final class GatewayTest extends TestCase
{
    use TestCaseTrait;

    private RequestStack $requestStack;

    private Gateway $plainGateway;

    protected function setUp(): void
    {
        $this->createExponentialDatabase();

        $this->plainGateway = $this->gateway;
        $this->requestStack = new RequestStack();
        $this->gateway = new Gateway($this->databaseConnection, new LayoutTypeFilter(['admin_', 'mail_']), $this->requestStack);
    }

    protected function tearDown(): void
    {
        $this->closeExponentialDatabase();
    }

    #[DataProvider('orderDataProvider')]
    public function testKeptRowsAreTheSameAsTheStoredOnes(bool $reverse): void
    {
        $calls = $this->getCalls();
        $calls = $reverse ? array_reverse($calls) : $calls;

        $expected = array_map(fn (callable $call) => $call($this->plainGateway), $calls);

        $this->requestStack->push(Request::create('/'));

        // The second time, all rows are already there
        for ($i = 0; $i < 2; ++$i) {
            foreach ($calls as $index => $call) {
                self::assertSame($expected[$index], $call($this->gateway), 'Call ' . $index);
            }
        }
    }

    /**
     * @return iterable<mixed>
     */
    public static function orderDataProvider(): iterable
    {
        yield [false];

        yield [true];
    }

    public function testRowsOfAllKnownBlocksAreReadTogether(): void
    {
        $this->requestStack->push(Request::create('/'));

        $zoneIds = array_map('intval', array_column($this->gateway->loadZones(2, Gateway::STATUS_PUBLISHED), 'id'));

        $blockIds = [];
        foreach ($zoneIds as $zoneId) {
            foreach ($this->gateway->loadZoneBlocks([$zoneId], Gateway::STATUS_PUBLISHED) as $row) {
                $blockIds[] = (int) $row['id'];
            }
        }

        self::assertGreaterThan(1, count($blockIds));

        $expected = $this->plainGateway->loadBlockParameters($blockIds);
        $this->gateway->loadBlockParameters([$blockIds[0]]);

        // Rows of other blocks can not be read again
        $this->databaseConnection->executeStatement('DELETE FROM explayouts_block_parameter');

        self::assertNotSame([], $expected);
        self::assertSame($expected, $this->gateway->loadBlockParameters($blockIds));
    }

    #[DataProvider('nextRequestDataProvider')]
    public function testRowsAreNotKeptForTheNextRequest(?string $nextMethod): void
    {
        $this->requestStack->push(Request::create('/'));
        self::assertNotSame('Changed', $this->loadLayoutName());

        $this->databaseConnection->executeStatement("UPDATE explayouts_layout SET name = 'Changed' WHERE id = 2");
        self::assertNotSame('Changed', $this->loadLayoutName());

        // A subrequest belongs to the same page
        $this->requestStack->push(Request::create('/sub'));
        self::assertNotSame('Changed', $this->loadLayoutName());
        $this->requestStack->pop();

        $this->requestStack->pop();
        if ($nextMethod !== null) {
            $this->requestStack->push(Request::create('/', $nextMethod));
        }

        self::assertSame('Changed', $this->loadLayoutName());
    }

    /**
     * @return iterable<mixed>
     */
    public static function nextRequestDataProvider(): iterable
    {
        yield ['GET'];

        yield ['POST'];

        yield [null];
    }

    public function testRowsAreNotKeptAfterReset(): void
    {
        $this->requestStack->push(Request::create('/'));
        $this->loadLayoutName();
        $this->databaseConnection->executeStatement("UPDATE explayouts_layout SET name = 'Changed' WHERE id = 2");
        $this->gateway->reset();

        self::assertSame('Changed', $this->loadLayoutName());
    }

    #[DataProvider('uncachedRequestDataProvider')]
    public function testRowsAreNotKeptIfTheDataCanChange(?string $method): void
    {
        if ($method !== null) {
            $this->requestStack->push(Request::create('/', $method));
        }

        $this->loadLayoutName();
        $this->databaseConnection->executeStatement("UPDATE explayouts_layout SET name = 'Changed' WHERE id = 2");

        self::assertSame('Changed', $this->loadLayoutName());
    }

    /**
     * @return iterable<mixed>
     */
    public static function uncachedRequestDataProvider(): iterable
    {
        yield [null];

        yield ['POST'];

        yield ['DELETE'];
    }

    public function testHandlersReadTheSameValuesInRequest(): void
    {
        $loadBlocks = function (): array {
            $blocks = [];
            foreach ($this->createLayoutHandler()->loadAllLayouts() as $layout) {
                foreach ($this->createBlockHandler()->loadLayoutBlocks($layout) as $block) {
                    $blocks[] = [$block, $this->createCollectionHandler()->loadCollections($block)];
                }
            }

            return $blocks;
        };

        $expected = $loadBlocks();
        $this->requestStack->push(Request::create('/'));

        self::assertNotSame([], $expected);
        self::assertSame(serialize($expected), serialize($loadBlocks()));
    }

    private function loadLayoutName(): string
    {
        return $this->gateway->loadLayout(2)['name'] ?? '';
    }

    /**
     * @return array<int, callable(\Netgen\Layouts\Persistence\Exponential\Gateway): mixed>
     */
    private function getCalls(): array
    {
        $ids = [];
        foreach (['layout', 'zone', 'block', 'collection', 'collection_item', 'collection_query'] as $table) {
            $ids[$table] = array_map('intval', $this->databaseConnection->fetchFirstColumn('SELECT id FROM explayouts_' . $table . ' ORDER BY id ASC'));
            $ids[$table][] = 99999;
        }

        $calls = [static fn (Gateway $gateway) => $gateway->loadLayouts()];

        foreach ([Gateway::STATUS_PUBLISHED, Gateway::STATUS_DRAFT] as $status) {
            foreach ($ids['layout'] as $id) {
                $calls[] = static fn (Gateway $gateway) => $gateway->loadLayout($id);
                $calls[] = static fn (Gateway $gateway) => $gateway->loadZones($id, $status);
                $calls[] = static fn (Gateway $gateway) => $gateway->loadLayoutZone($id, 'main', $status);
            }

            foreach ($ids['zone'] as $id) {
                $calls[] = static fn (Gateway $gateway) => $gateway->loadZone($id);
                $calls[] = static fn (Gateway $gateway) => $gateway->loadZoneBlocks([$id], $status);
            }

            $calls[] = static fn (Gateway $gateway) => $gateway->loadZoneBlocks($ids['zone'], $status);

            foreach ($ids['block'] as $id) {
                $calls[] = static fn (Gateway $gateway) => $gateway->loadBlock($id, $status);
                $calls[] = static fn (Gateway $gateway) => $gateway->loadChildBlocks($id, $status);
            }
        }

        foreach ($ids['block'] as $id) {
            $calls[] = static fn (Gateway $gateway) => $gateway->loadBlockParameters([$id]);
            $calls[] = static fn (Gateway $gateway) => $gateway->loadBlockTranslations([$id]);
            $calls[] = static fn (Gateway $gateway) => $gateway->loadBlockCollection($id);
        }

        foreach ($ids['collection'] as $id) {
            $calls[] = static fn (Gateway $gateway) => $gateway->loadCollection($id);
            $calls[] = static fn (Gateway $gateway) => $gateway->loadCollectionItems($id);
            $calls[] = static fn (Gateway $gateway) => $gateway->loadCollectionQuery($id);
        }

        $calls[] = static fn (Gateway $gateway) => $gateway->loadBlockParameters($ids['block']);
        $calls[] = static fn (Gateway $gateway) => $gateway->loadBlockTranslations($ids['block']);

        return $calls;
    }
}
