<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

/*
 * The other side of a deadlock. It holds row 2, waits until the test holds row 1 and then asks for row 1.
 *
 * It changes many more rows than the test, and starts to wait later: so every database ends the test's statement, not
 * this one. The address of the database is in the environment, see TestServer.
 */

use Doctrine\DBAL\Exception\DriverException;
use Ibexa\Tests\DoctrineSchema\Database\Resilience\TestServer;

require __DIR__ . '/../../../../../vendor/autoload.php';

$server = TestServer::find() ?? exit(2);
$rival = $server->connect();
$probe = $server->connect();
$isRowOneHeld = match ($server->kind) {
    TestServer::MYSQL, TestServer::POSTGRESQL => static function () use ($probe): bool {
        try {
            $probe->fetchOne('SELECT id FROM resilience WHERE id = 1 FOR UPDATE NOWAIT');
        } catch (DriverException) {
            return true;
        }

        return false;
    },
    // the test waits for row 2, so it has row 1
    default => static fn (): bool => $server->countWaitingSessions() > 0,
};

$rival->beginTransaction();
$rival->executeStatement('UPDATE resilience SET total = total + 10 WHERE id >= 2');
echo "ready\n";

$isHeld = false;
$end = microtime(true) + 20;
while (!$isHeld && microtime(true) < $end) {
    $isHeld = $isRowOneHeld();
    usleep(5000);
}
if (!$isHeld) {
    fwrite(STDERR, 'The test never asked for row 1.');
    exit(1);
}

// the test now waits for row 2
usleep(300_000);
$rival->executeStatement('UPDATE resilience SET total = total + 10 WHERE id = 1');
$rival->commit();
