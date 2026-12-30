<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\MongoDb;

use Ibexa\DoctrineSchema\MongoDb\CollectionDefinitions;
use InvalidArgumentException;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;

#[CoversClass(CollectionDefinitions::class)]
final class CollectionDefinitionsTest extends TestCase
{
    private CollectionDefinitions $definitions;

    protected function setUp(): void
    {
        $this->definitions = new CollectionDefinitions();
    }

    public function testEveryCollectionIsComplete(): void
    {
        self::assertGreaterThan(45, count($this->definitions->getNames()));
        foreach ($this->definitions->getNames() as $collection) {
            $fields = $this->definitions->getDefaults($collection);
            $indexes = $this->definitions->getIndexes($collection);

            if ($collection !== 'ezurl_object_link') {
                // Links of a field to addresses have no key of their own
                self::assertArrayHasKey('PRIMARY', $indexes, $collection);
                self::assertTrue($indexes['PRIMARY'][1], $collection);
            }
            foreach ($indexes as $name => [$indexFields]) {
                foreach ($indexFields as $field) {
                    self::assertArrayHasKey($field, $fields, $collection . '.' . $name);
                }
            }
            $counter = $this->definitions->getCounterField($collection);
            if ($counter !== null) {
                self::assertArrayHasKey($counter, $fields, $collection);
            }
        }
    }

    public function testTranslationsOfAnAddressMayShareTheirId(): void
    {
        $indexes = $this->definitions->getIndexes('ezurlalias_ml');

        self::assertSame([['parent', 'text_md5'], true], $indexes['PRIMARY']);
        self::assertSame([['id'], false], $indexes['ezurlalias_ml_id']);
    }

    public function testFieldsThatNeedAValue(): void
    {
        self::assertFalse($this->definitions->allowsNull('ezuser', 'login'));
        self::assertTrue($this->definitions->allowsNull('ezuser_setting', 'max_login'));
        // Has a default and can be null all the same
        self::assertTrue($this->definitions->allowsNull('ezcontentobject_tree', 'sort_field'));
    }

    public function testStoredValuesHaveTheTypeOfTheirField(): void
    {
        self::assertSame('2024', $this->definitions->toStored('ezcontentobject', 'name', 2024));
        self::assertSame(12, $this->definitions->toStored('ezcontentobject', 'section_id', '12'));
        self::assertSame(1, $this->definitions->toStored('ezcontentobject', 'is_hidden', true));
        self::assertSame(3.0, $this->definitions->toStored('ezcontentobject_attribute', 'data_float', 3));
        self::assertNull($this->definitions->toStored('ezcontentobject_attribute', 'data_int', null));

        $this->expectException(InvalidArgumentException::class);
        $this->definitions->toStored('ezcontentobject', 'not_there', 1);
    }

    public function testRowIsCompleteAndTyped(): void
    {
        $row = $this->definitions->toRow('ezsection', ['id' => '3', 'name' => 2024, 'unknown' => 1]);

        self::assertSame(3, $row['id']);
        self::assertSame('2024', $row['name']);
        self::assertNull($row['identifier']);
        self::assertSame('ezcontentnavigationpart', $row['navigation_part_identifier']);
        self::assertArrayNotHasKey('unknown', $row);
    }

    public function testValuesThatMeanTheSame(): void
    {
        self::assertSame(['2024', 2024], $this->definitions->getEquivalentValues('ezcontentobject', 'name', '2024'));
        self::assertSame(['007'], $this->definitions->getEquivalentValues('ezcontentobject', 'name', '007'));
        self::assertSame([''], $this->definitions->getEquivalentValues('ezsection', 'identifier', ''));
        self::assertSame(
            ['ezcontentnavigationpart', null],
            $this->definitions->getEquivalentValues(
                'ezsection',
                'navigation_part_identifier',
                'ezcontentnavigationpart'
            )
        );
        self::assertSame([5], $this->definitions->getEquivalentValues('ezcontentobject', 'section_id', '5'));
        self::assertSame([0, null], $this->definitions->getEquivalentValues('ezcontentobject', 'is_hidden', 0));
    }
}
