<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\MongoDb\Exception;

use Doctrine\DBAL\Exception as DBALException;

/**
 * The server refused an operation or could not be reached.
 */
final class OperationFailedException extends MongoDbException implements DBALException {}
