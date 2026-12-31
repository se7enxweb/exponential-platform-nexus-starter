<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Exception;

use Doctrine\DBAL\Platforms\AbstractPlatform;
use RuntimeException;

final class UnsupportedDatabaseException extends RuntimeException
{
    public function __construct(AbstractPlatform $platform)
    {
        parent::__construct(sprintf('Unsupported database platform: %s', $platform::class));
    }
}
