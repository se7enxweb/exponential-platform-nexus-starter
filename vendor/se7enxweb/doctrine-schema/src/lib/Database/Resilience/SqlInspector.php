<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Resilience;

use Ibexa\DoctrineSchema\Database\Sql\SqlTokenizer;

/**
 * What the text of a statement says about sending it again and about logging it.
 *
 * It does not know the database, and databases read some texts differently. So every answer is the careful one when
 * there is a doubt: not sent again, still in a transaction, not logged.
 *
 * @internal
 */
final class SqlInspector
{
    private const array REPEATABLE = ['SELECT', 'WITH', 'INSERT', 'UPDATE', 'DELETE', 'REPLACE', 'MERGE'];

    /** Words that start a statement of their own, which SQL Server also takes without a semicolon before them. */
    private const array CHANGES = [
        'INSERT', 'UPDATE', 'DELETE', 'MERGE', 'EXEC', 'EXECUTE', 'CALL', 'TRUNCATE', 'CREATE', 'ALTER', 'DROP',
        'BEGIN', 'COMMIT', 'ROLLBACK', 'SAVE', 'DECLARE',
    ];

    /** Before a word of CHANGES they make it a part of the same statement. */
    private const string CONTINUES = '/(?:^| )(?:FOR|FOR NO KEY|ON DUPLICATE KEY|DO|THEN)$/';

    private const array BEGIN_TRANSACTION = ['TRAN', 'TRANSACTION', 'DISTRIBUTED'];

    private const array BEGIN_OPTIONS = [
        'WORK', 'DEFERRED', 'IMMEDIATE', 'EXCLUSIVE', 'CONCURRENT', 'ISOLATION', 'READ', 'NOT',
    ];

    private const string LOCKING_READ = '/\b(?:FOR\s+(?:NO\s+KEY\s+)?UPDATE|FOR\s+(?:KEY\s+)?SHARE'
        . '|INTO|NEXTVAL|SETVAL|GET_LOCK|PG_(?:TRY_)?ADVISORY\w*)\b/i';

    private const string MENTIONS_TRANSACTION = '/\b(?:BEGIN|START|COMMIT|END|ROLLBACK|ABORT|AUTOCOMMIT'
        . '|IMPLICIT_TRANSACTIONS|ANSI_DEFAULTS)\b/i';

    /** A quote behind a backslash and a text in $$ end in a different place depending on the database. */
    private const string AMBIGUOUS_TEXT = '/\\\\[\'"]|\$(?:[a-z_\x80-\xff][\w\x80-\xff]*)?\$/i';

    private readonly SqlTokenizer $tokenizer;

    private readonly SqlTokenizer $bracketTokenizer;

    public function __construct()
    {
        $this->tokenizer = new SqlTokenizer();
        $this->bracketTokenizer = new SqlTokenizer(true);
    }

    /**
     * Whether the database takes back everything this text has done when it ends it because of a deadlock.
     *
     * Several statements in one text are saved one by one on MySQL and SQL Server, so the first ones would run twice.
     */
    public function isSingleStatement(string $sql): bool
    {
        return $this->countChanges($sql) <= 1;
    }

    /**
     * Whether the text is one statement that changes and locks nothing.
     */
    public function isRead(string $sql): bool
    {
        $words = $this->getWords($this->tokenizer->tokenize($sql));

        return ($words[0] ?? '') === 'SELECT'
            && $this->countChanges($sql) === 0
            && preg_match(self::LOCKING_READ, $sql) !== 1;
    }

    /**
     * How many transactions are open after the text.
     */
    public function getOpenTransactions(
        string $sql,
        int $open
    ): int {
        if (preg_match(self::MENTIONS_TRANSACTION, $sql) !== 1) {
            return $open;
        }

        $statements = $this->split($sql);
        foreach ($statements as $words) {
            $began = $this->countBegins($words);
            if ($began > 0) {
                $open += $began;
            } elseif (count($statements) === 1) {
                // in a longer text this can be a part of a procedure
                $open = $this->getOpenAfterEnd($words, $open);
            }
        }

        return $open;
    }

    /**
     * Whether the database opens a transaction by itself from now on, null when the text does not say.
     */
    public function getImplicitTransactions(string $sql): ?bool
    {
        $count = preg_match_all(
            '/\bSET\b[^;]*?\b(?:(AUTOCOMMIT)|IMPLICIT_TRANSACTIONS|ANSI_DEFAULTS)\b\W*(\w*)/i',
            $sql,
            $matches,
            PREG_SET_ORDER
        );
        if ($count === 0 || $count === false) {
            return null;
        }

        foreach ($matches as $match) {
            $value = strtoupper($match[2]);
            if ($match[1] !== '' ? !in_array($value, ['1', 'ON', 'TRUE'], true) : $value !== 'OFF') {
                return true;
            }
        }

        // several settings in one text, or one for later connections only: this one stays as it is
        return $count > 1 || preg_match('/\b(?:GLOBAL|PERSIST\w*)\b|[;,]\s*\S/i', $sql) === 1 ? null : false;
    }

