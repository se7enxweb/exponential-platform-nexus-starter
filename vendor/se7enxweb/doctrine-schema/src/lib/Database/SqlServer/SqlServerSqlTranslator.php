<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\SqlServer;

use Ibexa\Contracts\DoctrineSchema\Database\Capabilities\SqlServerCapabilities;
use Ibexa\DoctrineSchema\Database\Sql\SqlTokenizer;

/**
 * Turns the SQL the repository writes for every database into SQL SQL Server takes.
 *
 * - Named parameters become positional ones, the extension knows no others.
 * - A text with characters outside of ASCII is marked as Unicode, and keeps a backslash at the end of a line.
 * - A MERGE keeps its semicolon at the end.
 * - Reserved words are quoted where they are names; TRUE and FALSE are 1 and 0.
 * - Columns that have another name in the tables of Exponential get that one, and keep their own in the result.
 *
 * @internal
 */
final class SqlServerSqlTranslator
{
    /**
     * @see https://learn.microsoft.com/en-us/sql/t-sql/language-elements/reserved-keywords-transact-sql
     */
    private const array RESERVED_WORDS = [
        'ADD', 'ALL', 'ALTER', 'AND', 'ANY', 'AS', 'ASC', 'AUTHORIZATION', 'BACKUP', 'BEGIN', 'BETWEEN', 'BREAK',
        'BROWSE', 'BULK', 'BY', 'CASCADE', 'CASE', 'CHECK', 'CHECKPOINT', 'CLOSE', 'CLUSTERED', 'COALESCE',
        'COLLATE', 'COLUMN', 'COMMIT', 'COMPUTE', 'CONSTRAINT', 'CONTAINS', 'CONTAINSTABLE', 'CONTINUE', 'CONVERT',
        'CREATE', 'CROSS', 'CURRENT', 'CURRENT_DATE', 'CURRENT_TIME', 'CURRENT_TIMESTAMP', 'CURRENT_USER', 'CURSOR',
        'DATABASE', 'DBCC', 'DEALLOCATE', 'DECLARE', 'DEFAULT', 'DELETE', 'DENY', 'DESC', 'DISK', 'DISTINCT',
        'DISTRIBUTED', 'DOUBLE', 'DROP', 'DUMP', 'ELSE', 'END', 'ERRLVL', 'ESCAPE', 'EXCEPT', 'EXEC', 'EXECUTE',
        'EXISTS', 'EXIT', 'EXTERNAL', 'FETCH', 'FILE', 'FILLFACTOR', 'FOR', 'FOREIGN', 'FREETEXT', 'FREETEXTTABLE',
        'FROM', 'FULL', 'FUNCTION', 'GOTO', 'GRANT', 'GROUP', 'HAVING', 'HOLDLOCK', 'IDENTITY', 'IDENTITY_INSERT',
        'IDENTITYCOL', 'IF', 'IN', 'INDEX', 'INNER', 'INSERT', 'INTERSECT', 'INTO', 'IS', 'JOIN', 'KEY', 'KILL',
        'LEFT', 'LIKE', 'LINENO', 'LOAD', 'MERGE', 'NATIONAL', 'NONCLUSTERED', 'NOT', 'NULL', 'NULLIF', 'OF', 'OFF',
        'OFFSETS', 'ON', 'OPEN', 'OPENDATASOURCE', 'OPENQUERY', 'OPENROWSET', 'OPENXML', 'OPTION', 'OR', 'ORDER',
        'OUTER', 'OVER', 'PERCENT', 'PIVOT', 'PLAN', 'PRECISION', 'PRIMARY', 'PRINT', 'PROC', 'PROCEDURE', 'PUBLIC',
        'RAISERROR', 'READ', 'READTEXT', 'RECONFIGURE', 'REFERENCES', 'REPLICATION', 'RESTORE', 'RESTRICT',
        'RETURN', 'REVERT', 'REVOKE', 'RIGHT', 'ROLLBACK', 'ROWCOUNT', 'ROWGUIDCOL', 'RULE', 'SAVE', 'SCHEMA',
        'SECURITYAUDIT', 'SELECT', 'SEMANTICKEYPHRASETABLE', 'SEMANTICSIMILARITYDETAILSTABLE',
        'SEMANTICSIMILARITYTABLE', 'SESSION_USER', 'SET', 'SETUSER', 'SHUTDOWN', 'SOME', 'STATISTICS',
        'SYSTEM_USER', 'TABLE', 'TABLESAMPLE', 'TEXTSIZE', 'THEN', 'TO', 'TOP', 'TRAN', 'TRANSACTION', 'TRIGGER',
        'TRUNCATE', 'TRY_CONVERT', 'TSEQUAL', 'UNION', 'UNIQUE', 'UNPIVOT', 'UPDATE', 'UPDATETEXT', 'USE', 'USER',
        'VALUES', 'VARYING', 'VIEW', 'WAITFOR', 'WHEN', 'WHERE', 'WHILE', 'WITH', 'WRITETEXT',
    ];

