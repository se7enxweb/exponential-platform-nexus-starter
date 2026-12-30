<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\MongoDb\Exception;

/**
 * The server does not run as a replica set, so it has no transactions.
 */
final class TransactionsNotSupportedException extends MongoDbException
{
    public static function create(): self
    {
        return new self(
            'MongoDB has to run as a replica set, because the platform needs transactions. One server can be a ' .
            'replica set of its own: set replication.replSetName in mongod.conf, restart the server and run ' .
            'rs.initiate() once.'
        );
    }
}
