<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

/**
 * A comparison, written so that it gives the answer the other databases give.
 *
 * Oracle keeps an empty text as NULL, and a comparison with NULL is neither true nor false:
 * a <> 'x' would leave out the rows where a is empty, and a = '' would find none.
 * So a comparison with a text says what is meant for a row without one. Whether a value is a text is
 * known when the statement is executed; a comparison with a number stays as it is. A text that is a number counts as
 * one: Doctrine binds an id without a type as a text, and a column without a number is no smaller number.
 *
 * @internal
 */
final readonly class OracleSqlCondition implements OracleSqlPart
{
    /** Oracle before 23ai takes 1,000 values in a list. */
    private const int MAX_LIST_LENGTH = 1000;

    /** Longest text Oracle compares as a text. */
    private const int MAX_TEXT_BYTES = 4000;

    /**
     * @param string $operator =, <>, <, <=, >, >=, LIKE, NOT LIKE, IN or NOT IN
     * @param list<OracleSqlPart> $right one value, or the values of the list
     * @param string $suffix ESCAPE of a LIKE
     * @param bool $isNegated whether the condition stands in a NOT (...), where "unknown" is no "false"
     * @param bool $isLongText whether one of the sides is a CLOB, which Oracle compares with a function only
     */
    public function __construct(
        private OracleSqlPart $left,
        private string $operator,
        private array $right,
        private string $suffix = '',
        private bool $isNegated = false,
        private bool $isLongText = false,
    ) {}

    public function render(
        array $texts,
        array &$bindNames
    ): string {
        $left = $this->left->render($texts, $bindNames);
        $hasEmptyText = false;
        $hasText = false;
        $isPattern = $this->operator === 'LIKE' || $this->operator === 'NOT LIKE';
        $values = [];
        foreach ($this->right as $value) {
            $text = $value->getText($texts);
            if ($text === '') {
                $hasEmptyText = true;
            } else {
                $hasText = $hasText || ($text !== null && ($isPattern || !is_numeric($text)));
                $values[] = $value;
            }
        }

        if ($this->operator === 'IN' || $this->operator === 'NOT IN') {
            return $this->renderList($left, $values, $hasText, $hasEmptyText, $texts, $bindNames);
        }

        if ($hasEmptyText) {
            return match ($this->operator) {
                '=', '<=', 'LIKE' => $left . ' IS NULL',
                '<>', '>', 'NOT LIKE' => $left . ' IS NOT NULL',
                '<' => '1 = 0',
                default => '1 = 1',
            };
        }

        $condition = $this->compare($left, $values[0], $texts, $bindNames);
        if (!$hasText) {
            return $condition;
        }

        // what the condition says about an empty text
        $matchesEmptyText = match ($this->operator) {
            '<>', '<', '<=' => true,
            'LIKE' => trim((string)$values[0]->getText($texts), '%') === '',
            'NOT LIKE' => trim((string)$values[0]->getText($texts), '%') !== '',
            default => false,
        };

        return $this->addEmptyText($left, $condition, $matchesEmptyText);
    }

    public function getText(array $texts): ?string
    {
        return null;
    }

    /**
     * @param list<OracleSqlPart> $values without empty texts
     * @param array<int|string, string> $texts
     * @param array<int|string, string> $bindNames
     */
    private function renderList(
        string $left,
        array $values,
        bool $hasText,
        bool $hasEmptyText,
        array $texts,
        array &$bindNames
    ): string {
        $isIn = $this->operator === 'IN';
        if ($values === []) {
            return $left . ($isIn ? ' IS NULL' : ' IS NOT NULL');
        }

        $conditions = [];
        $short = [];
        foreach ($values as $value) {
            if ($this->isLong($value, $texts)) {
                $conditions[] = $this->compareLongTexts($left, $isIn ? '=' : '<>', $value->render($texts, $bindNames));
            } else {
                $short[] = $value->render($texts, $bindNames);
            }
        }
        foreach (array_chunk($short, self::MAX_LIST_LENGTH) as $chunk) {
            $conditions[] = sprintf('%s %s (%s)', $left, $this->operator, implode(', ', $chunk));
        }

        $condition = implode($isIn ? ' OR ' : ' AND ', $conditions);
        if (count($conditions) > 1) {
            $condition = '(' . $condition . ')';
        }

        if ($hasEmptyText) {
            return sprintf($isIn ? '(%s OR %s IS NULL)' : '(%s AND %s IS NOT NULL)', $condition, $left);
        }

        return $hasText ? $this->addEmptyText($left, $condition, !$isIn) : $condition;
    }

    private function addEmptyText(
        string $left,
        string $condition,
        bool $matchesEmptyText
    ): string {
        if ($matchesEmptyText) {
            return sprintf('(%s OR %s IS NULL)', $condition, $left);
        }

        return $this->isNegated ? sprintf('(%s AND %s IS NOT NULL)', $condition, $left) : $condition;
    }

    /**
     * @param array<int|string, string> $texts
     * @param array<int|string, string> $bindNames
     */
    private function compare(
        string $left,
        OracleSqlPart $value,
        array $texts,
        array &$bindNames
    ): string {
        $right = $value->render($texts, $bindNames);
        $isLike = $this->operator === 'LIKE' || $this->operator === 'NOT LIKE';

        return !$isLike && $this->isLong($value, $texts)
            ? $this->compareLongTexts($left, $this->operator, $right)
            : $left . ' ' . $this->operator . ' ' . $right . $this->suffix;
    }

    private function compareLongTexts(
        string $left,
        string $operator,
        string $right
    ): string {
        return sprintf('DBMS_LOB.COMPARE(TO_CLOB(%s), TO_CLOB(%s)) %s 0', $left, $right, $operator);
    }

    /**
     * @param array<int|string, string> $texts
     */
    private function isLong(
        OracleSqlPart $value,
        array $texts
    ): bool {
        return $this->isLongText || strlen((string)$value->getText($texts)) > self::MAX_TEXT_BYTES;
    }
}
