<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

/*
 * Another connection that changes the rows a failed statement had in its hands. The address of the database is in the
 * environment, see TestServer.
 */

use Ibexa\Tests\DoctrineSchema\Database\Resilience\TestServer;

require __DIR__ . '/../../../../../vendor/autoload.php';

$server = TestServer::find() ?? exit(2);
$server->connect()->executeStatement('UPDATE resilience SET total = 7 WHERE id IN (1, 2)');
