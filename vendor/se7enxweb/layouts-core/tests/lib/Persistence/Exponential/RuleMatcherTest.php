<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential;

use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Persistence\Exponential\RuleMatcher;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

#[CoversClass(RuleMatcher::class)]
final class RuleMatcherTest extends TestCase
{
    #[DataProvider('matchesDataProvider')]
    public function testMatches(string $type, string $value, mixed $requestValue, bool $matches): void
    {
        self::assertSame($matches, (new RuleMatcher())->matches($type, $value, $requestValue));
    }

    /**
     * @return iterable<array{string, string, mixed, bool}>
     */
    public static function matchesDataProvider(): iterable
    {
        yield ['node', '97', 97, true];

        yield ['node', '97', '97', true];

        yield ['node', '97', 98, false];

        yield ['node', 'recipes', 97, false];

        yield ['node', '97', null, false];

        yield ['subtree', '97', ['1', '2', '97'], true];

        yield ['subtree', '9', ['1', '2', '97'], false];

        yield ['path', 'recipes', '/recipes', true];

        yield ['path', 'recipes', '/recipes/pasta', false];

        yield ['path', 'home', '/', true];

        yield ['path', '', '/', false];

        yield ['path_prefix', 'recipes', '/recipes/pasta', true];

        yield ['path_prefix', 'recipes', '/news/recipes', false];

        yield ['path_info_prefix', '/', '/anything', true];

        yield ['path_regex', '^a#b~c$', '/a#b~c', true];

        yield ['path_regex', '^(recipes', '/recipes', false];

        yield ['path_regex', '#~%@!;`', '/recipes', false];

        yield ['route', 'content/search', '/content/search', false];

        yield ['path', 'recipes', ['/recipes'], false];
    }

    public function testNormalizeTargetValue(): void
    {
        $matcher = new RuleMatcher();

        self::assertSame(97, $matcher->normalizeTargetValue('node', '97'));
        self::assertSame('/recipes', $matcher->normalizeTargetValue('path_prefix', 'recipes'));
        self::assertSame('^x$', $matcher->normalizeTargetValue('path_regex', '^x$'));
    }

    public function testNormalizeConditionValue(): void
    {
        $matcher = new RuleMatcher();

        self::assertSame(['site'], $matcher->normalizeConditionValue('siteaccess', 'site'));
        self::assertSame(['site', 'bold'], $matcher->normalizeConditionValue('siteaccess', '["site","bold"]'));
        self::assertSame(
            ['parameter_name' => 'preview', 'parameter_values' => []],
            $matcher->normalizeConditionValue('query_parameter', 'preview'),
        );
        self::assertSame(
            ['from' => ['datetime' => '2026-01-02 03:04:05', 'timezone' => '+02:00'], 'to' => null],
            $matcher->normalizeConditionValue('time', '{"from":"2026-01-02T03:04:05+02:00","to":"not a time"}'),
        );
        self::assertNull($matcher->normalizeConditionValue('time', 'x'));
        self::assertNull($matcher->normalizeConditionValue('time', '{"from":{"year":2026,"month":13,"day":1}}')['from']);
        self::assertSame('editor', $matcher->normalizeConditionValue('user_role', 'editor'));
    }

    #[DataProvider('denormalizeTargetValueDataProvider')]
    public function testDenormalizeTargetValue(string $type, mixed $value, ?string $expectedValue): void
    {
        if ($expectedValue === null) {
            $this->expectException(ReadOnlyStorageException::class);
        }

        self::assertSame($expectedValue, (new RuleMatcher())->denormalizeTargetValue($type, $value));
    }

    /**
     * @return iterable<mixed>
     */
    public static function denormalizeTargetValueDataProvider(): iterable
    {
        yield ['node', 97, '97'];

        yield ['subtree', '97', '97'];

        yield ['node', 'x', null];

        yield ['node', null, null];

        yield ['path', '/', 'home'];

        yield ['path', '/recipes/pasta', 'recipes/pasta'];

        yield ['path', 'recipes', 'recipes'];

        yield ['path', '/home', null];

        yield ['path', ' ', null];

        yield ['path_prefix', '/recipes', 'recipes'];

        yield ['path_prefix', '/', null];

        yield ['path_info_prefix', '/', '/'];

        yield ['path_info_prefix', '/recipes', '/recipes'];

        yield ['path_info_prefix', '/home', null];

        yield ['path_regex', '^recipes/[0-9]+$', '^recipes/[0-9]+$'];

        yield ['path_regex', '^(recipes', null];

        yield ['route', 'content/search', null];
    }

    #[DataProvider('denormalizeConditionValueDataProvider')]
    public function testDenormalizeConditionValue(string $type, mixed $value, ?string $expectedValue): void
    {
        if ($expectedValue === null) {
            $this->expectException(ReadOnlyStorageException::class);
        }

        self::assertSame($expectedValue, (new RuleMatcher())->denormalizeConditionValue($type, $value));
    }

    /**
     * @return iterable<mixed>
     */
    public static function denormalizeConditionValueDataProvider(): iterable
    {
        yield ['siteaccess', ['site', 'ger'], '["site","ger"]'];

        yield ['class', [], null];

        yield ['query_parameter', ['parameter_name' => ' a ', 'parameter_values' => [1, ' ü/ ']], '{"parameter_name":"a","parameter_values":["1","ü/"]}'];

        yield ['route_parameter', ['parameter_name' => ''], null];

        yield ['time', ['from' => null, 'to' => ['datetime' => '2026-01-02 03:04', 'timezone' => 'UTC']], '{"from":null,"to":"2026-01-02 03:04:00 UTC"}'];

        yield ['time', ['from' => null, 'to' => null], null];

        yield ['time', ['from' => ['datetime' => 'no time', 'timezone' => 'UTC']], null];

        yield ['user_role', 'editor', null];
    }
}
