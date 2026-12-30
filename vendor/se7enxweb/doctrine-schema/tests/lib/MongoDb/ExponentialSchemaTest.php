<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\MongoDb;

use Ibexa\DoctrineSchema\MongoDb\CollectionDefinitions;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;

/**
 * Exponential and the Platform can share one database, so both have to agree about its tables. This test fails when
 * one of them changes a table that the other uses.
 *
 * Needs the file share/db_schema.dba of Exponential, its path is in the environment variable EXPONENTIAL_SCHEMA.
 *
 * @phpstan-type TField array{type: string, not_null?: string, default?: mixed}
 * @phpstan-type TIndex array{type: string, fields: array<int, string|array{name: string}>}
 * @phpstan-type TTable array{fields: array<string, TField>, indexes?: array<string, TIndex>}
 */
#[CoversClass(CollectionDefinitions::class)]
final class ExponentialSchemaTest extends TestCase
{
    /** Tables and fields that only the Platform has. */
    private const PLATFORM_ONLY = [
        'ezcontentclass_attribute.is_thumbnail',
        'ezcontentclass_attribute_ml',
        'ezcontentclassgroup.is_system',
        'ezcontentobject.is_hidden',
        'ezdfsfile',
        'ezgmaplocation',
        'ezkeyword_attribute_link.version',
        'eznotification',
        'ezsearch_object_word_link.language_mask',
        'ezuser.password_updated_at',
        'ibexa_setting',
        'ibexa_token',
        'ibexa_token_type',
    ];

    /** Languages without a place in the language mask, and what is translated into them. */
    private const LANGUAGE_TABLES = [
        'exp_class_translation',
        'exp_content_translation',
        'exp_language',
        'exp_state_translation',
        'exp_urlalias',
    ];

    private const INTEGERS = ['int', 'auto_increment', 'bigint', 'smallint', 'tinyint'];
    private const FLOATS = ['float', 'double', 'decimal'];

    /** @var array<string, TTable> */
    private array $tables;

    private CollectionDefinitions $definitions;

    protected function setUp(): void
    {
        $file = getenv('EXPONENTIAL_SCHEMA');
        if (!is_string($file) || $file === '') {
            self::markTestSkipped('The environment variable EXPONENTIAL_SCHEMA names no file');
        }
        self::assertFileExists($file);
        $this->tables = (static function () use ($file): array {
            $schema = [];
            include $file;

            return $schema;
        })();
        self::assertNotEmpty($this->tables);
        $this->definitions = new CollectionDefinitions();
    }

    public function testBothKnowTheSameTablesAndFields(): void
    {
        $platformOnly = $exponentialOnly = [];
        foreach ($this->definitions->getNames() as $collection) {
            if (!isset($this->tables[$collection])) {
                $platformOnly[] = $collection;
                continue;
            }
            $platformFields = array_keys($this->definitions->getDefaults($collection));
            $exponentialFields = array_keys($this->tables[$collection]['fields']);
            foreach (array_diff($platformFields, $exponentialFields) as $field) {
                $platformOnly[] = $collection . '.' . $field;
            }
            foreach (array_diff($exponentialFields, $platformFields) as $field) {
                $exponentialOnly[] = $collection . '.' . $field;
            }
        }
        sort($platformOnly);

        self::assertSame(self::PLATFORM_ONLY, $platformOnly);
        self::assertSame([], $exponentialOnly, 'The Platform does not know fields that Exponential writes');
    }

    public function testFieldsHaveTheSameTypeAndDefault(): void
    {
        $differences = [];
        foreach ($this->getCommonCollections() as $collection) {
            $defaults = $this->definitions->getDefaults($collection);
            foreach (array_intersect_key($this->tables[$collection]['fields'], $defaults) as $field => $definition) {
                // Tells the type: "7.5" becomes 7, 7.5 or "7.5"
                $stored = $this->definitions->toStored($collection, $field, '7.5');
                if ($stored !== $this->convert('7.5', $definition['type'])) {
                    $differences[] = sprintf('type of %s.%s', $collection, $field);
                }
                if ($definition['type'] !== 'auto_increment'
                    && $defaults[$field] !== $this->getExponentialDefault($definition)
                ) {
                    $differences[] = sprintf('default of %s.%s', $collection, $field);
                }
            }
        }

        self::assertSame([], $differences);
    }

    public function testNoIndexRefusesRowsThatExponentialAccepts(): void
    {
        $stricter = [];
        foreach ($this->getCommonCollections() as $collection) {
            $rules = [];
            foreach ($this->tables[$collection]['indexes'] ?? [] as $index) {
                if (in_array($index['type'], ['primary', 'unique'], true)) {
                    $rules[] = array_map(
                        static fn ($field): string => is_array($field) ? $field['name'] : $field,
                        $index['fields']
                    );
                }
            }
            foreach ($this->definitions->getIndexes($collection) as $name => [$fields, $isUnique]) {
                // Allowed as soon as Exponential asks for the same or for less to be unique
                $matching = array_filter($rules, static fn (array $rule): bool => array_diff($rule, $fields) === []);
                if ($isUnique && $matching === []) {
                    $stricter[] = $collection . '.' . $name;
                }
            }
        }

        self::assertSame([], $stricter);
    }

    public function testTheTablesForMoreLanguagesHaveTheSameIndexes(): void
    {
        foreach (self::LANGUAGE_TABLES as $table) {
            self::assertTrue($this->definitions->has($table), $table);
            self::assertNull($this->definitions->getCounterField($table), $table);
            $expected = array_map(
                static fn (array $index): array => [$index['fields'], $index['type'] !== 'non-unique'],
                $this->tables[$table]['indexes'] ?? []
            );
            self::assertSame($expected, $this->definitions->getIndexes($table), $table);
        }
    }

    /**
     * @return string[]
     */
    private function getCommonCollections(): array
    {
        return array_values(array_filter(
            $this->definitions->getNames(),
            fn (string $collection): bool => isset($this->tables[$collection])
        ));
    }

    /**
     * @param TField $definition
     */
    private function getExponentialDefault(array $definition): int|float|string|null
    {
        $default = $definition['default'] ?? null;
        if ($default === null || $default === false) {
            // A long text that has to be there cannot have a default in SQL
            return $definition['type'] === 'longtext' && !empty($definition['not_null']) ? '' : null;
        }
        self::assertIsScalar($default);

        return $this->convert((string)$default, $definition['type']);
    }

    private function convert(
        string $value,
        string $type
    ): int|float|string {
        if (in_array($type, self::INTEGERS, true)) {
            return (int)$value;
        }

        return in_array($type, self::FLOATS, true) ? (float)$value : $value;
    }
}
