<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\MongoDb;

use InvalidArgumentException;

/**
 * What is known about the collections: fields with type and default, the field with the counter, and indexes.
 *
 * MongoDB keeps no such list. Types matter all the same: the number 5 and the text "5" are different values in a
 * query, so every value is converted before it is stored or compared.
 */
final class CollectionDefinitions
{
    public const TYPE_INTEGER = 'integer';
    public const TYPE_FLOAT = 'float';
    public const TYPE_TEXT = 'text';

    /** @var array<string, array{counter: string|null, fields: array<string, array{0: string, 1: mixed, 2?: bool}>, indexes: array<string, array{string[], bool}>}> */
    private $collections;

    /**
     * @param array<string, array{counter: string|null, fields: array<string, array{0: string, 1: mixed, 2?: bool}>, indexes: array<string, array{string[], bool}>}> $additionalCollections
     */
    public function __construct(array $additionalCollections = [])
    {
        $this->collections = $additionalCollections + require __DIR__ . '/Resources/collections.php';
    }

    /**
     * @return string[]
     */
    public function getNames(): array
    {
        return array_keys($this->collections);
    }

    public function has(string $collection): bool
    {
        return isset($this->collections[$collection]);
    }

    /**
     * The field that gets a new id from a counter, null when there is none.
     */
    public function getCounterField(string $collection): ?string
    {
        return $this->get($collection)['counter'];
    }

    /**
     * @return array<string, array{string[], bool}> name => fields and whether the index is unique
     */
    public function getIndexes(string $collection): array
    {
        return $this->get($collection)['indexes'];
    }

    /**
     * The documents a unique index is for. SQL allows any number of rows without a value in a unique column, while
     * MongoDB counts a missing value as a value, so the index leaves out documents without one. Comparisons in the
     * filter hold for values of the same kind only; a query for a value of that kind can still use the index.
     *
     * @return array<string, array<string, mixed>> empty when the index is for all documents
     */
    public function getUniqueIndexFilter(
        string $collection,
        string $index
    ): array {
        list($fields, $unique) = $this->get($collection)['indexes'][$index];
        if (!$unique || $index === 'PRIMARY') {
            return [];
        }

        $filter = [];
        foreach ($fields as $field) {
            list($type, $default) = $this->get($collection)['fields'][$field];
            if ($default === null) {
                $filter[$field] = ['$gte' => $type === self::TYPE_TEXT ? '' : -INF];
            }
        }

        return $filter;
    }

    /**
     * @return array<string, mixed> field => default
     */
    public function getDefaults(string $collection): array
    {
        $defaults = [];
        foreach ($this->get($collection)['fields'] as $field => $definition) {
            $defaults[$field] = $definition[1];
        }

        return $defaults;
    }

    /**
     * False for a field that is declared NOT NULL in SQL.
     */
    public function allowsNull(
        string $collection,
        string $field
    ): bool {
        $definition = $this->get($collection)['fields'][$field] ?? null;

        return $definition === null || $definition[1] === null || ($definition[2] ?? false);
    }

    /**
     * The value as it has to be stored in this field.
     *
     * @param mixed $value
     *
     * @return mixed
     */
    public function toStored(
        string $collection,
        string $field,
        $value
    ) {
        $definition = $this->get($collection)['fields'][$field] ?? null;
        if ($definition === null) {
            throw new InvalidArgumentException(sprintf('The collection "%s" has no field "%s"', $collection, $field));
        }
        if ($value === null) {
            return null;
        }
        if (!is_scalar($value)) {
            throw new InvalidArgumentException(
                sprintf('"%s" in the collection "%s" takes a single value', $field, $collection)
            );
        }

        switch ($definition[0]) {
            case self::TYPE_INTEGER:
                return (int)$value;
            case self::TYPE_FLOAT:
                return (float)$value;
            default:
                return is_bool($value) ? (string)(int)$value : (string)$value;
        }
    }

    /**
     * A stored document as a complete row: missing fields have their default, and every value has the type of its
     * field. Fields nobody declared are left out.
     *
     * @param array<string, mixed> $document
     *
     * @return array<string, mixed>
     */
    public function toRow(
        string $collection,
        array $document
    ): array {
        $row = [];
        foreach ($this->get($collection)['fields'] as $field => $definition) {
            $row[$field] = array_key_exists($field, $document)
                ? $this->toStored($collection, $field, $document[$field])
                : $definition[1];
        }

        return $row;
    }

    /**
     * The values that mean the same in a query. A database made by an older Exponential can hold the text "2024" as
     * a number, and a document without the field counts as one with the default.
     *
     * @param mixed $value
     *
     * @return array<int, mixed>
     */
    public function getEquivalentValues(
        string $collection,
        string $field,
        $value
    ): array {
        $stored = $this->toStored($collection, $field, $value);
        $definition = $this->get($collection)['fields'][$field];

        $values = [$stored];
        if (is_string($stored) && is_numeric($stored)) {
            if ((string)(int)$stored === $stored) {
                $values[] = (int)$stored;
            } elseif ((string)(float)$stored === $stored) {
                $values[] = (float)$stored;
            }
        }
        if ($stored !== null && $stored === $definition[1]) {
            // null in a query finds missing fields too
            $values[] = null;
        }

        return $values;
    }

    /**
     * @return array{counter: string|null, fields: array<string, array{0: string, 1: mixed, 2?: bool}>, indexes: array<string, array{string[], bool}>}
     */
    private function get(string $collection): array
    {
        if (!isset($this->collections[$collection])) {
            throw new InvalidArgumentException(sprintf('The collection "%s" is not known', $collection));
        }

        return $this->collections[$collection];
    }
}
