<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential;

use Netgen\Layouts\Block\Registry\BlockDefinitionRegistry;
use Netgen\Layouts\Persistence\Exponential\Definitions;
use Netgen\Layouts\Persistence\Exponential\IdentifierMap;
use Netgen\Layouts\Tests\Stubs\Container;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

#[CoversClass(IdentifierMap::class)]
final class IdentifierMapTest extends TestCase
{
    use TestCaseTrait;

    /**
     * @param array<string, string[]> $viewTypes
     * @param array{string, string, string} $expected
     */
    #[DataProvider('productHighlightDataProvider')]
    public function testProductHighlight(array $viewTypes, string $itemViewType, array $expected): void
    {
        $identifierMap = new IdentifierMap(
            new Definitions(
                new Container(
                    ['block_definition' => new BlockDefinitionRegistry(['list' => $this->createBlockDefinition('list', [], $viewTypes)])],
                ),
            ),
        );

        self::assertSame($expected, $identifierMap->getBlockDefinition('product_highlight', 'product_highlight', $itemViewType));
    }

    public function testStandardBlock(): void
    {
        $standard = ['exponential_card' => $this->createBlockDefinition('exponential_card', [], ['default' => ['standard']])];
        $own = ['card' => $this->createBlockDefinition('card', [], ['big' => ['standard']])];

        self::assertSame(['exponential_card', 'default', 'standard'], $this->createIdentifierMap($standard)->getBlockDefinition('card', 'default', 'standard'));
        self::assertSame(['card', 'big', 'standard'], $this->createIdentifierMap($standard + $own)->getBlockDefinition('card', 'default', 'standard'));
        self::assertSame(['foo', 'default', 'standard'], $this->createIdentifierMap($standard)->getBlockDefinition('foo', 'default', 'standard'));

        self::assertSame('card', $this->createIdentifierMap($standard)->getExponentialBlockDefinition('exponential_card'));
        self::assertSame('exponential_foo', $this->createIdentifierMap([])->getExponentialBlockDefinition('exponential_foo'));
    }

    public function testListsAndGalleriesWithAnotherName(): void
    {
        $identifierMap = $this->createIdentifierMap(
            [
                'list' => $this->createBlockDefinition('list', [], ['list' => ['standard'], 'grid' => ['standard']]),
                'gallery' => $this->createBlockDefinition('gallery', [], ['slider' => ['standard'], 'grid_gallery' => ['standard']]),
            ],
        );

        self::assertSame(['list', 'grid', 'standard'], $identifierMap->getBlockDefinition('grid', 'default', 'standard'));
        self::assertSame(['gallery', 'slider', 'standard'], $identifierMap->getBlockDefinition('carousel', 'default', 'standard'));
        self::assertSame(['gallery', 'grid_gallery', 'standard'], $identifierMap->getBlockDefinition('logos', 'default', 'standard'));
    }

    /**
     * @return iterable<string, array{array<string, string[]>, string, array{string, string, string}}>
     */
    public static function productHighlightDataProvider(): iterable
    {
        $viewTypes = ['list' => ['standard', 'card'], 'product_highlight' => ['product_card', 'card']];

        yield 'view type of the application' => [$viewTypes, 'product_card', ['list', 'product_highlight', 'product_card']];

        yield 'other item view type' => [$viewTypes, 'card', ['list', 'product_highlight', 'card']];

        yield 'application without the view type' => [['list' => ['standard']], 'product_card', ['list', 'list', 'standard']];
    }

    /**
     * @param array<string, \Netgen\Layouts\Block\BlockDefinitionInterface> $definitions
     */
    private function createIdentifierMap(array $definitions): IdentifierMap
    {
        return new IdentifierMap(new Definitions(new Container(['block_definition' => new BlockDefinitionRegistry($definitions)])));
    }
}
