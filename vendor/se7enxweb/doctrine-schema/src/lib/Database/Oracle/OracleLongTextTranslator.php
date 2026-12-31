<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

/**
 * Oracle can neither sort nor group by a CLOB. This writes what it can do instead, for the columns that are one.
 *
 * - ORDER BY uses the first 1,000 characters (MySQL sorts by the first 1,024 bytes of a long text).
 * - DISTINCT, GROUP BY and UNION use the text itself, up to 4,000 bytes. Oracle reports a longer one
 *   (ORA-22835), it is never cut.
 *
 * @internal
 */
final readonly class OracleLongTextTranslator
{
    private const int SORTED_CHARACTERS = 1000;

    /**
     * @param list<array{string, string}> $tokens
     * @param array<string, true> $longTexts names of the columns that are a CLOB, also gets their aliases
     *
     * @return list<array{string, string}>
     */
    public function translate(
        array $tokens,
        array &$longTexts
    ): array {
        $longTexts += $this->findAliases($tokens, $longTexts);
        $groupedBlocks = $this->findGroupedBlocks($tokens);

        $result = [];
        $blocks = [0];
        $lastBlock = 0;
        /** @var array<int, string> $clauses current clause per block */
        $clauses = [0 => ''];
        $previous = '';
        foreach ($tokens as $i => $token) {
            [$type, $text] = $token;
            $word = $type === 'word' ? strtoupper($text) : '';
            $block = $blocks[count($blocks) - 1];
            if ($token === ['operator', '(']) {
                $blocks[] = ++$lastBlock;
                $clauses[$lastBlock] = '';
            } elseif ($token === ['operator', ')'] && count($blocks) > 1) {
                array_pop($blocks);
            } elseif ($previous !== '.' && in_array($word, ['SELECT', 'FROM', 'WHERE', 'GROUP', 'HAVING', 'ORDER', 'DISTINCT'], true)) {
                $clauses[$block] = $word === 'DISTINCT' && $clauses[$block] === 'SELECT' ? 'SELECT' : $word;
            }

            $clause = $clauses[$block];
            $isLongText = ($type === 'word' || $type === 'name')
                && $previous !== 'AS'
                && isset($longTexts[strtoupper(trim($text, '"'))])
                && !in_array($tokens[$i + 1] ?? null, [['operator', '.'], ['operator', '(']], true);
            if ($type !== 'space') {
                $previous = $word === '' ? $text : $word;
            }

            $isGrouped = isset($groupedBlocks[$block]);
            if (
                !$isLongText
                || !in_array($clause, $isGrouped ? ['SELECT', 'GROUP', 'ORDER', 'DISTINCT'] : ['ORDER', 'DISTINCT'], true)
            ) {
                $result[] = $token;
                continue;
            }

            $column = [$token];
            while (end($result) === ['operator', '.']) {
                array_unshift($column, ...array_splice($result, -2));
            }

            if ($clause === 'ORDER' && !$isGrouped) {
                array_push(
                    $result,
                    ['word', 'DBMS_LOB'],
                    ['operator', '.'],
                    ['word', 'SUBSTR'],
                    ['operator', '('],
                    ...$column,
                    ...[
                        ['operator', ','], ['space', ' '], ['number', (string)self::SORTED_CHARACTERS],
                        ['operator', ','], ['space', ' '], ['number', '1'], ['operator', ')'],
                    ]
                );
                continue;
            }

            array_push($result, ['word', 'TO_CHAR'], ['operator', '('], ...$column, ...[['operator', ')']]);
            if ($clause === 'SELECT' && $this->isEndOfItem($tokens, $i + 1)) {
                array_push($result, ['space', ' '], ['word', 'AS'], ['space', ' '], $token);
            }
        }

        return $result;
    }

    /**
     * @param list<array{string, string}> $tokens
     * @param array<string, true> $longTexts
     *
     * @return array<string, true>
     */
    private function findAliases(
        array $tokens,
        array $longTexts
    ): array {
        $words = array_values(array_filter($tokens, static fn (array $token): bool => $token[0] !== 'space'));
        $aliases = [];
        foreach ($words as $i => [$type, $text]) {
            if (
                $type === 'word' && strtoupper($text) === 'AS'
                && isset($words[$i - 1], $words[$i + 1])
                && isset($longTexts[strtoupper(trim($words[$i - 1][1], '"'))])
            ) {
                $aliases[strtoupper(trim($words[$i + 1][1], '"'))] = true;
            }
        }

        return $aliases;
    }

    /**
     * Blocks of parentheses, counted from 0 for the statement itself, whose SELECT removes or groups equal rows.
     *
     * @param list<array{string, string}> $tokens
     *
     * @return array<int, true>
     */
    private function findGroupedBlocks(array $tokens): array
    {
        $grouped = [];
        $blocks = [0];
        $lastBlock = 0;
        $words = array_values(array_filter($tokens, static fn (array $token): bool => $token[0] !== 'space'));
        foreach ($words as $i => $token) {
            if ($token === ['operator', '(']) {
                $blocks[] = ++$lastBlock;
            } elseif ($token === ['operator', ')'] && count($blocks) > 1) {
                array_pop($blocks);
            } elseif ($token[0] === 'word') {
                $word = strtoupper($token[1]);
                $isGrouped = match ($word) {
                    'GROUP', 'INTERSECT', 'MINUS' => true,
                    'UNION' => strtoupper($words[$i + 1][1] ?? '') !== 'ALL',
                    'DISTINCT' => strtoupper($words[$i - 1][1] ?? '') === 'SELECT',
                    default => false,
                };
                if ($isGrouped) {
                    $grouped[$blocks[count($blocks) - 1]] = true;
                }
            }
        }

        return $grouped;
    }

    /**
     * @param list<array{string, string}> $tokens
     */
    private function isEndOfItem(
        array $tokens,
        int $position
    ): bool {
        while (($tokens[$position][0] ?? null) === 'space') {
            ++$position;
        }

        return !isset($tokens[$position])
            || $tokens[$position] === ['operator', ',']
            || strtoupper($tokens[$position][1]) === 'FROM';
    }
}
