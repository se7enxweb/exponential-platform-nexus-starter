<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\MongoDb\Exception;

use Doctrine\DBAL\Exception as DBALException;

/**
 * A document with the same key exists already.
 */
final class DuplicateKeyException extends MongoDbException implements DBALException {}
