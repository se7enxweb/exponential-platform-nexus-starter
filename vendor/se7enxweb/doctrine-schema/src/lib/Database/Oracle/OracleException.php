<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

use Doctrine\DBAL\Driver\AbstractException;
use Throwable;

/**
 * @internal
 */
final class OracleException extends AbstractException
{
    /**
     * @param resource|null $resource connection or statement, null for a connection that could not be opened
     */
    public static function fromResource($resource): self
    {
        $error = $resource === null ? oci_error() : oci_error($resource);
        if ($error === false) {
            return new self('Oracle reported an error without a message.');
        }

        return new self($error['message'], null, $error['code']);
    }

    public static function noIdentityValue(?Throwable $previous = null): self
    {
        return new self('The last INSERT gave no new id.', null, 0, $previous);
    }
}
