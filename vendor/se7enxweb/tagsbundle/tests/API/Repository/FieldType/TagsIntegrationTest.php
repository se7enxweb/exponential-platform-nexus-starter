<?php

declare(strict_types=1);

namespace Netgen\TagsBundle\Tests\API\Repository\FieldType;

use DateTimeImmutable;
use Ibexa\Contracts\Core\Repository\Values\Content\Field;
use Ibexa\Core\Base\Exceptions\InvalidArgumentType;
use Ibexa\Tests\Integration\Core\Repository\FieldType\BaseIntegrationTestCase;
use Netgen\TagsBundle\API\Repository\Values\Tags\Tag;
use Netgen\TagsBundle\Core\FieldType\Tags\Type;
use Netgen\TagsBundle\Core\FieldType\Tags\Value as TagsValue;
use stdClass;

final class TagsIntegrationTest extends BaseIntegrationTestCase
{
    public function getTypeName(): string
    {
        return 'eztags';
    }

    public function getSettingsSchema(): array
    {
        return [
            'hideRootTag' => [
                'type' => 'boolean',
                'default' => false,
            ],
            'editView' => [
                'type' => 'string',
                'default' => Type::EDIT_VIEW_DEFAULT_VALUE,
            ],
        ];
    }

    public function getValidatorSchema(): array
    {
        return [
            'TagsValueValidator' => [
                'subTreeLimit' => [
                    'type' => 'int',
                    'default' => 0,
                ],
                'maxTags' => [
                    'type' => 'int',
                    'default' => 0,
                ],
            ],
        ];
    }

    public function getValidFieldSettings(): array
    {
        return [
            'hideRootTag' => true,
            'editView' => Type::EDIT_VIEW_DEFAULT_VALUE,
        ];
    }

    public function getInvalidFieldSettings(): array
    {
        return [
            'unknown' => 42,
        ];
    }

    public function getValidValidatorConfiguration(): array
    {
        return [
            'TagsValueValidator' => [
                'subTreeLimit' => 0,
                'maxTags' => 10,
            ],
        ];
    }

    public function getInvalidValidatorConfiguration(): array
    {
        return [
            'unknown' => ['value' => 42],
        ];
    }

    public function getValidCreationFieldData(): TagsValue
    {
        return new TagsValue(
            [
                self::getTag1(),
            ],
        );
    }

    public function assertFieldDataLoadedCorrect(Field $field): void
    {
        self::assertInstanceOf(
            TagsValue::class,
            $field->value,
        );

        self::assertCount(1, $field->value->tags);
        self::assertContainsEquals(self::getTag1(), $field->value->tags);
    }

    public static function provideInvalidCreationFieldData(): array
    {
        return [
            [
                42,
                InvalidArgumentType::class,
            ],
            [
                'invalid',
                InvalidArgumentType::class,
            ],
            [
                [
                    new stdClass(),
                ],
                InvalidArgumentType::class,
            ],
            [
                new stdClass(),
                InvalidArgumentType::class,
            ],
        ];
    }

    public function getValidUpdateFieldData(): TagsValue
    {
        return new TagsValue(
            [
                self::getTag2(),
                self::getTag3(),
            ],
        );
    }

    public function assertUpdatedFieldDataLoadedCorrect(Field $field): void
    {
        self::assertInstanceOf(
            TagsValue::class,
            $field->value,
        );

        self::assertCount(2, $field->value->tags);
        self::assertContainsEquals(self::getTag2(), $field->value->tags);
        self::assertContainsEquals(self::getTag3(), $field->value->tags);
    }

    public static function provideInvalidUpdateFieldData(): array
    {
        return self::provideInvalidCreationFieldData();
    }

    public function assertCopiedFieldDataLoadedCorrectly(Field $field): void
    {
        self::assertInstanceOf(
            TagsValue::class,
            $field->value,
        );

        self::assertCount(1, $field->value->tags);
        self::assertContainsEquals(self::getTag1(), $field->value->tags);
    }

