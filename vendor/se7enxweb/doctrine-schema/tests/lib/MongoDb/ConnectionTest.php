<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\MongoDb;

use Ibexa\DoctrineSchema\MongoDb\Connection;
use Ibexa\DoctrineSchema\MongoDb\ConnectionSettings;
use Ibexa\DoctrineSchema\MongoDb\Exception\DuplicateKeyException;
use Ibexa\DoctrineSchema\MongoDb\Exception\MongoDbException;
use Ibexa\DoctrineSchema\MongoDb\Exception\OperationFailedException;
use Ibexa\DoctrineSchema\MongoDb\Exception\TransactionConflictException;
use Ibexa\DoctrineSchema\MongoDb\Exception\TransactionsNotSupportedException;
use Ibexa\DoctrineSchema\MongoDb\Exception\TransactionTooLongException;
use LogicException;
use PHPUnit\Framework\Attributes\CoversClass;
use Throwable;

#[CoversClass(Connection::class)]
final class ConnectionTest extends BaseMongoDbTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->connection->createIndexes(
            'ezsection',
            [['key' => ['id' => 1], 'name' => 'PRIMARY', 'unique' => true]]
        );
        $this->connection->insertMany(
            'ezsection',
            [
                ['id' => 1, 'name' => 'Standard', 'identifier' => 'standard'],
                ['id' => 2, 'name' => 'Users', 'identifier' => 'users'],
                ['id' => 3, 'name' => 'Media', 'identifier' => 'media'],
            ]
        );
    }

    public function testFindGivesPlainRowsWithoutTheInternalId(): void
    {
        self::assertSame(
            [
                ['id' => 3, 'name' => 'Media', 'identifier' => 'media'],
                ['id' => 2, 'name' => 'Users', 'identifier' => 'users'],
            ],
            $this->connection->find('ezsection', ['id' => ['$gt' => 1]], ['sort' => ['id' => -1]])
        );
        self::assertSame(
            ['name' => 'Users'],
            $this->connection->findOne('ezsection', ['id' => 2], ['projection' => ['name' => 1]])
        );
        self::assertNull($this->connection->findOne('ezsection', ['id' => 99]));
        self::assertSame([], $this->connection->find('not_there'));
    }

    public function testServerVersion(): void
    {
        $version = $this->connection->getServerVersion();

        self::assertMatchesRegularExpression('/^\d+\.\d+/', $version);
        self::assertTrue(version_compare($version, Connection::LOWEST_SERVER_VERSION, '>='));
    }

    public function testMoreRowsThanOneAnswerOfTheServerHolds(): void
    {
        $documents = [];
        for ($id = 1; $id <= 2500; ++$id) {
            $documents[] = ['id' => $id];
        }
        $this->connection->insertMany('ezurl', $documents);

        self::assertCount(2500, $this->connection->find('ezurl'));
        self::assertCount(2500, $this->connection->aggregate('ezurl', [['$sort' => ['id' => 1]]]));
        self::assertSame(2500, $this->connection->count('ezurl'));
    }

    public function testChangingDocuments(): void
    {
        self::assertSame(2, $this->connection->update('ezsection', ['id' => ['$lt' => 3]], ['$set' => ['name' => 'X']]));
        self::assertSame(2, $this->connection->count('ezsection', ['name' => 'X']));

        self::assertSame(
            2,
            $this->connection->updateEach(
                'ezsection',
                [
                    [['id' => 1], ['$set' => ['name' => 'A']]],
                    [['id' => 2], ['$set' => ['name' => 'B']]],
                    [['id' => 99], ['$set' => ['name' => 'C']]],
                ]
            )
        );
        self::assertSame('B', $this->connection->findOne('ezsection', ['id' => 2])['name'] ?? null);

        self::assertSame(1, $this->connection->delete('ezsection', ['id' => 1]));
        self::assertSame(2, $this->connection->count('ezsection'));
    }

    public function testUpsertCreatesOnceAndChangesAfterwards(): void
    {
        $this->connection->upsert('ezsite_data', ['name' => 'release'], ['value' => '1']);
        $this->connection->upsert('ezsite_data', ['name' => 'release'], ['value' => '2']);

        self::assertSame([['name' => 'release', 'value' => '2']], $this->connection->find('ezsite_data'));

        $this->expectException(LogicException::class);
        $this->connection->upsert('ezsite_data', ['name' => null], ['value' => '3']);
    }

    public function testDuplicateKeyHasItsOwnException(): void
    {
        $this->expectException(DuplicateKeyException::class);
        $this->connection->insert('ezsection', ['id' => 1, 'name' => 'Again']);
    }

    public function testCommittedTransactionIsStored(): void
    {
        $this->connection->beginTransaction();
        $this->connection->insert('ezsection', ['id' => 4]);
        $this->connection->delete('ezsection', ['id' => 1]);

        self::assertSame(3, $this->connection->count('ezsection'), 'The transaction sees its own changes');
        self::assertNotNull($this->connection->findOne('ezsection', ['id' => 4]));
        self::assertNull($this->connect()->findOne('ezsection', ['id' => 4]), 'Others see them after the commit');

        $this->connection->commit();

        self::assertFalse($this->connection->isTransactionActive());
        self::assertNotNull($this->connect()->findOne('ezsection', ['id' => 4]));
        self::assertNull($this->connect()->findOne('ezsection', ['id' => 1]));
    }

    public function testRolledBackTransactionLeavesNothing(): void
    {
        $this->connection->beginTransaction();
        $this->connection->insert('ezsection', ['id' => 4]);
        $this->connection->update('ezsection', ['id' => 1], ['$set' => ['name' => 'Changed']]);
        $this->connection->rollBack();

        self::assertSame(3, $this->connection->count('ezsection'));
        self::assertSame('Standard', $this->connection->findOne('ezsection', ['id' => 1])['name'] ?? null);
    }

    public function testInnerTransactionsBelongToTheOuterOne(): void
    {
        $this->connection->beginTransaction();
        $this->connection->beginTransaction();
        $this->connection->insert('ezsection', ['id' => 4]);
        $this->connection->commit();

        self::assertTrue($this->connection->isTransactionActive());
        self::assertNull($this->connect()->findOne('ezsection', ['id' => 4]));

        $this->connection->commit();
        self::assertNotNull($this->connect()->findOne('ezsection', ['id' => 4]));
    }

    public function testInnerRollBackPreventsTheCommit(): void
    {
        $this->connection->beginTransaction();
        $this->connection->insert('ezsection', ['id' => 4]);
        $this->connection->beginTransaction();
        $this->connection->rollBack();

        $this->assertCommitIsRefused();

        $this->connection->rollBack();
        self::assertNull($this->connection->findOne('ezsection', ['id' => 4]));
    }

    public function testFailedOperationPreventsTheCommit(): void
    {
        $this->connection->beginTransaction();
        $this->connection->insert('ezsection', ['id' => 4]);
        $refused = false;
        try {
            $this->connection->insert('ezsection', ['id' => 1]);
        } catch (DuplicateKeyException) {
            $refused = true;
        }
        self::assertTrue($refused, 'An id was stored twice');

        $this->assertCommitIsRefused();

        $this->connection->rollBack();
        self::assertSame(3, $this->connection->count('ezsection'));

        $this->connection->beginTransaction();
        $this->connection->insert('ezsection', ['id' => 4]);
        $this->connection->commit();
        self::assertSame(4, $this->connection->count('ezsection'), 'The connection works on after a failure');
    }

    public function testATransactionThatTakesTooLong(): void
    {
        $url = substr($this->url, 0, (int)strrpos($this->url, '/')) . '/admin';
        $admin = new Connection(ConnectionSettings::fromUrl($url));
        $parameter = 'transactionLifetimeLimitSeconds';
        $limit = $admin->runOutsideTransaction(['getParameter' => 1, $parameter => 1])[0][$parameter];
        $admin->runOutsideTransaction(['setParameter' => 1, $parameter => 1]);

        $message = null;
        try {
            $this->connection->beginTransaction();
            $this->connection->insert('ezsection', ['id' => 4]);
            for ($second = 0; $second < 20; ++$second) {
                sleep(1);
                $this->connection->count('ezsection');
            }
        } catch (TransactionTooLongException $e) {
            $message = $e->getMessage();
        } finally {
            $admin->runOutsideTransaction(['setParameter' => 1, $parameter => $limit]);
        }

        self::assertMatchesRegularExpression(
            '/after \d+ seconds, nothing was saved.*transactionLifetimeLimitSeconds allows 1 seconds/',
            (string)$message
        );
        $this->assertCommitIsRefused();
        $this->connection->rollBack();
        self::assertSame(3, $this->connection->count('ezsection'));
    }

    public function testTwoTransactionsOnTheSameDocument(): void
    {
        $other = $this->connect();
        $this->connection->beginTransaction();
        $other->beginTransaction();
        $this->connection->update('ezsection', ['id' => 1], ['$set' => ['name' => 'First']]);

        $message = null;
        try {
            $other->update('ezsection', ['id' => 1], ['$set' => ['name' => 'Second']]);
        } catch (TransactionConflictException $e) {
            $message = $e->getMessage();
        }
        self::assertStringContainsString('Try again', (string)$message);

        $other->rollBack();
        $this->connection->commit();
        self::assertSame('First', $other->findOne('ezsection', ['id' => 1])['name'] ?? null);

        $other->beginTransaction();
        $other->update('ezsection', ['id' => 1], ['$set' => ['name' => 'Second']]);
        $other->commit();
        self::assertSame('Second', $this->connection->findOne('ezsection', ['id' => 1])['name'] ?? null);
    }

    public function testNoIndexesInsideATransaction(): void
    {
        self::assertSame(['_id_', 'PRIMARY'], array_column($this->connection->listIndexes('ezsection'), 'name'));
        self::assertSame([], $this->connection->listIndexes('not_there'));
        self::assertSame(['ezsection'], $this->connection->listCollections());

        $this->connection->beginTransaction();
        $this->expectException(LogicException::class);
        $this->connection->createIndexes('ezsection', [['key' => ['name' => 1], 'name' => 'name']]);
    }

    public function testSingleServerReadsButRefusesTransactions(): void
    {
        $server = (string)getenv('MONGODB_STANDALONE_URL');
        if ($server === '') {
            self::markTestSkipped('MONGODB_STANDALONE_URL names no single MongoDB server');
        }

        $single = new Connection(ConnectionSettings::fromUrl(rtrim($server, '/') . '/exp_test_single'));

        self::assertTrue($this->connection->supportsTransactions());
        self::assertFalse($single->supportsTransactions());
        self::assertSame([], $single->find('ezsection'));

        $this->expectException(TransactionsNotSupportedException::class);
        $this->expectExceptionMessage('replica set');
        $single->beginTransaction();
    }

    public function testAnUpdateWaitsForAnotherTransaction(): void
    {
        if (!function_exists('pcntl_fork') || !function_exists('pcntl_exec')) {
            self::markTestSkipped('Needs the PHP extension pcntl');
        }
        $processId = pcntl_fork();
        if ($processId === 0) {
            try {
                $this->connection->beginTransaction();
                $this->connection->update('ezsection', ['id' => 1], ['$set' => ['name' => 'Child']]);
                $this->connect()->insert('ezsection', ['id' => 99]);
                sleep(1);
                $this->connection->commit();
                $command = 'exit 0';
            } catch (Throwable $e) {
                $command = 'exit 1';
            }
            pcntl_exec('/bin/sh', ['-c', $command]);
        }

        for ($i = 0; $i < 100 && $this->connection->count('ezsection', ['id' => 99]) === 0; ++$i) {
            usleep(50000);
        }
        $this->connection->beginTransaction();
        self::assertSame('Standard', $this->connection->findOne('ezsection', ['id' => 1])['name'] ?? null);
        $number = $this->connection->getTransactionNumber();
        self::assertSame(
            1,
            $this->connection->updateWhenFree('ezsection', ['id' => 1], ['$set' => ['identifier' => 'parent']])
        );
        self::assertSame(
            ['id' => 1, 'name' => 'Child', 'identifier' => 'parent'],
            $this->connection->findOne('ezsection', ['id' => 1])
        );
        self::assertGreaterThan(
            $number,
            $this->connection->getTransactionNumber(),
            'What was kept from before the wait is old'
        );
        $this->connection->commit();
        pcntl_waitpid($processId, $status);
        self::assertSame(0, pcntl_wexitstatus($status));
    }

    public function testNothingIsRepeatedAfterAWrite(): void
    {
        $other = $this->connect();
        $other->beginTransaction();
        $other->update('ezsection', ['id' => 1], ['$set' => ['name' => 'Other']]);

        $this->connection->beginTransaction();
        $this->connection->insert('ezsection', ['id' => 4]);
        try {
            $this->connection->updateWhenFree('ezsection', ['id' => 1], ['$set' => ['name' => 'Second']]);
            self::fail('The transaction would have lost its first write');
        } catch (TransactionConflictException $e) {
            $this->assertCommitIsRefused();
        }
        $this->connection->rollBack();
        $other->commit();
        self::assertSame(3, $this->connection->count('ezsection'));
    }

    public function testForkedProcessHasAConnectionOfItsOwn(): void
    {
        if (!function_exists('pcntl_fork') || !function_exists('pcntl_exec')) {
            self::markTestSkipped('Needs the PHP extension pcntl');
        }
        $this->connection->delete('ezsection', []);
        $this->connection->insertMany('ezsection', [['id' => 1], ['id' => 2]]);
        $this->connection->beginTransaction();
        $this->connection->insert('ezsection', ['id' => 3]);

        $processId = pcntl_fork();
        if ($processId === 0) {
            try {
                // The transaction belongs to the parent, so what it wrote is not seen here
                $isRight = !$this->connection->isTransactionActive()
                    && $this->connection->count('ezsection') === 2
                    && $this->readsTheSameEveryTime(1);
            } catch (Throwable $e) {
                $isRight = false;
            }
            // Another program takes over, so nothing of this test run goes on in this process
            pcntl_exec('/bin/sh', ['-c', $isRight ? 'exit 0' : 'exit 1']);
        }

        $isRight = $this->readsTheSameEveryTime(2);
        pcntl_waitpid($processId, $status);
        self::assertTrue($isRight, 'The parent gets the answers to its own questions');
        self::assertSame(0, pcntl_wexitstatus($status), 'The new process gets the answers to its own questions');

        $this->connection->commit();
        self::assertSame(3, $this->connection->count('ezsection'));
    }

    /**
     * The end of a PHP process closes connections and sessions. Those of the parent have to stay open.
     */
    public function testTheTransactionOutlivesAForkedProcessThatEndsNormally(): void
    {
        if (!function_exists('pcntl_fork')) {
            self::markTestSkipped('Needs the PHP extension pcntl');
        }
        $command = [PHP_BINARY, __DIR__ . '/_fixtures/fork_in_transaction.php', $this->url];
        exec(implode(' ', array_map('escapeshellarg', $command)) . ' 2>&1', $output, $exitCode);

        self::assertSame(['child: 3 documents, wrote one', 'parent: committed'], $output);
        self::assertSame(0, $exitCode);
        self::assertSame(1, $this->connection->count('ezsection', ['id' => 4]), 'Written by the parent');
        self::assertSame(1, $this->connection->count('ezsection', ['id' => 5]), 'Written by the child');
    }

    private function readsTheSameEveryTime(int $id): bool
    {
        for ($i = 0; $i < 300; ++$i) {
            if ($this->connection->find('ezsection', ['id' => $id]) !== [['id' => $id]]) {
                return false;
            }
        }

        return true;
    }

    public function testRefusedCommandIsAnErrorOfTheDatabase(): void
    {
        $this->expectException(OperationFailedException::class);
        $this->connection->runOutsideTransaction(['noSuchCommand' => 1]);
    }

    private function assertCommitIsRefused(): void
    {
        $message = null;
        try {
            $this->connection->commit();
        } catch (MongoDbException $e) {
            $message = $e->getMessage();
        }
        self::assertStringContainsString('cannot be committed', (string)$message);
    }

    protected function tearDown(): void
    {
        while (isset($this->connection) && $this->connection->isTransactionActive()) {
            $this->connection->rollBack();
        }

        parent::tearDown();
    }
}
