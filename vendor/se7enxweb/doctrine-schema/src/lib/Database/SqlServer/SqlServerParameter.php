<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\SqlServer;

/**
 * Place of a parameter in a statement.
 *
 * @internal
 */
final readonly class SqlServerParameter
{
    public function __construct(public int|string $key) {}
}
