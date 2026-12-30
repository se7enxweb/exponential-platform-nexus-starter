<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\MongoDb;

use Ibexa\DoctrineSchema\MongoDb\Exception\MongoDbException;

/**
 * Remembers which structure the data of the Platform has, in a collection only the Platform knows.
 *
 * A later release that changes stored data reads here where a site stands. The number grows only then: new
 * collections and indexes need no number, SchemaInstaller sees by itself which are missing.
 */
final class StructureVersion
{
    public const CURRENT = 1;
    public const COLLECTION = 'ibexa_mongodb_structure';

    private const KEY = 'platform';

    /** @var Connection */
    private $connection;

    public function __construct(Connection $connection)
    {
        $this->connection = $connection;
    }

    /**
     * @return int|null null when the Platform has not prepared this database yet
     */
    public function get(): ?int
    {
        $mark = $this->connection->findOne(self::COLLECTION, ['_id' => self::KEY]);

        return isset($mark['version']) ? (int)$mark['version'] : null;
    }

    /**
     * Refuses a database that a newer release has changed.
     */
    public function check(): void
    {
        $version = $this->get();
        if ($version !== null && $version > self::CURRENT) {
            throw new MongoDbException(sprintf(
                'The database has structure version %d, this release knows versions up to %d',
                $version,
                self::CURRENT
            ));
        }
    }

    /**
     * Marks a database without a mark. An existing mark stays, as its data may still have to be changed.
     */
    public function markIfMissing(): void
    {
        $this->connection->runOutsideTransaction([
            'update' => self::COLLECTION,
            'updates' => [[
                'q' => ['_id' => self::KEY],
                'u' => ['$setOnInsert' => ['version' => self::CURRENT, 'created_at' => time()]],
                'upsert' => true,
            ]],
            'writeConcern' => ['w' => 'majority'],
        ]);
    }
}
