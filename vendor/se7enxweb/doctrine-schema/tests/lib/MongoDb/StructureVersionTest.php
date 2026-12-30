<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\MongoDb;

use Ibexa\DoctrineSchema\MongoDb\Exception\MongoDbException;
use Ibexa\DoctrineSchema\MongoDb\StructureVersion;

final class StructureVersionTest extends BaseMongoDbTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->connection->delete(StructureVersion::COLLECTION, []);
    }

    public function testTheMarkIsWrittenOnce(): void
    {
        $version = new StructureVersion($this->connection);
        self::assertNull($version->get());
        $version->check();

        $version->markIfMissing();
        $version->markIfMissing();
        self::assertSame(StructureVersion::CURRENT, $version->get());
        self::assertSame(1, $this->connection->count(StructureVersion::COLLECTION));
    }

    public function testAnOlderMarkStays(): void
    {
        $this->connection->insert(StructureVersion::COLLECTION, ['_id' => 'platform', 'version' => 0]);
        $version = new StructureVersion($this->connection);
        $version->markIfMissing();

        self::assertSame(0, $version->get());
    }

    public function testANewerDatabaseIsRefused(): void
    {
        $this->connection->insert(
            StructureVersion::COLLECTION,
            ['_id' => 'platform', 'version' => StructureVersion::CURRENT + 1]
        );

        $this->expectException(MongoDbException::class);
        (new StructureVersion($this->connection))->check();
    }
}
