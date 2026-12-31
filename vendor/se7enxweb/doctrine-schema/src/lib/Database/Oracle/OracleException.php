<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

use Doctrine\DBAL\Driver\AbstractException;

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

    /**
     * @param string|null $warning of the extension, with the error of the server if there was one
     */
    public static function fromUnreadValue(?string $warning): self
    {
        $isFromServer = preg_match('/ORA-(\d{5}):.*/s', (string)$warning, $error) === 1;

        return new self(
            'Oracle did not return a long text or a binary value: ' . ($isFromServer ? $error[0] : $warning ?? 'no reason given'),
            null,
            $isFromServer ? (int)$error[1] : 0
        );
    }
}
