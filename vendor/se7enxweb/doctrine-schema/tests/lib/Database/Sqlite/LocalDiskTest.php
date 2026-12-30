<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Sqlite;

use Ibexa\DoctrineSchema\Database\Sqlite\LocalDisk;
use Ibexa\Tests\DoctrineSchema\Driver\Sqlite\TemporaryDirectoryTrait;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class LocalDiskTest extends TestCase
{
    use TemporaryDirectoryTrait;

    private const string MOUNTS = <<<'MOUNTS'
        22 1 8:1 / / rw,relatime shared:1 - ext4 /dev/sda1 rw
        30 22 0:40 / /srv rw,relatime shared:2 - xfs /dev/sdb1 rw
        31 30 0:41 / /srv/nfs rw,relatime shared:3 - nfs4 nas:/export rw,vers=4.2
        32 30 0:42 / /srv/smb rw - cifs //nas/share rw
        33 30 0:43 / /srv/litefs rw master:4 - fuse.litefs litefs rw
        34 30 0:44 / /srv/container rw - overlay overlay rw,lowerdir=/a
        35 30 0:45 / /srv/with\040blank rw - nfs nas:/b rw
        36 30 0:46 / /srv/twice rw - ext4 /dev/sdc1 rw
        37 36 0:47 / /srv/twice rw - ceph mon:/ rw
        38 30 0:48 / /srv/shared rw - virtiofs host rw
        39 30 0:49 / /srv/new rw - somethingnew x rw
        MOUNTS;

    #[DataProvider('providePaths')]
    public function testContains(
        string $path,
        bool $expected
    ): void {
        $file = $this->createTemporaryDirectory() . '/mountinfo';
        file_put_contents($file, self::MOUNTS . "\n");

        self::assertSame($expected, (new LocalDisk($file))->contains($path));
    }

    /**
     * @return iterable<string, array{string, bool}>
     */
    public static function providePaths(): iterable
    {
        yield 'root disk' => ['/var/data.db', true];
        yield 'second disk' => ['/srv/data.db', true];
        yield 'a name that only begins like a mount' => ['/srv/nfsdata/data.db', true];
        yield 'NFS' => ['/srv/nfs/data.db', false];
        yield 'SMB' => ['/srv/smb/data.db', false];
        yield 'FUSE' => ['/srv/litefs/data.db', false];
        yield 'container layer' => ['/srv/container/data.db', false];
        yield 'blank in the name' => ['/srv/with blank/data.db', false];
        yield 'the later of two mounts' => ['/srv/twice/data.db', false];
        yield 'shared with the host' => ['/srv/shared/data.db', false];
        yield 'unknown' => ['/srv/new/data.db', false];
        yield 'relative' => ['var/data.db', false];
    }

    public function testUnknownWithoutMountInformation(): void
    {
        self::assertFalse((new LocalDisk('/does/not/exist'))->contains('/var/data.db'));
    }
}
