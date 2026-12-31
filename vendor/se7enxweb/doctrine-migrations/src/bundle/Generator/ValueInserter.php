<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineMigrations\Generator;

use Closure;
use Doctrine\DBAL\SQL\Parser\Visitor;

/**
 * Collects the parts of a statement and puts the values in place of the placeholders.
 *
 * Like Doctrine, it ignores a named value that the statement never uses.
 */
final class ValueInserter implements Visitor
{
    private string $sql = '';

    private int $position = 0;

    private bool $isValueMissing = false;

    private bool $isOperatorOpen = false;

    /**
     * @param array<int|string, array{mixed, mixed}> $values value and type, by position from 0 on or by name with the colon
     * @param Closure(mixed, mixed): string $toLiteral writes a value of a type as SQL
     */
    public function __construct(
        private readonly array $values,
        private readonly Closure $toLiteral,
    ) {
    }

    public function acceptPositionalParameter(string $sql): void
    {
        $this->insert($this->position++);
    }

    public function acceptNamedParameter(string $sql): void
    {
        $this->insert($sql);
    }

    public function acceptOther(string $sql): void
    {
        // The operator "?" of PostgreSQL is written as "??" in a statement with values. Each half arrives alone.
        if ($sql === '?') {
            $this->isOperatorOpen = !$this->isOperatorOpen;
            if (!$this->isOperatorOpen) {
                return;
            }
        }

        $this->sql .= $sql;
    }

    /**
     * Returns null if a placeholder has no value or a value by position has no placeholder.
     */
    public function getSql(): ?string
    {
        $positions = count(array_filter(array_keys($this->values), 'is_int'));

        return $this->isValueMissing || $this->position < $positions ? null : $this->sql;
    }

    private function insert(int|string $placeholder): void
    {
        if (!isset($this->values[$placeholder])) {
            $this->isValueMissing = true;

            return;
        }

        [$value, $type] = $this->values[$placeholder];
        $this->sql .= ($this->toLiteral)($value, $type);
    }
}