    private const int CACHE_SIZE = 500;

    /** @var array<string, SqlServerSql> */
    private array $cache = [];

    private readonly SqlTokenizer $tokenizer;

    /** @var array<string, true> */
    private readonly array $reservedWords;

    /**
     * @param array<string, array<string, string>> $renamedColumns name in the database per column and table
     */
    public function __construct(
        private readonly array $renamedColumns = SqlServerCapabilities::EXPONENTIAL_COLUMN_NAMES
    ) {
        $this->tokenizer = new SqlTokenizer(true);
        $this->reservedWords = array_fill_keys(self::RESERVED_WORDS, true);
    }

    public function translate(string $sql): SqlServerSql
    {
        if (isset($this->cache[$sql])) {
            return $this->cache[$sql];
        }

        if (count($this->cache) >= self::CACHE_SIZE) {
            array_shift($this->cache);
        }

        return $this->cache[$sql] = $this->doTranslate($sql);
    }

    private function doTranslate(string $sql): SqlServerSql
    {
        $tokens = $this->tokenizer->tokenize(rtrim($sql, "; \t\r\n"));
        $first = '';
        foreach ($tokens as [$type, $text]) {
            if ($type !== 'space') {
                $first = $type === 'word' ? strtoupper($text) : '';
                break;
            }
        }

        $isData = in_array($first, ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'MERGE', 'WITH'], true);
        $isInsert = $first === 'INSERT';
        $renamed = $this->getRenamedColumns($tokens);
        $columnNames = [];

        /** @var list<array{string, string|SqlServerParameter}> $parts */
        $parts = [];
        $positionals = 0;
        $previous = '';
        foreach ($tokens as [$type, $text]) {
            if ($renamed !== [] && ($type === 'word' || $type === 'quoted')) {
                $text = $this->renameColumn($text, $renamed, strtoupper($previous) === 'AS', $columnNames);
            }

            switch ($type) {
                case 'named':
                    $parts[] = [$type, new SqlServerParameter(substr($text, 1))];
                    break;
                case 'positional':
                    $parts[] = [$type, new SqlServerParameter(++$positionals)];
                    break;
                case 'text':
                    $parts[] = [
                        $type,
                        SqlServerLiteral::keepLineBreaks(preg_match('/^\'.*[\x80-\xff]/s', $text) === 1 ? 'N' . $text : $text),
                    ];
                    break;
                case 'quoted':
                    $parts[] = [$type, $text[0] === '`' ? '"' . substr($text, 1, -1) . '"' : $text];
                    break;
                case 'word':
                    $word = strtoupper($text);
                    if ($previous === '.' && isset($this->reservedWords[$word])) {
                        $parts[] = ['quoted', '[' . $text . ']'];
                    } elseif ($isData && $previous !== '.' && ($word === 'TRUE' || $word === 'FALSE')) {
                        $parts[] = ['number', $word === 'TRUE' ? '1' : '0'];
                    } else {
                        $parts[] = [$type, $text];
                    }
                    break;
                default:
                    $parts[] = [$type, $text];
            }

            if ($type !== 'space') {
                $previous = $text;
            }
        }

