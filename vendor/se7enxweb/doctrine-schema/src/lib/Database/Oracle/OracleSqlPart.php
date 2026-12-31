<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

/**
 * Piece of a statement that is known only together with the values of the parameters.
 *
 * @internal
 */
interface OracleSqlPart
{
    /**
     * @param array<int|string, string> $texts parameters that hold a text, an empty one included
     * @param array<int|string, string> $bindNames gets the name in the statement per key of each parameter used
     */
    public function render(
        array $texts,
        array &$bindNames
    ): string;

    /**
     * The text this piece stands for, null when it is anything else than one text.
     *
     * @param array<int|string, string> $texts
     */
    public function getText(array $texts): ?string;
}
