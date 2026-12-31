<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

/**
 * Place of a parameter in a statement.
 *
 * @internal
 */
final readonly class OracleSqlParameter implements OracleSqlPart
{
    public function __construct(
        public int|string $key,
        public string $bindName,
    ) {}

    public function render(
        array $texts,
        array &$bindNames
    ): string {
        $bindNames[$this->key] = $this->bindName;

        return ':' . $this->bindName;
    }

    public function getText(array $texts): ?string
    {
        return $texts[$this->key] ?? null;
    }
}
