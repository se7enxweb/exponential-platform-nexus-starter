<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

use Ibexa\Contracts\DoctrineSchema\Database\Capabilities\OracleCapabilities;
use Ibexa\DoctrineSchema\Database\Sql\SqlTokenizer;

/**
 * Turns the SQL the repository writes for every database into SQL Oracle takes.
 *
 * - Names are stored in capitals: "size" and size are both SIZE.
 * - Words Oracle reserves are quoted when they stand for a column (size, level, mode ...).
 * - Parameters get names of their own, since names like :user and :group are reserved.
 * - An empty text is NULL, so comparisons say what is meant for it, see OracleSqlCondition.
 * - A list has 1,000 values at most, a table alias has no AS, a SELECT without a table reads DUAL.
 * - An INSERT with several rows is one statement per row, as Oracle before 23ai takes one row only.
 *
 * Blocks of PL/SQL pass unchanged.
 *
 * @internal
 */
final class OracleSqlTranslator
{
    /**
     * Reserved words that are no part of the SQL the repository writes, so they can only be names.
     */
    private const array RESERVED_NAMES = [
        'ACCESS', 'AUDIT', 'CLUSTER', 'COMMENT', 'COMPRESS', 'EXCLUSIVE', 'FILE', 'IDENTIFIED', 'IMMEDIATE',
        'INCREMENT', 'INITIAL', 'LEVEL', 'LOCK', 'LONG', 'MODE', 'MODIFY', 'OFFLINE', 'ONLINE', 'OPTION', 'PUBLIC',
        'RAW', 'RESOURCE', 'SESSION', 'SHARE', 'SIZE', 'START', 'SUCCESSFUL', 'SYNONYM', 'TRIGGER', 'UID',
        'VALIDATE', 'VIEW',
    ];

    /**
     * Reserved words that are names only behind a dot, behind AS or in the column list of an INSERT.
     */
    private const array RESERVED_WORDS = [
        ...self::RESERVED_NAMES,
        'ADD', 'ALL', 'ALTER', 'AND', 'ANY', 'AS', 'ASC', 'BETWEEN', 'BY', 'CHAR', 'CHECK', 'COLUMN', 'CONNECT',
        'CREATE', 'CURRENT', 'DATE', 'DECIMAL', 'DEFAULT', 'DELETE', 'DESC', 'DISTINCT', 'DROP', 'ELSE', 'EXISTS',
        'FLOAT', 'FOR', 'FROM', 'GRANT', 'GROUP', 'HAVING', 'IN', 'INDEX', 'INSERT', 'INTEGER', 'INTERSECT', 'INTO',
        'IS', 'LIKE', 'MINUS', 'NOT', 'NULL', 'NUMBER', 'OF', 'ON', 'OR', 'ORDER', 'PRIOR', 'RENAME', 'REVOKE',
        'ROW', 'ROWID', 'ROWNUM', 'ROWS', 'SELECT', 'SET', 'SMALLINT', 'SYSDATE', 'TABLE', 'THEN', 'TO', 'UNION',
        'UNIQUE', 'UPDATE', 'USER', 'VALUES', 'VARCHAR', 'VARCHAR2', 'WHENEVER', 'WHERE', 'WITH',
    ];

