<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\SqlServer;

/**
 * Texts written into a statement.
 *
 * @internal
 */
final class SqlServerLiteral
{
    private function __construct() {}

    /**
     * The literal of a text. It is marked as Unicode when that makes a difference.
     */
    public static function fromText(string $text): string
    {
        return self::keepLineBreaks(
            (preg_match('/[\x80-\xff]/', $text) === 1 ? 'N' : '') . "'" . str_replace("'", "''", $text) . "'"
        );
    }

    /**
     * SQL Server takes a backslash at the end of a line for "the text goes on in the next line" and drops both
     * characters. The text is put together from two parts there, so that the backslash is followed by a quote.
     *
     * @see https://learn.microsoft.com/en-us/sql/t-sql/language-elements/sql-server-utilities-statements-backslash
     *
     * @param string $literal with its quotes
     */
    public static function keepLineBreaks(string $literal): string
    {
        if (preg_match('/\\\\[\r\n]/', $literal) !== 1) {
            return $literal;
        }

        $parts = preg_replace('/\\\\(?=[\r\n])/', "\\\\' + N'", $literal[0] === "'" ? 'N' . $literal : $literal);

        // shorter texts put together would be cut after 4,000 characters
        return "(CAST(N'' AS NVARCHAR(MAX)) + " . $parts . ')';
    }
}
