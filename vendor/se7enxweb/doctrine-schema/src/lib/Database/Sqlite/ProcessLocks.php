<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Sqlite;

/**
 * Tells whether this very process holds a lock, through another connection: waiting for that could never end.
 *
 * Only Linux tells; elsewhere the answer is no, and a writer waits until its time is over.
 *
 * @internal
 */
final class ProcessLocks
{
    /** The byte of the "-shm" file that SQLite locks for the writer in WAL mode */
    private const int WAL_WRITE_BYTE = 120;

    /** The byte of the database that SQLite locks for the writer in the older journal modes */
    private const int RESERVED_BYTE = 0x40000001;

    /**
     * @param resource $file
     */
    public static function hasFileLocked($file): bool
    {
        $stat = fstat($file);

        return $stat !== false && self::has('FLOCK', $stat['ino'], '\S+');
    }

    /**
     * Whether a connection of this process has a transaction open that writes to the database.
     */
    public static function hasWriterOn(string $database): bool
    {
        foreach (['-shm' => self::WAL_WRITE_BYTE, '' => self::RESERVED_BYTE] as $suffix => $byte) {
            // only looked at, never opened: closing the file would release SQLite's own locks on it
            clearstatcache(true, $database . $suffix);
            $inode = @fileinode($database . $suffix);
            if ($inode !== false && self::has('POSIX', $inode, (string)$byte)) {
                return true;
            }
        }

        return false;
    }

    private static function has(
        string $type,
        int $inode,
        string $firstByte
    ): bool {
        // The requests of a threaded server share one process id
        $locks = PHP_ZTS ? false : @file('/proc/locks', FILE_IGNORE_NEW_LINES);
        if ($locks === false) {
            return false;
        }

        $pattern = sprintf('/\s%s\s+\S+\s+WRITE\s+%d\s+\S+:%d\s+%s\s/', $type, (int)getmypid(), $inode, $firstByte);
        foreach ($locks as $lock) {
            // "->" marks a process that waits for the lock
            if (strpos($lock, '->') === false && preg_match($pattern, $lock) === 1) {
                return true;
            }
        }

        return false;
    }
}