    public static function provideToHashData(): array
    {
        return [
            [
                new TagsValue(),
                [],
            ],
            [
                new TagsValue([]),
                [],
            ],
            [
                new TagsValue(
                    [
                        self::getTag1(),
                    ],
                ),
                [
                    self::getTagHash1(),
                ],
            ],
        ];
    }

    public static function provideFromHashData(): array
    {
        return [
            [
                null,
                new TagsValue(),
            ],
            [
                [],
                new TagsValue(),
            ],
            [
                [
                    self::getTagHash1(),
                ],
                new TagsValue(
                    [
                        self::getTag1(),
                    ],
                ),
            ],
        ];
    }

    public static function providerForTestIsEmptyValue(): iterable
    {
        return [
            [new TagsValue()],
            [new TagsValue([])],
        ];
    }

    public static function providerForTestIsNotEmptyValue(): iterable
    {
        return [
            [
                new TagsValue([self::getTag1()]),
            ],
        ];
    }

    public function getFieldName(): string
    {
        return 'eztags';
    }

    /**
     * Returns a tag for tests.
     */
    private static function getTag1(): Tag
    {
        return new Tag(
            [
                'id' => 40,
                'parentTagId' => 7,
                'mainTagId' => 0,
                'keywords' => ['eng-GB' => 'eztags'],
                'depth' => 3,
                'pathString' => '/8/7/40/',
                'modificationDate' => new DateTimeImmutable('@' . 1308153110),
                'remoteId' => '182be0c5cdcd5072bb1864cdee4d3d6e',
                'alwaysAvailable' => false,
                'mainLanguageCode' => 'eng-GB',
                'languageCodes' => ['eng-GB'],
                'prioritizedLanguageCode' => 'eng-GB',
            ],
        );
    }

    /**
     * Returns a tag for tests.
     */
    private static function getTag2(): Tag
    {
        return new Tag(
            [
                'id' => 8,
                'parentTagId' => 0,
                'mainTagId' => 0,
                'keywords' => ['eng-GB' => 'ez publish'],
                'depth' => 1,
                'pathString' => '/8/',
                'modificationDate' => new DateTimeImmutable('@' . 1343169159),
                'remoteId' => 'eccbc87e4b5ce2fe28308fd9f2a7baf3',
                'alwaysAvailable' => false,
                'mainLanguageCode' => 'eng-GB',
                'languageCodes' => ['eng-GB'],
                'prioritizedLanguageCode' => 'eng-GB',
            ],
        );
    }

    /**
     * Returns a tag for tests.
     */
    private static function getTag3(): Tag
    {
        return new Tag(
            [
                'id' => 9,
                'parentTagId' => 47,
                'mainTagId' => 0,
                'keywords' => ['eng-GB' => 'php'],
                'depth' => 2,
                'pathString' => '/47/9/',
                'modificationDate' => new DateTimeImmutable('@' . 1343169159),
                'remoteId' => 'a87ff679a2f3e71d9181a67b7542122c',
                'alwaysAvailable' => false,
                'mainLanguageCode' => 'eng-GB',
                'languageCodes' => ['eng-GB'],
                'prioritizedLanguageCode' => 'eng-GB',
            ],
        );
    }

    /**
     * Returns a hash version of tag for tests.
     */
    private static function getTagHash1(): array
    {
        return [
            'id' => 40,
            'parent_id' => 7,
            'main_tag_id' => 0,
            'keywords' => ['eng-GB' => 'eztags'],
            'depth' => 3,
            'path_string' => '/8/7/40/',
            'modified' => 1308153110,
            'remote_id' => '182be0c5cdcd5072bb1864cdee4d3d6e',
            'always_available' => false,
            'main_language_code' => 'eng-GB',
            'language_codes' => ['eng-GB'],
        ];
    }
}
