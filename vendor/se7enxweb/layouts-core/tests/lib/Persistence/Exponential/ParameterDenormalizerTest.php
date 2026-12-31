<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential;

use Doctrine\DBAL\Connection;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Item\CmsItemInterface;
use Netgen\Layouts\Item\CmsItemLoaderInterface;
use Netgen\Layouts\Item\NullCmsItem;
use Netgen\Layouts\Item\Registry\ValueTypeRegistry;
use Netgen\Layouts\Parameters\ParameterDefinition;
use Netgen\Layouts\Parameters\ParameterType;
use Netgen\Layouts\Parameters\ParameterType\ItemLink\RemoteIdConverter;
use Netgen\Layouts\Parameters\ParameterTypeInterface;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\LayoutTypeFilter;
use Netgen\Layouts\Persistence\Exponential\ParameterDenormalizer;
use Netgen\Layouts\Persistence\Exponential\ParameterNormalizer;
use Netgen\Layouts\Persistence\Exponential\ReferenceResolver;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HtmlSanitizer\HtmlSanitizer;
use Symfony\Component\HtmlSanitizer\HtmlSanitizerConfig;

#[CoversClass(ReadOnlyStorageException::class)]
#[CoversClass(ParameterDenormalizer::class)]
final class ParameterDenormalizerTest extends TestCase
{
    private ParameterNormalizer $normalizer;

    private ParameterDenormalizer $denormalizer;

    protected function setUp(): void
    {
        $this->normalizer = new ParameterNormalizer(
            new ReferenceResolver(new Gateway(self::createStub(Connection::class), new LayoutTypeFilter([])), [190 => 200]),
        );

        $this->denormalizer = new ParameterDenormalizer($this->normalizer);
    }

    /**
     * @param array<string, string> $stored
     */
    #[DataProvider('valueDataProvider')]
    public function testValueIsReadAsItWasWritten(ParameterTypeInterface $type, mixed $value, array $stored): void
    {
        $definitions = $this->createDefinitions($type);
        $parameters = $this->denormalizer->denormalize($definitions, ['param' => $value]);

        self::assertSame($stored, $parameters);
        self::assertTrue($this->denormalizer->isSame($value, $this->normalizer->normalizeStored($definitions, $parameters)['param']));
    }

    /**
     * @return iterable<string, array{\Netgen\Layouts\Parameters\ParameterTypeInterface, mixed, array<string, string>}>
     */
    public static function valueDataProvider(): iterable
    {
        yield 'text' => [new ParameterType\TextLineType(), 'Ünï "x"', ['param' => 'Ünï "x"']];

        yield 'no text' => [new ParameterType\TextLineType(), null, ['param' => '']];

        yield 'integer' => [new ParameterType\IntegerType(), 42, ['param' => '42']];

        yield 'zero' => [new ParameterType\IntegerType(), 0, ['param' => '0']];

        yield 'number' => [new ParameterType\NumberType(), 1.5, ['param' => '1.5']];

        yield 'true' => [new ParameterType\BooleanType(), true, ['param' => '1']];

        yield 'false' => [new ParameterType\BooleanType(), false, ['param' => '0']];

        $link = static fn (string $type, string $address, string $storedType, string $storedAddress, string $suffix = '', bool $newWindow = false): array => [
            new ParameterType\LinkType(new ValueTypeRegistry([]), new RemoteIdConverter(self::createStubItemLoader())),
            ['link_type' => $type, 'link' => $address, 'link_suffix' => $suffix, 'new_window' => $newWindow],
            [
                'param' => $storedAddress,
                'param:link_type' => $storedType,
                'param:link_suffix' => $suffix,
                'param:new_window' => $newWindow ? '1' : '0',
            ],
        ];

        yield 'url' => $link('url', 'https://example.com', 'url', 'https://example.com', '?a=b', true);

        yield 'relative url' => $link('relative_url', '/recipes', 'internal', '/recipes');

        yield 'email' => $link('email', 'info@example.com', 'email', 'info@example.com');

        yield 'phone' => $link('phone', '123', 'phone', '123');

        // This ID has another meaning in the "ibexa-location" links of Exponential
        yield 'location' => $link('internal', 'ibexa-location://190', 'internal', 'ezlocation://190');

        yield 'no link' => [
            new ParameterType\LinkType(new ValueTypeRegistry([]), new RemoteIdConverter(self::createStubItemLoader())),
            null,
            ['param' => '', 'param:link_type' => '', 'param:link_suffix' => '', 'param:new_window' => '0'],
        ];
    }

