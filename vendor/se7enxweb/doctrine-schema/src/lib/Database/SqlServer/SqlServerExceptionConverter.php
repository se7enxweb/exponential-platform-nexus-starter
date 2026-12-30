<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\SqlServer;

use Doctrine\DBAL\Driver\API\ExceptionConverter;
use Doctrine\DBAL\Driver\Exception;
use Doctrine\DBAL\Exception\ConnectionLost;
use Doctrine\DBAL\Exception\DeadlockException;
use Doctrine\DBAL\Exception\DriverException;
use Doctrine\DBAL\Exception\LockWaitTimeoutException;
use Doctrine\DBAL\Query;

/**
 * Knows the errors Doctrine leaves unnamed: deadlock, lock timeout and lost connection.
 *
 * @internal
 */
final readonly class SqlServerExceptionConverter implements ExceptionConverter
{
    /** SQLSTATE of a connection that broke while it was used. */
    private const string CONNECTION_LOST = '08S01';

    public function __construct(private ExceptionConverter $innerConverter) {}

    public function convert(
        Exception $exception,
        ?Query $query
    ): DriverException {
        if ($exception->getSQLState() === self::CONNECTION_LOST) {
            return new ConnectionLost($exception, $query);
        }

        return match ($exception->getCode()) {
            // chosen as the victim of a deadlock; two changes of the same row under snapshot isolation
            1205, 3960 => new DeadlockException($exception, $query),
            1222 => new LockWaitTimeoutException($exception, $query),
            default => $this->innerConverter->convert($exception, $query),
        };
    }
}
