<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

use Ibexa\DoctrineSchema\MongoDb\Connection;
use Ibexa\DoctrineSchema\MongoDb\ConnectionSettings;

require dirname(__DIR__, 4) . '/vendor/autoload.php';

$connection = new Connection(ConnectionSettings::fromUrl($_SERVER['argv'][1]));
$connection->beginTransaction();
$connection->insert('ezsection', ['id' => 4]);

$processId = pcntl_fork();
if ($processId === 0) {
    // The document of the open transaction is not seen here
    echo 'child: ', $connection->count('ezsection'), ' documents, ';
    $connection->beginTransaction();
    $connection->insert('ezsection', ['id' => 5]);
    $connection->commit();
    echo "wrote one\n";
    exit(0);
}

pcntl_waitpid($processId, $status);
if (pcntl_wexitstatus($status) !== 0) {
    exit(1);
}
$connection->commit();
echo "parent: committed\n";
