<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Sql;

/**
 * Splits a statement of standard SQL into its parts, for the drivers that have to rewrite it.
 *
 * @internal
 */
final class SqlTokenizer
{
    private const array TYPES = ['space', 'text', 'quoted', 'named', 'positional', 'number', 'word', 'operator'];

    private const string PATTERN = <<<'REGEX'
        ~
          (?<space>\s+|--[^\r\n]*|/\*.*?\*/)
        | (?<text>[nN]?'(?:[^']++|'')*+')
        | (?<quoted>"[^"]*"|`[^`]*`%s)
        | (?<named>:[A-Za-z_][A-Za-z0-9_]*)
        | (?<positional>\?)
        | (?<number>\d+(?:\.\d+)?)
        | (?<word>[A-Za-z_\x80-\xff][\w$\#\x80-\xff]*)
        | (?<operator><>|!=|<=|>=|\|\||.)
        ~xs
        REGEX;

    private readonly string $pattern;

    /**
     * @param bool $bracketsQuoteNames whether [name] is a quoted name, as in SQL Server
     */
    public function __construct(bool $bracketsQuoteNames = false)
    {
        $this->pattern = sprintf(self::PATTERN, $bracketsQuoteNames ? '|\[(?:[^\]]|\]\])*\]' : '');
    }

    /**
     * @return list<array{string, string}> type and text of each token
     */
    public function tokenize(string $sql): array
    {
        $tokens = [];
        $offset = 0;
        $length = strlen($sql);
        while (
            $offset < $length
            && preg_match($this->pattern, $sql, $match, PREG_UNMATCHED_AS_NULL, $offset) === 1
        ) {
            foreach (self::TYPES as $type) {
                if ($match[$type] !== null) {
                    $tokens[] = [$type, $match[$type]];
                    break;
                }
            }
            $offset += strlen((string)$match[0]);
        }

        return $tokens;
    }
}
