<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

use Ibexa\DoctrineSchema\MongoDb\Connection;
use Ibexa\DoctrineSchema\MongoDb\ConnectionSettings;

require dirname(__DIR__, 4) . '/vendor/autoload.php';

[, $url, $schemaFile, $state] = $_SERVER['argv'];

$classes = dirname($schemaFile, 2) . '/lib/';
require $classes . 'ezdbschema/classes/ezdbschemainterface.php';
require $classes . 'ezdbschema/classes/expmongoschema.php';
require $classes . 'ezdb/classes/ezdbinterface.php';
require $classes . 'ezdb/classes/expmongodb.php';

/**
 * Stands in for the database class of Exponential and the library mongodb/mongodb, as far as the indexes need them.
 *
 * It has no method createTableIndex(), like the database class of earlier versions: every unique index is for all
 * documents.
 */
class EarlierDatabase
{
    public string $DB;

    private string $collection = '';

    public function __construct(private readonly Connection $connection)
    {
        $this->DB = $connection->getDatabase();
    }

    public function getClient(): self
    {
        return $this;
    }

    public function selectCollection(
        string $database,
        string $collection
    ): self {
        $selected = clone $this;
        $selected->collection = $collection;

        return $selected;
    }

    /**
     * @param array<string, int> $fields
     * @param array<string, mixed> $options
     */
    public function createIndex(
        array $fields,
        array $options
    ): void {
        $this->connection->createIndexes($this->collection, [['key' => $fields] + $options]);
    }
}

/**
 * The present version leaves out documents without a value, with the filter of its database class.
 */
final class PresentDatabase extends EarlierDatabase
{
    /**
     * @param array<string, int> $fields
     * @param array<string, mixed> $options
     * @param array<string, array<string, mixed>> $columns
     */
    public function createTableIndex(
        EarlierDatabase $collection,
        array $fields,
        array $options,
        array $columns
    ): void {
        $filter = !empty($options['unique']) && $options['name'] !== 'PRIMARY'
            ? expMongoDB::uniqueIndexFilter(array_keys($fields), $columns)
            : [];
        $collection->createIndex($fields, $options + ($filter === [] ? [] : ['partialFilterExpression' => $filter]));
    }
}

$connection = new Connection(ConnectionSettings::fromUrl($url));
$database = $state === 'present' ? new PresentDatabase($connection) : new EarlierDatabase($connection);

$schema = [];
include $schemaFile;

exit((new expMongoSchema(['instance' => $database, 'schema' => $schema]))->insertSchema() ? 0 : 1);