    /**
     * The statement without its texts, numbers and comments, which can be personal.
     */
    public function removeValues(string $sql): string
    {
        $isAmbiguous = preg_match(self::AMBIGUOUS_TEXT, $sql) === 1;
        $result = '';
        $previousType = '';
        $previousText = '';
        foreach ($this->tokenizer->tokenize($sql) as [$type, $text]) {
            $isText = $type === 'text' || ($type === 'quoted' && $text[0] === '"');
            if (
                ($isText && ($isAmbiguous || preg_match('/^n?q$/i', $previousText) === 1))
                || ($type === 'operator' && in_array($text, ["'", '"', '`', '#', '\\'], true))
                || ($text === '$' && $isAmbiguous)
                || ($type === 'space' && substr_count($text, '/*') > 1)
            ) {
                // where the value ends is not certain
                return $result . '?...';
            }

            $result .= match (true) {
                // MySQL takes "..." for a text, others for a name
                $isText, $type === 'number' => '?',
                $type === 'space' => str_ends_with($result, ' ') ? '' : ' ',
                // the rest of 0x4D or 1e5
                $type === 'word' && $previousType === 'number' => '',
                default => $text,
            };
            $previousType = $type;
            $previousText = $text;
        }

        return $result;
    }

    /**
     * How many statements of the text change something; more than one when that is not certain.
     */
    private function countChanges(string $sql): int
    {
        // also inside a text: where that ends depends on the database
        if (str_contains(rtrim($sql, "; \t\r\n"), ';')) {
            return PHP_INT_MAX;
        }

        $words = $this->getWords($this->bracketTokenizer->tokenize($sql));
        if (!in_array($words[0] ?? '', self::REPEATABLE, true)) {
            return PHP_INT_MAX;
        }

        $changes = $words[0] === 'REPLACE' ? 1 : 0;
        foreach ($words as $index => $word) {
            if (in_array($word, self::CHANGES, true)) {
                $before = implode(' ', array_slice($words, max(0, $index - 3), min(3, $index)));
                $changes += preg_match(self::CONTINUES, $before) === 1 ? 0 : 1;
            } elseif ($word === 'INTO' && $words[0] === 'SELECT') {
                ++$changes;
            }
        }

        return $changes;
    }

    /**
     * @param list<string> $words
     */
    private function countBegins(array $words): int
    {
        $count = 0;
        foreach ($words as $index => $word) {
            $next = $words[$index + 1] ?? '';
            if (
                ($word === 'START' && $next === 'TRANSACTION')
                || ($word === 'BEGIN' && in_array($next, self::BEGIN_TRANSACTION, true))
                || ($word === 'BEGIN' && $index === 0 && ($next === '' || in_array($next, self::BEGIN_OPTIONS, true)))
            ) {
                ++$count;
            }
        }

        return $count;
    }

    /**
     * @param list<string> $words
     */
    private function getOpenAfterEnd(
        array $words,
        int $open
    ): int {
        $first = $words[0] ?? '';
        if (in_array('CHAIN', $words, true) && !in_array('NO', $words, true)) {
            return $open;
        }

        if ($first === 'COMMIT' || $first === 'END') {
            // SQL Server counts them, the others know one only
            return max(0, $open - 1);
        }

        // with a name or TO it goes back to a savepoint, and the transaction stays open
        $rest = array_diff(array_slice($words, 1), ['WORK', 'TRAN', 'TRANSACTION', 'AND', 'NO', 'CHAIN']);

        return ($first === 'ROLLBACK' || $first === 'ABORT') && $rest === [] ? 0 : $open;
    }

    /**
     * @return list<list<string>> the words of each statement
     */
    private function split(string $sql): array
    {
        $statements = [[]];
        foreach ($this->tokenizer->tokenize($sql) as $token) {
            if ($token[1] === ';') {
                $statements[] = [];
            } else {
                $statements[count($statements) - 1][] = $token;
            }
        }

        return array_values(array_filter(array_map($this->getWords(...), $statements)));
    }

    /**
     * @param list<array{string, string}> $tokens
     *
     * @return list<string> in upper case, quoted names included
     */
    private function getWords(array $tokens): array
    {
        $words = [];
        foreach ($tokens as [$type, $text]) {
            if ($type === 'word') {
                $words[] = strtoupper($text);
            } elseif ($type === 'quoted') {
                $words[] = $text;
            }
        }

        return $words;
    }
}
