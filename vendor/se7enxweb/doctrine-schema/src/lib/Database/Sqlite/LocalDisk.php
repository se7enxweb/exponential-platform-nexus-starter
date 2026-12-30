<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Sqlite;

/**
 * Tells whether a file lies on a disk of this machine.
 *
 * SQLite's WAL mode shares memory between the processes that use a database, which works on one machine only. A file
 * counts as local only when the operating system names a file system known to be local. Network, cluster and FUSE file
 * systems, a container's overlay, an unknown name, a system without /proc: all count as "not known to be local".
 */
final class LocalDisk
{
    private const array LOCAL_FILE_SYSTEMS = [
        'bcachefs', 'btrfs', 'ext2', 'ext3', 'ext4', 'f2fs', 'jfs', 'ramfs', 'reiserfs', 'tmpfs', 'xfs', 'zfs',
    ];

    public function __construct(
        private readonly string $mountInfoFile = '/proc/self/mountinfo'
    ) {}

    /**
     * @param string $path an absolute path without links
     */
    public function contains(string $path): bool
    {
        return in_array($this->getFileSystem($path), self::LOCAL_FILE_SYSTEMS, true);
    }

    /**
     * The file system $path lies on, null when it cannot be told.
     */
    public function getFileSystem(string $path): ?string
    {
        $mounts = @file($this->mountInfoFile, FILE_IGNORE_NEW_LINES);
        if ($mounts === false || $path === '' || $path[0] !== '/') {
            return null;
        }

        $fileSystem = null;
        $longest = -1;
        foreach ($mounts as $mount) {
            // "36 35 98:0 /root /mount/point rw,noatime master:1 - ext4 /dev/sda1 rw"
            $halves = explode(' - ', $mount, 2);
            $fields = explode(' ', $halves[0]);
            if (!isset($halves[1], $fields[4])) {
                return null;
            }

            $mountPoint = self::decode($fields[4]);
            $prefix = rtrim($mountPoint, '/') . '/';
            // of several mounts on one directory the last one is seen
            if (($path === $mountPoint || strpos($path, $prefix) === 0) && strlen($mountPoint) >= $longest) {
                $longest = strlen($mountPoint);
                $fileSystem = explode(' ', $halves[1])[0];
            }
        }

        return $fileSystem;
    }

    /**
     * A blank, tab, line break or backslash in a mount point is written as three octal digits.
     */
    private static function decode(string $mountPoint): string
    {
        return (string)preg_replace_callback(
            '/\\\\([0-7]{3})/',
            static function (array $match): string {
                return chr((int)octdec($match[1]) & 0xFF);
            },
            $mountPoint
        );
    }
}