    #[DataProvider('refusedValueDataProvider')]
    public function testValueIsRefused(ParameterTypeInterface $type, string $name, mixed $value): void
    {
        $this->expectException(ReadOnlyStorageException::class);
        $this->expectExceptionMessage('"' . $name . '"');

        $this->denormalizer->denormalize($this->createDefinitions($type), [$name => $value]);
    }

    /**
     * @return iterable<string, array{\Netgen\Layouts\Parameters\ParameterTypeInterface, string, mixed}>
     */
    public static function refusedValueDataProvider(): iterable
    {
        yield 'date' => [new ParameterType\DateTimeType(), 'param', ['datetime' => '2026-01-01 00:00:00', 'timezone' => 'UTC']];

        yield 'list' => [new ParameterType\ChoiceType(), 'param', ['a', 'b']];

        yield 'unknown parameter' => [new ParameterType\TextLineType(), 'other', 'value'];
    }

    public function testValueReturnedByTheFormIsNotAChange(): void
    {
        $definitions = $this->createDefinitions(new ParameterType\HtmlType(new HtmlSanitizer(new HtmlSanitizerConfig()->allowSafeElements())));

        self::assertFalse($this->denormalizer->isChanged($definitions, 'param', '<p>Text</p>', '<p>Text<script>x()</script>'));
        self::assertTrue($this->denormalizer->isChanged($definitions, 'param', '<p>New</p>', '<p>Text<script>x()</script>'));

        $definitions = $this->createDefinitions(new ParameterType\BooleanType());
        self::assertFalse($this->denormalizer->isChanged($definitions, 'param', false, null));
        self::assertTrue($this->denormalizer->isChanged($definitions, 'param', true, null));
    }

    public function testIsSame(): void
    {
        self::assertTrue($this->denormalizer->isSame('2', 2));
        self::assertTrue($this->denormalizer->isSame(null, ' '));
        self::assertTrue($this->denormalizer->isSame(null, ['link_type' => 'url', 'link' => '']));
        self::assertTrue($this->denormalizer->isSame(['a' => 1, 'b' => null], ['b' => '', 'a' => '1']));
        self::assertFalse($this->denormalizer->isSame(0, null));
        self::assertFalse($this->denormalizer->isSame(false, '0'));
        self::assertFalse($this->denormalizer->isSame(['a' => 1], ['a' => 1, 'b' => 2]));
    }

    public function testIsTranslatable(): void
    {
        $definitions = $this->createDefinitions(new ParameterType\TextLineType());

        self::assertTrue($this->denormalizer->isTranslatable($definitions, 'param'));
        self::assertFalse($this->denormalizer->isTranslatable($definitions, 'group'));
        self::assertFalse($this->denormalizer->isTranslatable($definitions, 'other'));
    }

    private static function createStubItemLoader(): CmsItemLoaderInterface
    {
        return new class implements CmsItemLoaderInterface {
            public function load(int|string $id, string $valueType): CmsItemInterface
            {
                return new NullCmsItem($valueType);
            }

            public function loadByRemoteId(int|string $remoteId, string $valueType): CmsItemInterface
            {
                return new NullCmsItem($valueType);
            }
        };
    }

    private function createDefinitions(ParameterTypeInterface $type): ParameterDefinition
    {
        $data = ['isRequired' => false, 'defaultValue' => null];

        $param = ParameterDefinition::fromArray(
            $data + ['name' => 'param', 'type' => $type, 'isTranslatable' => true, 'options' => $type instanceof ParameterType\ChoiceType ? ['multiple' => true, 'options' => []] : []],
        );

        $group = ParameterDefinition::fromArray(
            $data + ['name' => 'group', 'type' => new ParameterType\Compound\BooleanType(), 'isTranslatable' => false, 'parameterDefinitions' => ['param' => $param]],
        );

        return ParameterDefinition::fromArray(['type' => new ParameterType\Compound\BooleanType(), 'parameterDefinitions' => ['group' => $group]]);
    }
}
