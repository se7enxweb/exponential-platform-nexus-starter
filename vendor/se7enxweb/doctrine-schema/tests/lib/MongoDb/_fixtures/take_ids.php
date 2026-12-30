<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

use Ibexa\DoctrineSchema\MongoDb\Connection;
use Ibexa\DoctrineSchema\MongoDb\ConnectionSettings;
use Ibexa\DoctrineSchema\MongoDb\IdGenerator;

require dirname(__DIR__, 4) . '/vendor/autoload.php';

[, $url, $number] = $_SERVER['argv'];

$generator = new IdGenerator(new Connection(ConnectionSettings::fromUrl($url)));
for ($i = 0; $i < (int)$number; ++$i) {
    echo $generator->next('ezcontentobject'), "\n";
}