        $parts = $this->removeRepeatedSorting($parts);
        foreach ($parts as $part) {
            if ($this->isWord($part, 'MERGE')) {
                // the only statement SQL Server refuses without it; in a new line, as a comment can be the end
                $parts[] = ['operator', "\n;"];
                break;
            }
        }

        // a "*" selects the column without its name in the statement
        $columnNames += array_flip($renamed);

        $insert = $isInsert ? $this->readInsert($parts) : null;

        return new SqlServerSql(array_column($parts, 1), $insert, $isInsert, $columnNames);
    }

    /**
     * SQL Server refuses a column that is twice in ORDER BY. The second one never changes the order.
     *
     * The order inside OVER () and WITHIN GROUP () stays as it is written.
     *
     * @param list<array{string, string|SqlServerParameter}> $parts
     *
     * @return list<array{string, string|SqlServerParameter}>
     */
    private function removeRepeatedSorting(array $parts): array
    {
        $result = [];
        $isWindow = [];
        $previous = null;
        for ($position = 0, $count = count($parts); $position < $count; ++$position) {
            $part = $parts[$position];
            $result[] = $part;
            if ($part[1] === '(') {
                $isWindow[] = $previous !== null && $this->isWord($previous, 'OVER', 'GROUP');
            } elseif ($part[1] === ')') {
                array_pop($isWindow);
            }
            if ($part[0] !== 'space') {
                $previous = $part;
            }

            if (!$this->isWord($part, 'ORDER') || end($isWindow) === true) {
                continue;
            }

            while (++$position < $count && $parts[$position][0] === 'space') {
                $result[] = $parts[$position];
            }
            if ($position === $count || !$this->isWord($parts[$position], 'BY')) {
                --$position;
                continue;
            }
            $result[] = $parts[$position];

            $sortings = [[]];
            $depth = 0;
            while (++$position < $count) {
                $text = $parts[$position][1];
                if ($text === '(') {
                    ++$depth;
                } elseif ($depth === 0 && ($text === ')' || $this->isWord($parts[$position], 'OFFSET', 'FOR'))) {
                    break;
                } elseif ($text === ')') {
                    --$depth;
                } elseif ($depth === 0 && $text === ',') {
                    $sortings[] = [];
                    continue;
                }
                $sortings[array_key_last($sortings)][] = $parts[$position];
            }
            --$position;

            $seen = [];
            foreach ($sortings as $sorting) {
                $column = $this->getSortedColumn($sorting);
                if ($column !== null && isset($seen[$column])) {
                    // the space in front of OFFSET
                    $last = end($sorting);
                    if ($last !== false && $last[0] === 'space') {
                        $result[] = $last;
                    }
                    continue;
                }
                if ($seen !== []) {
                    $result[] = ['operator', ','];
                }
                $seen[$column ?? '#' . count($seen)] = true;
                array_push($result, ...$sorting);
            }
        }

        return $result;
    }

    /**
     * @param list<array{string, string|SqlServerParameter}> $sorting
     */
    private function getSortedColumn(array $sorting): ?string
    {
        $column = '';
        foreach ($sorting as $part) {
            [$type, $text] = $part;
            if (!is_string($text) || !($type === 'space' || $type === 'word' || $type === 'quoted' || $text === '.')) {
                return null;
            }
            if ($type !== 'space' && !$this->isWord($part, 'ASC', 'DESC')) {
                $column .= strtolower(trim($text, '"[]'));
            }
        }

        return $column;
    }

    /**
     * @param array{string, string|SqlServerParameter} $part
     */
    private function isWord(
        array $part,
        string ...$words
    ): bool {
        return $part[0] === 'word' && is_string($part[1]) && in_array(strtoupper($part[1]), $words, true);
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
            if ($type === 'word' || $type === 'quoted') {
                $renamed += $this->renamedColumns[strtolower(trim($text, '"`[]'))] ?? [];
            }
        }

        return $renamed;
    }

    /**
     * @param array<string, string> $renamed
     * @param array<string, string> $columnNames
     */
    private function renameColumn(
        string $text,
        array $renamed,
        bool $isAlias,
        array &$columnNames
    ): string {
        $written = trim($text, '"`[]');
        if (in_array($written, $renamed, true)) {
            // an alias, or the name in the database itself: the result has it too
            $columnNames[$written] = $written;
        }

        $name = $isAlias ? null : $renamed[strtolower($written)] ?? null;
        if ($name === null) {
            return $text;
        }

        $columnNames[$name] ??= $written;

        return $name;
    }

    /**
     * Reads INSERT INTO table (columns) and one row of values behind it. Quotes reserved column names on the way.
     *
     * @param list<array{string, string|SqlServerParameter}> $parts
     *
     * @param-out list<array{string, string|SqlServerParameter}> $parts
     */
    private function readInsert(array &$parts): ?SqlServerInsert
    {
        $position = 0;
        $table = '';
        $columns = [];
        $quotedColumns = [];
        $state = 'INTO';
        for ($count = count($parts); $position < $count; ++$position) {
            [$type, $text] = $parts[$position];
            if ($type === 'space') {
                continue;
            }

            if (!is_string($text)) {
                return null;
            }

            if ($state === 'INTO') {
                if ($type === 'word' && strtoupper($text) === 'INTO') {
                    $state = 'table';
                }
            } elseif ($state === 'table') {
                if ($text === '(') {
                    $state = 'columns';
                } elseif ($text === '.' || $table === '' || str_ends_with($table, '.')) {
                    $table .= $text;
                } else {
                    // no list of columns
                    return null;
                }
            } elseif ($text === ')') {
                ++$position;
                break;
            } elseif ($type === 'word') {
                $quotedColumn = isset($this->reservedWords[strtoupper($text)]) ? '[' . $text . ']' : $text;
                $parts[$position] = [$type, $quotedColumn];
                $columns[] = strtolower($text);
                $quotedColumns[] = $quotedColumn;
            } elseif ($type === 'quoted') {
                $columns[] = strtolower(substr($text, 1, -1));
                $quotedColumns[] = $text;
            }
        }

        if ($columns === []) {
            return null;
        }

        return new SqlServerInsert($table, $columns, $quotedColumns, $this->readValues($parts, $position, count($columns)));
    }

    /**
     * @param list<array{string, string|SqlServerParameter}> $parts
     *
     * @return list<list<string|SqlServerParameter>>|null null when it is anything but one row of values
     */
    private function readValues(
        array $parts,
        int $position,
        int $columnCount
    ): ?array {
        $values = [];
        $value = [];
        $depth = 0;
        $isStarted = false;
        $isFinished = false;
        for ($count = count($parts); $position < $count; ++$position) {
            [$type, $text] = $parts[$position];
            if ($type === 'space' && $depth < 2) {
                continue;
            }

            if ($isFinished) {
                return null;
            }

            if (!$isStarted) {
                if (!is_string($text) || strtoupper($text) !== 'VALUES') {
                    return null;
                }
                $isStarted = true;
                continue;
            }

            if ($type === 'operator') {
                if ($text === '(' && ++$depth === 1) {
                    continue;
                }
                if ($text === ')' && --$depth === 0) {
                    $values[] = $value;
                    $isFinished = true;
                    continue;
                }
                if ($text === ',' && $depth === 1) {
                    $values[] = $value;
                    $value = [];
                    continue;
                }
            }

            $value[] = $text;
        }

        return $isFinished && count($values) === $columnCount ? $values : null;
    }
}