    private const array DATA_STATEMENTS = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'MERGE', 'WITH'];

    /**
     * Views that describe the tables, each as USER_... and ALL_... . The driver and Doctrine write them in capitals.
     */
    private const array DICTIONARY_VIEWS = [
        'TABLES', 'TAB_COLUMNS', 'TAB_COLS', 'TAB_COMMENTS', 'COL_COMMENTS', 'TAB_IDENTITY_COLS', 'CONSTRAINTS',
        'CONS_COLUMNS', 'INDEXES', 'IND_COLUMNS', 'SEQUENCES', 'VIEWS', 'OBJECTS', 'DEPENDENCIES', 'TRIGGERS',
        'TRIGGER_COLS',
    ];

    private const int CACHE_SIZE = 500;

    /** @var array<string, OracleSql> */
    private array $cache = [];

    private readonly SqlTokenizer $tokenizer;

    private readonly OracleSqlOperandReader $operands;

    private readonly OracleSqlConditionReader $conditions;

    private readonly OracleLongTextTranslator $longTextTranslator;

    /** @var array<string, true> */
    private readonly array $reservedNames;

    /** @var array<string, true> */
    private readonly array $reservedWords;

    /**
     * @param array<string, array<string, string>> $renamedColumns name in the database per column and table
     */
    public function __construct(
        private readonly array $renamedColumns = OracleCapabilities::EXPONENTIAL_COLUMN_NAMES
    ) {
        $this->tokenizer = new SqlTokenizer();
        $this->operands = new OracleSqlOperandReader();
        $this->conditions = new OracleSqlConditionReader($this->operands);
        $this->longTextTranslator = new OracleLongTextTranslator();
        $this->reservedNames = array_fill_keys(self::RESERVED_NAMES, true);
        $this->reservedWords = array_fill_keys(self::RESERVED_WORDS, true);
    }

    /**
     * @param array<string, array<string, true>> $longTexts columns that are a CLOB, per table. Needed only for a
     *                                                      statement Oracle refused because of one, and kept for it.
     */
    public function translate(
        string $sql,
        array $longTexts = []
    ): OracleSql {
        if ($longTexts === [] && isset($this->cache[$sql])) {
            return $this->cache[$sql];
        }

        if (count($this->cache) >= self::CACHE_SIZE) {
            array_shift($this->cache);
        }

        return $this->cache[$sql] = $this->doTranslate($sql, $longTexts);
    }

    /**
     * @param array<string, array<string, true>> $longTexts
     */
    private function doTranslate(
        string $sql,
        array $longTexts
    ): OracleSql {
        if (preg_match('/^\s*(?:BEGIN|DECLARE)\b/i', $sql) === 1) {
            return new OracleSql(new OracleSqlFragment([$sql]));
        }

        $tokens = $this->numberParameters($this->tokenizer->tokenize(rtrim($sql, "; \t\r\n")));
        $first = '';
        foreach ($tokens as [$type, $text]) {
            if ($type === 'word') {
                $first = strtoupper($text);
                break;
            }
        }

        $isData = in_array($first, self::DATA_STATEMENTS, true);
        $readsDictionary = $first === 'SELECT' && $this->readsDictionary($tokens);
        [$tokens, $columnNames] = $this->translateNames($tokens, $isData);
        if (!$isData) {
            return new OracleSql($this->conditions->createFragment($tokens), $columnNames);
        }

        $tokens = $this->translateBitOperators($tokens);
        $longColumns = $this->findLongColumns($tokens, $longTexts);
        if ($longColumns !== []) {
            $tokens = $this->longTextTranslator->translate($tokens, $longColumns);
        }

        $insertTable = $first === 'INSERT' ? $this->findInsertTable($tokens) : null;
        $statements = [];
        foreach ($insertTable === null ? [$tokens] : $this->splitRows($tokens) as $statement) {
            $statements[] = new OracleSql(
                $this->conditions->read($statement, $longColumns),
                $columnNames,
                $insertTable,
                $readsDictionary,
            );
        }

        $sqlOfFirstRow = array_shift($statements);

        return $statements === [] ? $sqlOfFirstRow : $sqlOfFirstRow->withFurtherRows($statements);
    }

    /**
     * Whether a SELECT reads views that describe the tables, and no other table. Values and results of such a
     * statement are names, which Oracle keeps in capitals.
     *
     * @param list<array{string, string}> $tokens
     */
    private function readsDictionary(array $tokens): bool
    {
        $isFound = false;
        $isTable = false;
        $depth = 0;
        /** @var array<int, bool> $isTableList per depth of parentheses */
        $isTableList = [false];
        foreach ($tokens as [$type, $text]) {
            if ($type === 'space') {
                continue;
            }

            $word = $type === 'word' ? strtoupper($text) : '';
            if ($isTable && ($type === 'quoted' || ($type === 'word' && $word !== 'SELECT' && $word !== 'SYS'))) {
                if (
                    preg_match('/^(?:USER|ALL)_(.+)$/D', $text, $matches) !== 1
                    || !in_array($matches[1], self::DICTIONARY_VIEWS, true)
                ) {
                    return false;
                }
                $isFound = true;
            }

            if ($text === '(') {
                // behind FROM and JOIN, a subquery or a table follows
                $isTableList[++$depth] = false;
                continue;
            }
            if ($text === ')') {
                $depth = max(0, $depth - 1);
            } elseif ($word === 'FROM' || $word === 'JOIN') {
                $isTableList[$depth] = true;
            } elseif (in_array($word, ['SELECT', 'WHERE', 'GROUP', 'ORDER', 'HAVING', 'CONNECT', 'START'], true)) {
                $isTableList[$depth] = false;
            }

            // a dot stands behind SYS, a comma between tables
            $isTable = $word === 'FROM' || $word === 'JOIN' || ($isTable && ($word === 'SYS' || $text === '.'))
                || ($isTableList[$depth] && $text === ',');
        }

        return $isFound;
    }

    /**
     * Gives each ? its number, so that it can be moved and repeated.
     *
     * @param list<array{string, string}> $tokens
     *
     * @return list<array{string, string}>
     */
    private function numberParameters(array $tokens): array
    {
        $number = 0;
        foreach ($tokens as $i => [$type]) {
            if ($type === 'positional') {
                $tokens[$i] = ['positional', (string)++$number];
            }
        }

        return $tokens;
    }

    /**
     * Columns of the tables in this statement that are a CLOB.
     *
     * @param list<array{string, string}> $tokens
     * @param array<string, array<string, true>> $longTexts
     *
     * @return array<string, true>
     */
    private function findLongColumns(
        array $tokens,
        array $longTexts
    ): array {
        $columns = [];
        if ($longTexts !== []) {
            foreach ($tokens as [$type, $text]) {
                if ($type === 'word' || $type === 'name') {
                    $columns += $longTexts[strtoupper(trim($text, '"'))] ?? [];
                }
            }
        }

        return $columns;
    }

    /**
     * INSERT INTO t (a) VALUES (1), (2) becomes one INSERT per row.
     *
     * @param list<array{string, string}> $tokens
     *
     * @return non-empty-list<list<array{string, string}>>
     */
    private function splitRows(array $tokens): array
    {
        $position = 0;
        $depth = 0;
        foreach ($tokens as $i => [$type, $text]) {
            if ($type === 'operator') {
                $depth += ($text === '(' ? 1 : 0) - ($text === ')' ? 1 : 0);
            } elseif ($type === 'word' && $depth === 0 && strtoupper($text) === 'VALUES') {
                $position = $i + 1;
                break;
            }
        }

        if ($position === 0) {
            return [$tokens];
        }

        $start = array_slice($tokens, 0, $position);
        $rows = [];
        $count = count($tokens);
        while ($position < $count) {
            if ($tokens[$position][0] === 'space' || ($rows !== [] && $tokens[$position] === ['operator', ','])) {
                ++$position;
                continue;
            }

            $end = $tokens[$position] === ['operator', '('] ? $this->operands->findClosing($tokens, $position) : null;
            if ($end === null) {
                // something else stands behind the rows
                return [$tokens];
            }

            $rows[] = [...$start, ['space', ' '], ...array_slice($tokens, $position, $end - $position + 1)];
            $position = $end + 1;
        }

        return $rows === [] ? [$tokens] : $rows;
    }

    /**
     * Writes the names as Oracle stores them, and drops what Oracle does not take: the AS of a table and TRUE and FALSE.
     *
     * @param list<array{string, string}> $tokens
     *
     * @return array{list<array{string, string}>, array<string, string>}
     */
    private function translateNames(
        array $tokens,
        bool $isData
    ): array {
        $renamed = $this->getRenamedColumns($tokens);
        $columnNames = [];
        $result = [];
        $previous = '';
        $depth = 0;
        /** @var array<int, string> $clauses keyword that opened the current clause, per depth of parentheses */
        $clauses = [0 => ''];
        $hasTable = false;
        $insertColumns = false;

        foreach ($tokens as [$type, $text]) {
            if ($type === 'space') {
                $result[] = [$type, $text];
                continue;
            }

            if ($type === 'operator') {
                if ($text === '(') {
                    $insertColumns = $depth === 0 && ($clauses[0] ?? '') === 'INTO';
                    $clauses[++$depth] = $insertColumns ? 'COLUMNS' : '';
                } elseif ($text === ')') {
                    unset($clauses[$depth]);
                    $depth = max(0, $depth - 1);
                    if ($insertColumns) {
                        $insertColumns = false;
                        $clauses[$depth] = '';
                    }
                }
                $result[] = [$type, $text];
                $previous = $text;
                continue;
            }

            if ($type === 'quoted') {
                $written = substr($text, 1, -1);
                $name = $this->getStoredName($written, $renamed);
                $this->rememberName($columnNames, $name, $written, $previous === 'AS');
                $result[] = ['name', '"' . $name . '"'];
                $previous = 'name';
                continue;
            }

            if ($type !== 'word') {
                $result[] = [$type, $text];
                $previous = $type;
                continue;
            }

            $word = strtoupper($text);
            $clause = $clauses[$depth] ?? '';
            $isName = $previous === '.' || $clause === 'COLUMNS'
                || ($previous === 'AS' && in_array($clause, ['SELECT', 'DISTINCT'], true));

            if ($isData && !$isName) {
                if ($word === 'AS' && in_array($clause, ['FROM', 'UPDATE'], true)) {
                    // the alias of a table stands behind it without AS
                    $previous = 'table';
                    continue;
                }

                if (in_array($word, ['SELECT', 'FROM', 'WHERE', 'SET', 'UPDATE', 'INTO', 'VALUES', 'HAVING', 'ON'], true)) {
                    $clauses[$depth] = $word;
                } elseif ($word === 'JOIN') {
                    $clauses[$depth] = 'FROM';
                } elseif (in_array($word, ['GROUP', 'ORDER', 'UNION', 'INTERSECT', 'MINUS'], true)) {
                    $clauses[$depth] = $word;
                }

                $hasTable = $hasTable || ($word === 'FROM' && $depth === 0);

                if ($word === 'TRUE' || $word === 'FALSE') {
                    $result[] = ['number', $word === 'TRUE' ? '1' : '0'];
                    $previous = 'number';
                    continue;
                }
            }

            $name = $this->getStoredName($text, $renamed);
            $isReserved = $isName ? isset($this->reservedWords[$name]) : $isData && isset($this->reservedNames[$name]);
            $this->rememberName($columnNames, $name, $text, $previous === 'AS');
            // words that are no keyword keep their case, Oracle does not mind
            $result[] = $isReserved ? ['name', '"' . $name . '"'] : ['word', $name === $word ? $text : $name];
            $previous = $isReserved || $isName ? 'name' : $word;
        }

        // a "*" selects the column without its name in the statement
        foreach ($renamed as $column => $name) {
            $columnNames[$name] ??= strtolower($column);
        }

        if ($isData && !$hasTable && ($clauses[0] ?? '') === 'SELECT') {
            $result[] = ['space', ' '];
            $result[] = ['word', 'FROM'];
            $result[] = ['space', ' '];
            $result[] = ['word', 'DUAL'];
        }

        return [$result, $columnNames];
    }

    /**
     * @param array<string, string> $columnNames
     */
    private function rememberName(
        array &$columnNames,
        string $name,
        string $written,
        bool $isAlias
    ): void {
        if ($isAlias || !isset($columnNames[$name])) {
            $columnNames[$name] = $written;
        }
    }

    /**
     * @param array<string, string> $renamed
     */
    private function getStoredName(
        string $written,
        array $renamed
    ): string {
        $name = strtoupper($written);
        if (isset($renamed[$name])) {
            return $renamed[$name];
        }

        return $name;
    }

    /**
     * Columns that have another name in the tables of Exponential this statement uses.
     *
     * @param list<array{string, string}> $tokens
     *
     * @return array<string, string>
     */
    private function getRenamedColumns(array $tokens): array
    {
        $renamed = [];
        foreach ($tokens as [$type, $text]) {
            if ($type !== 'word' && $type !== 'quoted') {
                continue;
            }

            foreach ($this->renamedColumns[strtolower(trim($text, '"`'))] ?? [] as $column => $name) {
                $renamed[strtoupper($column)] = strtoupper($name);
            }
        }

        return $renamed;
    }

    /**
     * @param list<array{string, string}> $tokens
     */
    private function findInsertTable(array $tokens): ?string
    {
        $isNext = false;
        foreach ($tokens as [$type, $text]) {
            if ($isNext && ($type === 'word' || $type === 'name')) {
                return strtoupper(trim($text, '"'));
            }

            if ($type === 'word' && strtoupper($text) === 'INTO') {
                $isNext = true;
            }
        }

        return null;
    }

    /**
     * Oracle has a function for "and" of bits and nothing else: a & b becomes BITAND(a, b), a | b becomes
     * (a + b - BITAND(a, b)) and ~ a becomes (-1 - a).
     *
     * @param list<array{string, string}> $tokens
     *
     * @return list<array{string, string}>
     */
    private function translateBitOperators(array $tokens): array
    {
        foreach (['&', '|'] as $operator) {
            if (!in_array(['operator', $operator], $tokens, true)) {
                continue;
            }

            $result = [];
            $count = count($tokens);
            for ($i = 0; $i < $count; ++$i) {
                if ($tokens[$i] !== ['operator', $operator]) {
                    $result[] = $tokens[$i];
                    continue;
                }

                // + and - come before & and |, as on MySQL, MariaDB, PostgreSQL and SQLite
                $right = $this->readBitCalculation($tokens, $i + 1);
                $start = $this->operands->findCalculationStart($result);
                if ($right === null || $start === null) {
                    // nothing known: Oracle names the place in its message
                    $result[] = $tokens[$i];
                    continue;
                }

                [$rightTokens, $i] = $right;
                $left = array_splice($result, $start);
                while (end($left) !== false && end($left)[0] === 'space') {
                    array_pop($left);
                }
                $and = [
                    ['word', 'BITAND'], ['operator', '('],
                    ...$left,
                    ['operator', ','], ['space', ' '],
                    ...$rightTokens,
                    ['operator', ')'],
                ];
                array_push($result, ...($operator === '&' ? $and : [
                    ['operator', '('],
                    ...$left,
                    ['space', ' '], ['operator', '+'], ['space', ' '],
                    ...$rightTokens,
                    ['space', ' '], ['operator', '-'], ['space', ' '],
                    ...$and,
                    ['operator', ')'],
                ]));
            }
            $tokens = $result;
        }

        return $tokens;
    }

    /**
     * An operand with everything that is added to it, multiplied with it and so on.
     *
     * @param list<array{string, string}> $tokens
     *
     * @return array{list<array{string, string}>, int}|null the operand and the position of its last token
     */
    private function readBitCalculation(
        array $tokens,
        int $position
    ): ?array {
        $operand = $this->readBitOperand($tokens, $position);
        while ($operand !== null && $this->operands->isCalculatedFurther($tokens, $operand[1])) {
            $position = $operand[1] + 1;
            while ($tokens[$position][0] === 'space') {
                ++$position;
            }
            $next = $this->readBitOperand($tokens, $position + 1);
            $operand = $next === null ? null : [
                [...$operand[0], ['space', ' '], $tokens[$position], ['space', ' '], ...$next[0]],
                $next[1],
            ];
        }

        return $operand;
    }

    /**
     * @param list<array{string, string}> $tokens
     *
     * @return array{list<array{string, string}>, int}|null the operand and the position of its last token
     */
    private function readBitOperand(
        array $tokens,
        int $position
    ): ?array {
        while (($tokens[$position][0] ?? null) === 'space') {
            ++$position;
        }

        if (($tokens[$position] ?? null) === ['operator', '~']) {
            $operand = $this->readBitOperand($tokens, $position + 1);

            return $operand === null ? null : [
                [
                    ['operator', '('], ['number', '-1'], ['space', ' '], ['operator', '-'], ['space', ' '],
                    ...$operand[0],
                    ['operator', ')'],
                ],
                $operand[1],
            ];
        }

        $range = $this->operands->read($tokens, $position);

        return $range === null ? null : [
            $this->translateBitOperators(array_slice($tokens, $range[0], $range[1] - $range[0] + 1)),
            $range[1],
        ];
    }
}
