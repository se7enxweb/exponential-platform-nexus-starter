<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Sqlite;

use const DIRECTORY_SEPARATOR;

/**
 * Names the two lock files that queue the writers of a SQLite database.
 *
 * Exponential's own SQLite driver uses the same files, so the writers of both stand in one queue.
 */
final class LockFiles
{
    public const string GATE = 'writer-lock';
    public const string QUEUE = 'writer-queue';

    /**
     * The database file with every link resolved, so that all spellings of its path give the same lock files.
     *
     * An empty string for a database without a file of its own (in memory, temporary, a file: URI).
     */
    public static function resolve(string $path): string
    {
        if ($path === '' || $path === ':memory:' || strpos($path, 'file:') === 0) {
            return '';
        }

        $real = realpath($path);
        if ($real !== false) {
            return $real;
        }

        $directory = realpath(dirname($path));

        return $directory !== false ? rtrim($directory, '/' . DIRECTORY_SEPARATOR) . '/' . basename($path) : $path;
    }

    /**
     * The same text for every spelling of a resolved path: Windows ignores case and knows two separators.
     *
     * strtolower() depends on the language settings before PHP 8.2, so only A to Z are changed.
     *
     * @param string $database a path from {@see LockFiles::resolve()}
     * @param string $separator the directory separator of the system
     */
    public static function key(
        string $database,
        string $separator = DIRECTORY_SEPARATOR
    ): string {
        return $separator === '\\'
            ? strtr($database, '\\ABCDEFGHIJKLMNOPQRSTUVWXYZ', '/abcdefghijklmnopqrstuvwxyz')
            : $database;
    }

    /**
     * @param string $database a path from {@see LockFiles::resolve()}
     *
     * @return string an empty string when there is no place for the file
     */
    public static function path(
        string $database,
        string $suffix,
        string $lockDirectory = ''
    ): string {
        if ($database === '') {
            return '';
        }

        if ($lockDirectory === '') {
            // A LiteFS mount (its .lag file is in every mount) holds databases only: another file created there stops
            // LiteFS from creating the database's journal
            return is_file(dirname($database) . '/.lag') ? '' : $database . '.' . $suffix;
        }

        return sprintf(
            '%s/%s-%s.%s',
            rtrim($lockDirectory, '/\\'),
            basename($database),
            substr(md5(self::key($database)), 0, 8),
            $suffix
        );
    }
}
