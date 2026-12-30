<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

/**
 * Finds the comparisons in a statement.
 *
 * @internal
 */
final readonly class OracleSqlConditionReader
{
    private const array OPERATORS = ['=', '<>', '!=', '<', '<=', '>', '>='];

    /** What a comparison becomes when its sides change places. */
    private const array MIRRORED = ['<' => '>', '<=' => '>=', '>' => '<', '>=' => '<='];

    public function __construct(private OracleSqlOperandReader $operands) {}

    /**
     * @param list<array{string, string}> $tokens
     * @param array<string, true> $longTexts names of the columns that are a CLOB
     */
    public function read(
        array $tokens,
        array $longTexts = []
    ): OracleSqlFragment {
        $result = [];
        $depth = 0;
        /** @var array<int, bool> $isAssignment whether = gives a column its value, per depth of parentheses */
        $isAssignment = [0 => false];
        $isNegated = [0 => false];
        $previous = '';

        for ($i = 0, $count = count($tokens); $i < $count; ++$i) {
            [$type, $text] = $tokens[$i];
            $word = $type === 'word' ? strtoupper($text) : $text;

            if ($type === 'word' && $word === 'SET') {
                $isAssignment[$depth] = true;
            } elseif ($type === 'word' && $word === 'WHERE') {
                $isAssignment[$depth] = false;
            } elseif ($type === 'operator' && $text === '(') {
                $isNegated[$depth + 1] = $isNegated[$depth] || $previous === 'NOT';
                $isAssignment[++$depth] = false;
            } elseif ($type === 'operator' && $text === ')') {
                $depth = max(0, $depth - 1);
            }

            $isComparison = $type === 'operator'
                ? in_array($text, self::OPERATORS, true) && !($text === '=' && $isAssignment[$depth])
                : $type === 'word' && in_array($word, ['LIKE', 'IN'], true);
            if ($isComparison) {
                $condition = $this->readCondition($tokens, $i, $word, $result, $isNegated[$depth], $longTexts);
                if ($condition !== null) {
                    [$result, $i] = $condition;
                    $previous = '';
                    continue;
                }
            }

            $result[] = $tokens[$i];
            if ($type !== 'space') {
                $previous = $word;
            }
        }

        return $this->createFragment($result);
    }

    /**
     * @param list<array{string, string}> $tokens
     * @param list<array{string, mixed}> $before everything in front of the operator
     * @param array<string, true> $longTexts
     *
     * @return array{list<array{string, mixed}>, int}|null what is in front, with the condition, and its last position
     */
    private function readCondition(
        array $tokens,
        int $position,
        string $operator,
        array $before,
        bool $isNegated,
        array $longTexts
    ): ?array {
        $before = $this->removeSpaces($before);
        $isWord = $operator === 'LIKE' || $operator === 'IN';
        if ($isWord && $before !== [] && end($before)[0] === 'word' && strtoupper(end($before)[1]) === 'NOT') {
            array_pop($before);
            $operator = 'NOT ' . $operator;
        } elseif ($operator === '!=') {
            $operator = '<>';
        }

        $start = $this->operands->findCalculationStart($before);
        $right = $operator === 'IN' || $operator === 'NOT IN'
            ? $this->readList($tokens, $position + 1)
            : $this->readValue($tokens, $position + 1);
        if ($start === null || $right === null) {
            return null;
        }

        [$values, $end] = $right;
        $left = $this->removeSpaces(array_slice($before, $start));
        $isLongText = $this->isLongText($left, $longTexts);

        if (count($left) === 1 && $this->isValue($left[0])) {
            // 'x' = column
            if ($isWord || $this->isValue($values[0])) {
                return null;
            }
            $isLongText = $this->isLongText($values, $longTexts);
            [$left, $values] = [$values, $left];
            $operator = self::MIRRORED[$operator] ?? $operator;
        } elseif (!$isWord && !(count($values) === 1 && $this->isValue($values[0]))) {
            // two columns
            $isLongText = $isLongText || $this->isLongText($values, $longTexts);
            if (!$isLongText) {
                return null;
            }
            $values = [['fragment', $this->createFragment($values)]];
        } elseif (($operator === 'LIKE' || $operator === 'NOT LIKE') && !$this->isValue($values[0])) {
            // LOWER(?), or a column
            $values = [['fragment', $this->createFragment($values, $this->findChangedCase($values))]];
        }

        $suffix = '';
        if ($operator === 'LIKE' || $operator === 'NOT LIKE') {
            [$suffix, $end] = $this->readEscape($tokens, $end);
        }

        $result = array_slice($before, 0, $start);
        $result[] = ['condition', new OracleSqlCondition(
            $this->createFragment($left),
            $operator,
            array_map(
                fn (array $value): OracleSqlPart => $value[0] === 'fragment' ? $value[1] : $this->createValue($value),
                $values
            ),
            $suffix,
            $isNegated,
            $isLongText,
        )];

        return [$result, $end];
    }

    /**
     * @param list<array{string, string}> $tokens
     *
     * @return array{non-empty-list<array{string, mixed}>, int}|null tokens of the operand and its last position
     */
    private function readValue(
        array $tokens,
        int $position
    ): ?array {
        $range = $this->operands->read($tokens, $position);
        if ($range === null || $this->operands->isCalculatedFurther($tokens, $range[1])) {
            return null;
        }

        $value = array_slice($tokens, $range[0], $range[1] - $range[0] + 1);

        return $value === [] ? null : [$value, $range[1]];
    }

    /**
     * Reads a list of plain values. Null when there is anything else in the parentheses.
     *
     * @param list<array{string, string}> $tokens
     *
     * @return array{non-empty-list<array{string, mixed}>, int}|null values and position of the closing parenthesis
     */
    private function readList(
        array $tokens,
        int $position
    ): ?array {
        while (($tokens[$position][0] ?? null) === 'space') {
            ++$position;
        }

        if (($tokens[$position] ?? null) !== ['operator', '(']) {
            return null;
        }

        $values = [];
        $isValueNext = true;
        for ($count = count($tokens), ++$position; $position < $count; ++$position) {
            $token = $tokens[$position];
            if ($token[0] === 'space') {
                continue;
            }

            if ($token === ['operator', ')']) {
                return $values === [] || $isValueNext ? null : [$values, $position];
            }

            if ($isValueNext !== $this->isValue($token) || (!$isValueNext && $token !== ['operator', ','])) {
                return null;
            }

            if ($isValueNext) {
                $values[] = $token;
            }
            $isValueNext = !$isValueNext;
        }

        return null;
    }

    /**
     * @param list<array{string, string}> $tokens
     *
     * @return array{string, int}
     */
    private function readEscape(
        array $tokens,
        int $end
    ): array {
        $position = $end + 1;
        while (($tokens[$position][0] ?? null) === 'space') {
            ++$position;
        }

        if (($tokens[$position][0] ?? null) !== 'word' || strtoupper($tokens[$position][1]) !== 'ESCAPE') {
            return ['', $end];
        }

        $value = $this->operands->read($tokens, $position + 1);

        return $value !== null && $tokens[$value[0]][0] === 'text'
            ? [' ESCAPE ' . $tokens[$value[0]][1], $value[1]]
            : ['', $end];
    }

    /**
     * @param array{string, mixed} $token
     */
    private function isValue(array $token): bool
    {
        return in_array($token[0], ['named', 'positional', 'number', 'text'], true);
    }

    /**
     * @param list<array{string, mixed}> $operand
     * @param array<string, true> $longTexts
     */
    private function isLongText(
        array $operand,
        array $longTexts
    ): bool {
        $last = end($operand);

        return $last !== false
            && in_array($last[0], ['word', 'name'], true)
            && isset($longTexts[strtoupper(trim($last[1], '"'))]);
    }

    /**
     * @param list<array{string, mixed}> $tokens
     *
     * @return list<array{string, mixed}>
     */
    private function removeSpaces(array $tokens): array
    {
        while ($tokens !== [] && end($tokens)[0] === 'space') {
            array_pop($tokens);
        }

        return $tokens;
    }

    /**
     * @param array{string, mixed} $token
     */
    private function createValue(array $token): OracleSqlPart
    {
        [$type, $text] = $token;

        return match ($type) {
            'named' => new OracleSqlParameter(substr($text, 1), 'b_' . substr($text, 1)),
            'positional' => new OracleSqlParameter((int)$text, 'p' . $text),
            'text' => new OracleSqlFragment(
                [$text],
                str_replace("''", "'", substr($text, (int)strpos($text, "'") + 1, -1))
            ),
            default => new OracleSqlFragment([$text]),
        };
    }

    /**
     * The value in LOWER(value) or UPPER(value), null when it is anything else.
     *
     * @param list<array{string, mixed}> $tokens
     */
    private function findChangedCase(array $tokens): ?OracleSqlPart
    {
        $tokens = array_values(array_filter($tokens, static fn (array $token): bool => $token[0] !== 'space'));

        return count($tokens) === 4
            && $tokens[0][0] === 'word'
            && in_array(strtoupper($tokens[0][1]), ['LOWER', 'UPPER'], true)
            && $this->isValue($tokens[2])
                ? $this->createValue($tokens[2])
                : null;
    }

    /**
     * @param list<array{string, mixed}> $tokens
     */
    public function createFragment(
        array $tokens,
        ?OracleSqlPart $changedCaseOf = null
    ): OracleSqlFragment {
        $parts = [];
        $sql = '';
        foreach ($tokens as $token) {
            if ($token[0] === 'condition' || $token[0] === 'named' || $token[0] === 'positional') {
                $parts[] = $sql;
                $parts[] = $token[0] === 'condition' ? $token[1] : $this->createValue($token);
                $sql = '';
            } else {
                $sql .= $token[1];
            }
        }
        $parts[] = $sql;

        return new OracleSqlFragment($parts, null, $changedCaseOf);
    }
}
