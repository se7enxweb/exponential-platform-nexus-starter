<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Block\BlockDefinition\Handler;

use Netgen\Layouts\API\Values\Block\Block;
use Netgen\Layouts\Block\BlockDefinition\Handler\ExponentialBlockHandler;
use Netgen\Layouts\Block\DynamicParameters;
use Netgen\Layouts\Exception\Item\ItemException;
use Netgen\Layouts\Item\CmsItem;
use Netgen\Layouts\Item\CmsItemLoaderInterface;
use Netgen\Layouts\Parameters\Parameter;
use Netgen\Layouts\Parameters\ParameterList;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

use function array_map;

#[CoversClass(ExponentialBlockHandler::class)]
final class ExponentialBlockHandlerTest extends TestCase
{
    #[DataProvider('addressDataProvider')]
    public function testAddress(string $address, string $expected): void
    {
        self::assertSame($expected, $this->getDynamicParameters(['link_url' => $address])['link']);
        self::assertSame($expected, $this->getDynamicParameters(['link' => $address])['link']);
        self::assertSame($expected, $this->getDynamicParameters(['image_url' => $address])['image']);
    }

    /**
     * @return iterable<mixed>
     */
    public static function addressDataProvider(): iterable
    {
        yield ['', ''];

        yield ['https://example.com/a:b', 'https://example.com/a:b'];

        yield ['MAILTO:info@example.com', 'MAILTO:info@example.com'];

        yield ['/news', '/news'];

        yield ['news/a:b', '/news/a:b'];

        yield ['#top', '#top'];

        yield ['javascript:alert(1)', ''];

        yield ["java\tscript:alert(1)", ''];

        yield [' JavaScript:alert(1)', ''];

        yield ['data:text/html,x', ''];
    }

    public function testEntries(): void
    {
        self::assertSame(
            [
                ['title' => 'One', 'text' => 'a|b'],
                ['title' => 'Two', 'text' => ''],
            ],
            $this->getDynamicParameters(['items' => "One | a|b\r\n\n|\nTwo"])['entries'],
        );

        self::assertSame([], $this->getDynamicParameters(['items' => null])['entries']);
    }

    public function testItem(): void
    {
        $item = CmsItem::fromArray(['value' => 42]);
        $itemLoader = self::createStub(CmsItemLoaderInterface::class);
        $itemLoader->method('load')->willReturnCallback(
            static function (int|string $id, string $valueType) use ($item): CmsItem {
                if ($id !== 42 || $valueType !== 'ibexa_location') {
                    throw ItemException::noValueType($valueType);
                }

                return $item;
            },
        );

        self::assertSame($item, $this->getDynamicParameters(['node_id' => 42], $itemLoader)['item']);
        self::assertSame($item, $this->getDynamicParameters(['image_node' => '42'], $itemLoader)['item']);
        self::assertNull($this->getDynamicParameters(['node_id' => 43], $itemLoader)['item']);
        self::assertNull($this->getDynamicParameters(['node_id' => null], $itemLoader)['item']);
    }

    /**
     * @param array<string, mixed> $values
     */
    private function getDynamicParameters(array $values, ?CmsItemLoaderInterface $itemLoader = null): DynamicParameters
    {
        $handler = new ExponentialBlockHandler($itemLoader ?? self::createStub(CmsItemLoaderInterface::class), 'card');
        $parameters = new DynamicParameters();
        $handler->getDynamicParameters(
            $parameters,
            Block::fromArray(['parameters' => new ParameterList(array_map(static fn ($value): Parameter => Parameter::fromArray(['value' => $value]), $values))]),
        );

        return $parameters;
    }
}
