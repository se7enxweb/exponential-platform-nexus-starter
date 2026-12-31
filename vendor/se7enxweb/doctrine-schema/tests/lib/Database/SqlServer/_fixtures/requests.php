<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

use Ibexa\Tests\DoctrineSchema\Database\Resilience\TestServer;
use Ibexa\Tests\DoctrineSchema\Database\SqlServer\SqlServerConnectionStartTest;

// Every request of the built-in server begins with empty statics, in a process that lives on, like a worker of PHP-FPM.
require __DIR__ . '/../../../../../vendor/autoload.php';

$server = TestServer::find() ?? throw new RuntimeException('There is no server.');
$connection = $server->connect();
$answer = [
    'process' => getmypid(),
    'connection' => $connection->fetchOne(SqlServerConnectionStartTest::CONNECTION_SQL),
    'state' => $connection->fetchAssociative(SqlServerConnectionStartTest::STATE_SQL),
];

if (($_SERVER['REQUEST_URI'] ?? '') === '/leave') {
    foreach (SqlServerConnectionStartTest::LEFT_BEHIND as $sql) {
        $connection->executeStatement($sql);
    }
    $native = $connection->getNativeConnection();
    if (!is_resource($native) || !sqlsrv_begin_transaction($native)) {
        throw new RuntimeException('No transaction was opened.');
    }
} else {
    $answer['rows'] = $connection->executeStatement('INSERT INTO ds_start (id) VALUES (1), (2)');
}

echo json_encode($answer, JSON_THROW_ON_ERROR);
