<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Database\Capabilities;

/**
 * How a database writes texts, names and comments in SQL.
 *
 * For code that has to find the names in a statement without touching what stands inside a text.
 * The defaults are those of the SQL standard, which also serve for a database nobody described.
 */
final readonly class SqlLexicalRules
{
    /**
     * @param list<string> $stringQuotes characters that open and close a text; doubled inside it
     * @param array<string, string> $identifierQuotes closing quote of a name per opening quote; the closing one is doubled inside it
     * @param bool $backslashEscapes whether a backslash escapes the next character in every text
     * @param bool $escapeStrings whether a text E'...' has backslash escapes although others have none (PostgreSQL)
     * @param bool $dollarQuotes whether $tag$...$tag$ is a text (PostgreSQL)
     * @param bool $alternativeQuotes whether q'[...]' is a text (Oracle)
     * @param bool $hashComments whether # starts a comment (MySQL)
     * @param bool $nestedComments whether comments can stand inside comments (PostgreSQL, SQL Server)
     */
    public function __construct(
        public array $stringQuotes = ["'"],
        public array $identifierQuotes = ['"' => '"'],
        public bool $backslashEscapes = false,
        public bool $escapeStrings = false,
        public bool $dollarQuotes = false,
        public bool $alternativeQuotes = false,
        public bool $hashComments = false,
        public bool $nestedComments = false,
    ) {}
}
