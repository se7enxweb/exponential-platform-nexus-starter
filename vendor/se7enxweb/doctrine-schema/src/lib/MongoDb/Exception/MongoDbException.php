<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\MongoDb\Exception;

use RuntimeException;

/**
 * An operation on the MongoDB database failed.
 *
 * What an SQL database reports as an error too is also an exception of Doctrine DBAL, so callers treat it alike. A
 * conflict of two transactions and a server without transactions are not: callers try again, or show the message.
 */
class MongoDbException extends RuntimeException {}
