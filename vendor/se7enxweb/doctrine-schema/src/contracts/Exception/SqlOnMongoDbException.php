<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Exception;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception as DBALException;
use RuntimeException;

/**
 * Something asked for an SQL database on a site that stores its content in MongoDB.
 */
final class SqlOnMongoDbException extends RuntimeException implements DBALException
{
    public static function create(): self
    {
        $caller = self::findCaller();

        return new self(
            'This site stores its content in MongoDB, there is no SQL database to ask. '
            . ($caller === null ? 'What was called' : sprintf('"%s"', $caller))
            . ' does not support MongoDB.'
        );
    }

    /**
     * The class that called the connection. Other drivers may be wrapped around this one, they are not meant.
     */
    private static function findCaller(): ?string
    {
        $isCalled = false;
        foreach (debug_backtrace(DEBUG_BACKTRACE_IGNORE_ARGS) as $frame) {
            $class = $frame['class'] ?? '';
            $isCalled = $isCalled || $class === Connection::class;
            if ($isCalled && $class !== '' && !str_starts_with($class, 'Doctrine\\')) {
                return $class;
            }
        }

        return null;
    }
}
