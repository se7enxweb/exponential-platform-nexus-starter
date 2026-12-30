<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

/**
 * Finds the operand on either side of an operator.
 *
 * @internal
 */
final class OracleSqlOperandReader
{
    private const array CONDITION_WORDS = [
        'AND', 'OR', 'NOT', 'ON', 'WHERE', 'WHEN', 'THEN', 'ELSE', 'SELECT', 'SET', 'BY', 'HAVING', 'DISTINCT', 'IN',
        'EXISTS', 'BETWEEN', 'LIKE', 'FROM', 'CASE', 'VALUES', 'IS', 'NULL',
    ];

    private const array CALCULATIONS = [
        ['operator', '+'], ['operator', '-'], ['operator', '*'], ['operator', '/'], ['operator', '||'],
    ];

    /**
     * Reads a value, a column, a function with its arguments or something in parentheses.
     *
     * @param list<array{string, mixed}> $tokens
     *
     * @return array{int, int}|null positions of the first and the last token
     */
    public function read(
        array $tokens,
        int $position
    ): ?array {
        $count = count($tokens);
        while ($position < $count && $tokens[$position][0] === 'space') {
            ++$position;
        }

        if ($position >= $count) {
            return null;
        }

        $start = $position;
        $type = $tokens[$position][0];
        if (in_array($type, ['number', 'text', 'named', 'positional'], true)) {
            return [$start, $start];
        }

        if ($type === 'name' || ($type === 'word' && !$this->isConditionWord($tokens[$position]))) {
            while (
                isset($tokens[$position + 2])
                && $tokens[$position + 1] === ['operator', '.']
                && in_array($tokens[$position + 2][0], ['word', 'name'], true)
            ) {
                $position += 2;
            }
            if (($tokens[$position + 1] ?? null) !== ['operator', '(']) {
                return [$start, $position];
            }
            ++$position;
        }

        if ($tokens[$position] !== ['operator', '(']) {
            return null;
        }

        $end = $this->findClosing($tokens, $position);

        return $end === null ? null : [$start, $end];
    }

    /**
     * Whether a calculation goes on behind the operand.
     *
     * @param list<array{string, mixed}> $tokens
     */
    public function isCalculatedFurther(
        array $tokens,
        int $end
    ): bool {
        do {
            ++$end;
        } while (($tokens[$end][0] ?? null) === 'space');

        return isset($tokens[$end]) && in_array($tokens[$end], self::CALCULATIONS, true);
    }

    /**
     * @param list<array{string, mixed}> $tokens
     */
    public function findClosing(
        array $tokens,
        int $position
    ): ?int {
        for ($depth = 0, $count = count($tokens); $position < $count; ++$position) {
            if ($tokens[$position] === ['operator', '(']) {
                ++$depth;
            } elseif ($tokens[$position] === ['operator', ')'] && --$depth === 0) {
                return $position;
            }
        }

        return null;
    }

    /**
     * Position where the operand at the end of the tokens starts.
     *
     * @param list<array{string, mixed}> $tokens
     */
    public function findStart(array $tokens): ?int
    {
        $position = count($tokens) - 1;
        while ($position >= 0 && $tokens[$position][0] === 'space') {
            --$position;
        }

        if ($position < 0) {
            return null;
        }

        if ($tokens[$position] === ['operator', ')']) {
            for ($depth = 0; $position >= 0; --$position) {
                if ($tokens[$position] === ['operator', ')']) {
                    ++$depth;
                } elseif ($tokens[$position] === ['operator', '('] && --$depth === 0) {
                    break;
                }
            }
            if ($position < 0) {
                return null;
            }

            $hasFunction = $position > 0
                && $tokens[$position - 1][0] === 'word'
                && !$this->isConditionWord($tokens[$position - 1]);
            if (!$hasFunction) {
                return $position;
            }
            --$position;
        } elseif ($this->isWord($tokens[$position], 'END')) {
            for ($depth = 0; $position >= 0; --$position) {
                if ($this->isWord($tokens[$position], 'END')) {
                    ++$depth;
                } elseif ($this->isWord($tokens[$position], 'CASE') && --$depth === 0) {
                    return $position;
                }
            }

            return null;
        } elseif (
            !in_array($tokens[$position][0], ['word', 'name', 'number', 'text', 'named', 'positional'], true)
            || $this->isConditionWord($tokens[$position])
        ) {
            return null;
        }

        while ($position >= 2 && $tokens[$position - 1] === ['operator', '.']) {
            $position -= 2;
        }

        return $position;
    }

    /**
     * The same for everything that is calculated before a comparison: a || b, a + 1.
     *
     * @param list<array{string, mixed}> $tokens
     */
    public function findCalculationStart(array $tokens): ?int
    {
        while (true) {
            $start = $this->findStart($tokens);
            if ($start === null) {
                return null;
            }

            $position = $start - 1;
            while ($position >= 0 && $tokens[$position][0] === 'space') {
                --$position;
            }
            if ($position < 0 || !in_array($tokens[$position], self::CALCULATIONS, true)) {
                return $start;
            }

            $tokens = array_slice($tokens, 0, $position);
        }
    }

    /**
     * @param array{string, mixed} $token
     */
    private function isWord(
        array $token,
        string $word
    ): bool {
        return $token[0] === 'word' && strtoupper($token[1]) === $word;
    }

    /**
     * @param array{string, mixed} $token
     */
    private function isConditionWord(array $token): bool
    {
        return $token[0] === 'word' && in_array(strtoupper($token[1]), self::CONDITION_WORDS, true);
    }
}
