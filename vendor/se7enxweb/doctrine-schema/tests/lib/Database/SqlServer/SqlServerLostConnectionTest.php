<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\SqlServer;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception\ConnectionLost;
use Ibexa\DoctrineSchema\Database\SqlServer\SqlServerConnection;
use Ibexa\DoctrineSchema\Database\SqlServer\SqlServerExceptionConverter;
use Ibexa\Tests\DoctrineSchema\Database\Resilience\TestServer;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;

/**
 * Microsoft's ODBC driver opens an idle connection again by itself when the server has ended it. Nothing of the
 * repository is switched on here.
 */
#[CoversClass(SqlServerConnection::class)]
#[CoversClass(SqlServerExceptionConverter::class)]
final class SqlServerLostConnectionTest extends TestCase
{
    private TestServer $server;

    protected function setUp(): void
    {
        $server = TestServer::find();
        if ($server?->kind !== TestServer::SQL_SERVER) {
            self::markTestSkipped('SQLSERVER_DATABASE_URL is not set.');
        }

        $this->server = $server;
        $connection = $server->connect();
        $server->dropTable($connection, 'ds_lost');
        $connection->executeStatement('CREATE TABLE ds_lost (id INTEGER NOT NULL PRIMARY KEY, total INTEGER NOT NULL)');
        $connection->executeStatement('INSERT INTO ds_lost (id, total) VALUES (1, 0)');
    }

    public function testDriverGoesOnWithAnIdleConnectionAndWritesOnce(): void
    {
        $connection = $this->server->connect();
        $before = $this->server->cut($connection);
        $connection->executeStatement('UPDATE ds_lost SET total = total + 1 WHERE id = 1');

        self::assertSame(1, $this->getTotal());
        self::assertNotSame($before, $this->server->getSessionId($connection));
    }

    public function testLostTransactionIsReportedAndLeavesNothing(): void
    {
        $connection = $this->server->connect();
        $connection->beginTransaction();
        $connection->executeStatement('UPDATE ds_lost SET total = total + 1 WHERE id = 1');
        $this->server->cut($connection);

        $this->assertIsLost($connection, 'UPDATE ds_lost SET total = total + 5 WHERE id = 1');
        self::assertSame(0, $this->getTotal());
    }

    public function testConnectionThatCannotBeRestoredIsReportedAsLost(): void
    {
        $connection = $this->server->connect();
        // a session with a temporary table is one the driver does not open again
        $connection->executeStatement('CREATE TABLE #ds_lost (id INTEGER NOT NULL)');
        $this->server->cut($connection);

        $this->assertIsLost($connection, 'UPDATE ds_lost SET total = total + 1 WHERE id = 1');
        self::assertSame(0, $this->getTotal());
    }

    private function assertIsLost(
        Connection $connection,
        string $sql
    ): void {
        try {
            $connection->executeStatement($sql);
            self::fail('What the session had is gone, so the caller has to hear of it.');
        } catch (ConnectionLost $exception) {
            self::assertNotSame('', $exception->getMessage());
        }
    }

    private function getTotal(): int
    {
        return (int)$this->server->connect()->fetchOne('SELECT total FROM ds_lost WHERE id = 1');
    }
}
