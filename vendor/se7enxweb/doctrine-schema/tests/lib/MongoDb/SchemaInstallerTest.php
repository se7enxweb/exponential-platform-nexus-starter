<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\MongoDb;

use Ibexa\DoctrineSchema\MongoDb\CollectionDefinitions;
use Ibexa\DoctrineSchema\MongoDb\Exception\DuplicateKeyException;
use Ibexa\DoctrineSchema\MongoDb\SchemaInstaller;
use PHPUnit\Framework\Attributes\CoversClass;

#[CoversClass(SchemaInstaller::class)]
final class SchemaInstallerTest extends BaseMongoDbTestCase
{
    public function testInstallCreatesEverythingOnce(): void
    {
        $definitions = new CollectionDefinitions();
        $installer = new SchemaInstaller($this->connection, $definitions);

        self::assertSame([], $installer->install());
        self::assertSame([], array_diff($definitions->getNames(), $this->connection->listCollections()));
        self::assertCount(
            count($definitions->getIndexes('ezcontentobject_tree')) + 1,
            $this->connection->listIndexes('ezcontentobject_tree')
        );

        self::assertSame([], $installer->install(), 'A second run finds everything in place');
        self::assertSame([], $installer->findStricterIndexes());
    }

    public function testExistingIndexesAreKeptAndDifferencesReported(): void
    {
        // as bin/mongodb/create_indexes.js of Exponential made them
        $this->connection->createIndexes('ezurlalias_ml', [['key' => ['link' => 1], 'name' => 'link_1']]);
        $this->connection->createIndexes('ezsection', [['key' => ['id' => 1], 'name' => 'id_1']]);

        $problems = (new SchemaInstaller($this->connection, new CollectionDefinitions()))->install();

        self::assertCount(1, $problems);
        self::assertStringContainsString('"id_1" of the collection "ezsection"', $problems[0]);
        $names = array_column($this->connection->listIndexes('ezurlalias_ml'), 'name');
        self::assertContains('link_1', $names);
        self::assertNotContains('ibexa_url_alias_ml_link', $names);
    }

    /**
     * The state of a database that an earlier version of Exponential made and that was not upgraded since: its unique
     * indexes count a missing value as a value.
     */
    public function testIndexesOfAnEarlierExponential(): void
    {
        $installer = $this->installOnIndexesOfExponential('earlier');

        self::assertSame(
            [
                'The index "ezcontentobject_remote_id" of the collection "ezcontentobject" accepts only one document '
                . 'without a value in "remote_id"',
            ],
            $installer->findStricterIndexes()
        );

        $this->connection->insert('ezcontentobject', ['id' => 1, 'remote_id' => 'one']);
        $this->connection->insert('ezcontentobject', ['id' => 2, 'remote_id' => 'two']);
        $this->connection->insert('ezcontentobject', ['id' => 3]);
        $this->expectException(DuplicateKeyException::class);
        $this->connection->insert('ezcontentobject', ['id' => 4]);
    }

    /**
     * The state of a database that the present Exponential made, or upgraded: its unique indexes leave out documents
     * without a value, as those of the Platform do.
     */
    public function testIndexesOfThePresentExponential(): void
    {
        $installer = $this->installOnIndexesOfExponential('present');

        self::assertSame([], $installer->findStricterIndexes());

        $this->connection->insert('ezcontentobject', ['id' => 1]);
        $this->connection->insert('ezcontentobject', ['id' => 2]);
        $this->connection->insert('ezcontentobject', ['id' => 3, 'remote_id' => 'same']);
        $this->expectException(DuplicateKeyException::class);
        $this->connection->insert('ezcontentobject', ['id' => 4, 'remote_id' => 'same']);
    }

    /**
     * The indexes are made by the classes of Exponential.
     */
    private function installOnIndexesOfExponential(string $state): SchemaInstaller
    {
        $file = (string)getenv('EXPONENTIAL_SCHEMA');
        if ($file === '') {
            self::markTestSkipped('The environment variable EXPONENTIAL_SCHEMA names no file');
        }
        $command = [PHP_BINARY, __DIR__ . '/_fixtures/create_exponential_indexes.php', $this->url, $file, $state];
        exec(implode(' ', array_map('escapeshellarg', $command)) . ' 2>&1', $output, $exitCode);
        self::assertSame(0, $exitCode, implode("\n", $output));
        $before = $this->connection->listIndexes('ezcontentobject');
        self::assertContains('ezcontentobject_remote_id', array_column($before, 'name'));

        $installer = new SchemaInstaller($this->connection, new CollectionDefinitions());
        self::assertSame([], $installer->install());
        self::assertSame($before, array_intersect_key($this->connection->listIndexes('ezcontentobject'), $before));

        return $installer;
    }

    public function testUniqueIndexesInAnotherForm(): void
    {
        $this->connection->createIndexes('ezcontentobject', [[
            'key' => ['remote_id' => 1],
            'name' => 'ezcontentobject_remote_id',
            'unique' => true,
            'partialFilterExpression' => ['status' => 1],
        ]]);
        // as bin/mongodb/create_indexes.js of Exponential makes it
        $this->connection->createIndexes('ezurlalias_ml', [['key' => ['id' => 1], 'name' => 'id_1', 'unique' => true]]);

        $installer = new SchemaInstaller($this->connection, new CollectionDefinitions());

        self::assertSame(
            ['The index "ezcontentobject_remote_id" of the collection "ezcontentobject" exists in another form'],
            $installer->install()
        );
        self::assertContains(
            'The index "id_1" of the collection "ezurlalias_ml" accepts only one document for each value of "id"',
            $installer->findStricterIndexes()
        );
    }

    public function testSeveralContentItemsCanBeWithoutARemoteId(): void
    {
        (new SchemaInstaller($this->connection, new CollectionDefinitions()))->install();

        $this->connection->insert('ezcontentobject', ['id' => 1]);
        $this->connection->insert('ezcontentobject', ['id' => 2]);
        $this->connection->insert('ezcontentobject', ['id' => 3, 'remote_id' => null]);
        $this->connection->insert('ezcontentobject', ['id' => 4, 'remote_id' => null]);
        $this->connection->insert('ezcontentobject', ['id' => 5, 'remote_id' => 'same']);
        self::assertSame(5, $this->connection->count('ezcontentobject', []));

        $this->expectException(DuplicateKeyException::class);
        $this->connection->insert('ezcontentobject', ['id' => 6, 'remote_id' => 'same']);
    }

    public function testContentIsFoundByItsRemoteIdThroughTheIndex(): void
    {
        (new SchemaInstaller($this->connection, new CollectionDefinitions()))->install();
        $this->connection->insert('ezcontentobject', ['id' => 1, 'remote_id' => 'one']);

        foreach (['one', ['$in' => ['one']], ['$in' => ['one', 'two']]] as $condition) {
            $plan = $this->connection->runOutsideTransaction([
                'explain' => ['find' => 'ezcontentobject', 'filter' => ['remote_id' => $condition]],
                'verbosity' => 'queryPlanner',
            ]);
            self::assertStringContainsString('"ezcontentobject_remote_id"', (string)json_encode($plan));
        }
    }
}
