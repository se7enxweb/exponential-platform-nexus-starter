<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Sqlite;

use Ibexa\DoctrineSchema\Database\Sqlite\LockFiles;
use Ibexa\Tests\DoctrineSchema\Driver\Sqlite\TemporaryDirectoryTrait;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/**
 * Exponential names the same files by the same rule: a change here needs the same change there.
 */
final class LockFilesTest extends TestCase
{
    use TemporaryDirectoryTrait;

    public function testNextToTheDatabase(): void
    {
        self::assertSame('/srv/site/data.db.writer-lock', LockFiles::path('/srv/site/data.db', LockFiles::GATE));
        self::assertSame('/srv/site/data.db.writer-queue', LockFiles::path('/srv/site/data.db', LockFiles::QUEUE));
    }

    public function testInALockDirectory(): void
    {
        self::assertSame(
            '/srv/locks/data.db-' . substr(md5('/srv/site/data.db'), 0, 8) . '.writer-lock',
            LockFiles::path('/srv/site/data.db', LockFiles::GATE, '/srv/locks/')
        );
    }

    public function testEverySpellingOfAPathNamesTheSameFile(): void
    {
        $directory = $this->createTemporaryDirectory();
        mkdir($directory . '/real');
        touch($directory . '/real/data.db');
        symlink($directory . '/real', $directory . '/linked');
        symlink($directory . '/real/data.db', $directory . '/link.db');

        $expected = $directory . '/real/data.db';
        self::assertSame($expected, LockFiles::resolve($directory . '/real/data.db'));
        self::assertSame($expected, LockFiles::resolve($directory . '/linked/data.db'));
        self::assertSame($expected, LockFiles::resolve($directory . '/link.db'));
        self::assertSame($expected, LockFiles::resolve($directory . '/real/../linked/./data.db'));
        self::assertSame($directory . '/real/new.db', LockFiles::resolve($directory . '/linked/new.db'));
    }

    #[DataProvider('provideKeys')]
    public function testKeyOfAPath(
        string $path,
        string $separator,
        string $key,
        string $hash
    ): void {
        self::assertSame($key, LockFiles::key($path, $separator));
        self::assertSame($hash, substr(md5($key), 0, 8));
    }

    /**
     * @return iterable<string, array{string, string, string, string}>
     */
    public static function provideKeys(): iterable
    {
        $key = 'd:/sites/data/site.db';
        yield 'Windows' => ['D:\\Sites\\Data\\site.db', '\\', $key, 'b5dd6034'];
        yield 'Windows, slashes and a small drive letter' => ['d:/sites/data/site.db', '\\', $key, 'b5dd6034'];
        yield 'Windows, mixed' => ['D:\\Sites/Data\\SITE.DB', '\\', $key, 'b5dd6034'];
        yield 'elsewhere' => ['/srv/Data/site.db', '/', '/srv/Data/site.db', '01f13a9f'];
        yield 'elsewhere, a backslash is part of the name' => ['/srv/a\\B.db', '/', '/srv/a\\B.db', substr(md5('/srv/a\\B.db'), 0, 8)];
    }

    public function testDatabasesWithoutAFile(): void
    {
        foreach ([':memory:', '', 'file:data.db?mode=ro'] as $path) {
            self::assertSame('', LockFiles::resolve($path));
        }

        self::assertSame('', LockFiles::path('', LockFiles::GATE));
        self::assertSame('', LockFiles::path('', LockFiles::GATE, '/srv/locks'));
    }

    public function testNothingIsCreatedInALiteFsMount(): void
    {
        $directory = $this->createTemporaryDirectory();
        touch($directory . '/.lag');

        self::assertSame('', LockFiles::path($directory . '/data.db', LockFiles::GATE));
        self::assertNotSame('', LockFiles::path($directory . '/data.db', LockFiles::GATE, '/srv/locks'));
    }
}
