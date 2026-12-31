<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

/**
 * SQL with the parameters and conditions in it.
 *
 * @internal
 */
final readonly class OracleSqlFragment implements OracleSqlPart
{
    /**
     * @param list<string|OracleSqlPart> $parts
     * @param string|null $text the value, when the fragment is nothing but a text in quotes
     * @param OracleSqlPart|null $changedCaseOf the value, when the fragment is nothing but LOWER() or UPPER() of it
     */
    public function __construct(
        private array $parts,
        private ?string $text = null,
        private ?OracleSqlPart $changedCaseOf = null,
    ) {}

    public function render(
        array $texts,
        array &$bindNames
    ): string {
        $sql = '';
        foreach ($this->parts as $part) {
            $sql .= is_string($part) ? $part : $part->render($texts, $bindNames);
        }

        return $sql;
    }

    public function getText(array $texts): ?string
    {
        // whether it is empty, or has wildcards only, does not depend on the case
        return $this->text ?? $this->changedCaseOf?->getText($texts);
    }
}
