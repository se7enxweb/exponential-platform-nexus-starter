<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Oracle;

use OCILob;

/**
 * A long text the server has no room for.
 */
final class FailingLob extends OCILob
{
    public static bool $isUsed = false;

    public static bool $isFreed = false;

    public function writeTemporary(
        string $data,
        int $type = OCI_TEMP_CLOB
    ): bool {
        return false;
    }

    public function free(): bool
    {
        self::$isFreed = true;

        return true;
    }
}
