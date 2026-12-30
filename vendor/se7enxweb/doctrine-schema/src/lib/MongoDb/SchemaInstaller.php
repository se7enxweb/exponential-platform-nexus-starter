<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\MongoDb;

use Ibexa\DoctrineSchema\MongoDb\Exception\MongoDbException;

/**
 * Creates the collections and indexes that are missing. Nothing that exists is changed or removed, so it can run on
 * the database of an Exponential installation.
 */
final class SchemaInstaller
{
    private const COLLECTION_EXISTS = 48;

    /** @var Connection */
    private $connection;

    /** @var CollectionDefinitions */
    private $definitions;

    public function __construct(
        Connection $connection,
        CollectionDefinitions $definitions
    ) {
        $this->connection = $connection;
        $this->definitions = $definitions;
    }

    /**
     * Indexes that are stricter than the ones of the Platform are kept and do not count as a problem here, see
     * findStricterIndexes().
     *
     * @return string[] what could not be created and why, empty when everything is in place
     */
    public function install(): array
    {
        $problems = [];
        $existing = array_flip($this->connection->listCollections());

        // The counters belong to nobody's list, but a first write must not have to create the collection
        foreach (array_merge($this->definitions->getNames(), ['ezsequence']) as $collection) {
            if (!isset($existing[$collection])) {
                $this->createCollection($collection);
            }
        }
        foreach ($this->definitions->getNames() as $collection) {
            foreach ($this->createMissingIndexes($collection) as $problem) {
                $problems[] = $problem;
            }
        }

        return $problems;
    }

    /**
     * Unique indexes that refuse documents the Platform stores. Exponential makes its indexes without a filter, and
     * MongoDB counts a missing value as a value.
     *
     * A site works with them until such a document is saved, so this is a warning for the administrator.
     *
     * @return string[] one sentence for each
     */
    public function findStricterIndexes(): array
    {
        $warnings = [];
        foreach ($this->definitions->getNames() as $collection) {
            foreach ($this->connection->listIndexes($collection) as $index) {
                $fields = array_map('strval', array_keys($index['key']));
                if (empty($index['unique']) || $this->isUniqueForThePlatform($collection, $index)) {
                    continue;
                }
                $isForAll = !isset($index['partialFilterExpression']);
                $withoutValue = $isForAll ? $this->getFieldsThatCanBeMissing($collection, $fields) : [];
                $warnings[] = sprintf(
                    $withoutValue !== []
                        ? 'The index "%s" of the collection "%s" accepts only one document without a value in "%s"'
                        : 'The index "%s" of the collection "%s" accepts only one document for each value of "%s"',
                    $index['name'],
                    $collection,
                    implode('", "', $withoutValue !== [] ? $withoutValue : $fields)
                );
            }
        }

        return $warnings;
    }

    /**
     * @param array<string, mixed> $index
     */
    private function isUniqueForThePlatform(
        string $collection,
        array $index
    ): bool {
        foreach ($this->definitions->getIndexes($collection) as $name => $definition) {
            list($fields, $unique) = $definition;
            $filter = $this->definitions->getUniqueIndexFilter($collection, $name);
            if (
                $unique
                && array_diff($fields, array_keys($index['key'])) === []
                && ($filter === [] || $filter == ($index['partialFilterExpression'] ?? []))
            ) {
                return true;
            }
        }

        return false;
    }

    /**
     * @param string[] $fields
     *
     * @return string[] those of the unique index with these fields that leaves out documents without a value
     */
    private function getFieldsThatCanBeMissing(
        string $collection,
        array $fields
    ): array {
        foreach ($this->definitions->getIndexes($collection) as $name => $definition) {
            $filter = $this->definitions->getUniqueIndexFilter($collection, $name);
            if ($filter !== [] && $definition[0] === $fields) {
                return array_keys($filter);
            }
        }

        return [];
    }

    /**
     * Whether an index that exists refuses at least what the one of the Platform refuses.
     *
     * @param array<string, mixed> $index
     * @param string[] $fields
     * @param array<string, mixed> $filter
     */
    private function isStrictEnough(
        array $index,
        array $fields,
        bool $unique,
        array $filter
    ): bool {
        if (array_keys($index['key']) !== $fields) {
            return false;
        }
        $existingFilter = $index['partialFilterExpression'] ?? [];

        return !$unique
            || (!empty($index['unique']) && empty($index['sparse'])
                && ($existingFilter === [] || $existingFilter == $filter));
    }

    private function createCollection(string $collection): void
    {
        try {
            $this->connection->runOutsideTransaction(['create' => $collection]);
        } catch (MongoDbException $e) {
            // Another process was faster
            if ($e->getCode() !== self::COLLECTION_EXISTS) {
                throw $e;
            }
        }
    }

    /**
     * @return string[]
     */
    private function createMissingIndexes(string $collection): array
    {
        $names = [];
        $keys = [];
        foreach ($this->connection->listIndexes($collection) as $index) {
            $names[$index['name']] = $index;
            $keys[implode(',', array_keys($index['key']))] = $index;
        }

        $problems = [];
        foreach ($this->definitions->getIndexes($collection) as $name => $definition) {
            list($fields, $unique) = $definition;
            $filter = $this->definitions->getUniqueIndexFilter($collection, $name);
            $existing = $names[$name] ?? $keys[implode(',', $fields)] ?? null;
            if ($existing !== null) {
                if (!$this->isStrictEnough($existing, $fields, $unique, $filter)) {
                    $problems[] = sprintf(
                        'The index "%s" of the collection "%s" exists in another form',
                        $existing['name'],
                        $collection
                    );
                }
                continue;
            }

            $index = ['key' => array_fill_keys($fields, 1), 'name' => $name];
            if ($unique) {
                $index['unique'] = true;
            }
            if ($filter !== []) {
                $index['partialFilterExpression'] = $filter;
            }
            try {
                $this->connection->createIndexes($collection, [$index]);
            } catch (MongoDbException $e) {
                $problems[] = sprintf(
                    'The index "%s" of the collection "%s" could not be created: %s',
                    $name,
                    $collection,
                    $e->getMessage()
                );
            }
        }

        return $problems;
    }
}
