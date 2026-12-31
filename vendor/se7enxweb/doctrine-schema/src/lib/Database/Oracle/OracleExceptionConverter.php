<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

use Doctrine\DBAL\Driver\API\ExceptionConverter;
use Doctrine\DBAL\Driver\Exception;
use Doctrine\DBAL\Exception\ConnectionLost;
use Doctrine\DBAL\Exception\DeadlockException;
use Doctrine\DBAL\Exception\DriverException;
use Doctrine\DBAL\Exception\LockWaitTimeoutException;
use Doctrine\DBAL\Exception\NotNullConstraintViolationException;
use Doctrine\DBAL\Query;

/**
 * Knows the errors Doctrine leaves unnamed: deadlock, lock timeout and lost connection.
 *
 * @internal
 */
final readonly class OracleExceptionConverter implements ExceptionConverter
{
    public function __construct(private ExceptionConverter $innerConverter) {}

    public function convert(
        Exception $exception,
        ?Query $query
    ): DriverException {
        return match ($exception->getCode()) {
            // deadlock; transaction could not be serialized
            60, 8177 => new DeadlockException($exception, $query),
            54, 30006 => new LockWaitTimeoutException($exception, $query),
            28, 1012, 1089, 1092, 3113, 3114, 3135 => new ConnectionLost($exception, $query),
            1407 => new NotNullConstraintViolationException($exception, $query),
            default => $this->innerConverter->convert($exception, $query),
        };
    }
}
