<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\MongoDb\Exception;

use Doctrine\DBAL\Exception as DBALException;

/**
 * A field that always needs a value got none.
 */
final class MissingValueException extends MongoDbException implements DBALException
{
    public static function create(
        string $collection,
        string $field
    ): self {
        return new self(sprintf('The field "%s" of the collection "%s" needs a value', $field, $collection));
    }
}
