<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Sqlite;

/**
 * Tells what a statement does to the write lock of a SQLite database.
 */
final class StatementKind
{
    public const string READ = 'read';
    public const string WRITE = 'write';
    public const string BEGIN = 'begin';
    public const string END = 'end';
    public const string SAVEPOINT = 'savepoint';
    public const string RELEASE = 'release';
    public const string ROLLBACK_TO = 'rollback to';

    /** @var array<string, string> */
    private const array KEYWORDS = [
        'SELECT' => self::READ,
        'EXPLAIN' => self::READ,
        'VALUES' => self::READ,
        'ATTACH' => self::READ,
        'DETACH' => self::READ,
        'BEGIN' => self::BEGIN,
        'COMMIT' => self::END,
        'END' => self::END,
        'SAVEPOINT' => self::SAVEPOINT,
        'RELEASE' => self::RELEASE,
    ];

    /**
     * Anything not known to be harmless counts as a write, the safe side.
     */
    public static function of(string $sql): string
    {
        // Only the start matters; an import's statement can be megabytes long
        $head = substr($sql, 0, 4096);
        $head = (string)preg_replace('#^(?:[\s;]+|--[^\n]*(?:\n|$)|/\*.*?\*/)+#s', '', $head);
        $keyword = preg_match('/^[A-Za-z]+/', $head, $match) === 1 ? strtoupper($match[0]) : '';

        if ($keyword === '') {
            // nothing but comments, such as the schema importer's "-- "; or a comment longer than the part read
            return strlen($sql) > 4096 ? self::WRITE : self::READ;
        }

        if ($keyword === 'ROLLBACK') {
            return preg_match('/^ROLLBACK\s+(?:TRANSACTION\s+)?TO\b/i', $head) === 1 ? self::ROLLBACK_TO : self::END;
        }

        if ($keyword === 'PRAGMA') {
            $writes = strpos($head, '=') !== false
                || preg_match('/\b(?:wal_checkpoint|optimize|incremental_vacuum)\b/i', $head) === 1;

            // The connection's own settings need no lock
            $connectionOnly = preg_match(
                '/^PRAGMA\s+(?:foreign_keys|busy_timeout|synchronous|cache_size|temp_store|mmap_size)\b/i',
                $head
            ) === 1;

            return $writes && !$connectionOnly ? self::WRITE : self::READ;
        }

        if ($keyword === 'WITH') {
            return preg_match('/\b(?:INSERT|UPDATE|DELETE|REPLACE)\b/i', $sql) === 1 ? self::WRITE : self::READ;
        }

        return self::KEYWORDS[$keyword] ?? self::WRITE;
    }
}
