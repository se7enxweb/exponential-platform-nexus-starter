<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Driver\Sqlite;

use PDO;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/**
 * Doctrine Migrations commits only when PDO knows of a transaction. The migrations run in a process of their own; what
 * this one finds in the file afterwards has been saved.
 */
final class MigrationsTest extends TestCase
{
    use TemporaryDirectoryTrait;

    private const array MIGRATIONS = ['Version1CreateArticles', 'Version2AddArticle', 'Version3WithoutTransaction'];

    private string $path;

    protected function setUp(): void
    {
        $this->path = $this->createTemporaryDirectory() . '/data.db';
    }

    /**
     * @param list<string> $migrations
     */
    #[DataProvider('provideRuns')]
    public function testMigrationsAreSaved(
        bool $allOrNothing,
        array $migrations
    ): void {
        self::assertSame(
            ['failure' => null, 'level' => 0, 'driver' => true],
            $this->migrate($allOrNothing, $migrations)
        );

        self::assertSame(['first', 'second'], $this->read('SELECT name FROM article ORDER BY id'));
        self::assertCount(count($migrations), $this->read('SELECT version FROM doctrine_migration_versions'));
        self::assertSame(
            in_array('Version3WithoutTransaction', $migrations, true) ? ['author'] : [],
            $this->read("SELECT name FROM sqlite_master WHERE name = 'author'")
        );
        $this->assertSavedAfterwards(1);
    }

    /**
     * @return iterable<string, array{bool, list<string>}>
     */
    public static function provideRuns(): iterable
    {
        yield 'one transaction each, and one migration without' => [false, self::MIGRATIONS];
        // Doctrine Migrations refuses "all or nothing" with a migration that has no transaction
        yield 'all or nothing' => [true, array_slice(self::MIGRATIONS, 0, 2)];
    }

    /**
     * @param list<string> $articles
     */
    #[DataProvider('provideFailures')]
    public function testAFailedMigrationIsUndone(
        bool $allOrNothing,
        array $articles
    ): void {
        $this->migrate(false, ['Version1CreateArticles']);
        $report = $this->migrate($allOrNothing, ['Version2AddArticle', 'Version4Fails']);
        self::assertStringContainsString('nowhere', (string)$report['failure']);
        self::assertSame(0, $report['level']);
        self::assertSame($articles, $this->read('SELECT name FROM article ORDER BY id'));
        self::assertCount(count($articles), $this->read('SELECT version FROM doctrine_migration_versions'));
        $this->assertSavedAfterwards(2);
    }

    /**
     * @return iterable<string, array{bool, list<string>}>
     */
    public static function provideFailures(): iterable
    {
        yield 'one transaction each' => [false, ['first', 'second']];
        yield 'all or nothing' => [true, ['first']];
    }

    /**
     * What the same process has saved once the migrations were done.
     */
    private function assertSavedAfterwards(int $runs): void
    {
        $names = [];
        for ($i = 0; $i < $runs; ++$i) {
            array_push($names, 'in a transaction', 'on its own');
        }
        self::assertSame($names, $this->read('SELECT name FROM afterwards ORDER BY rowid'));
    }

    /**
     * @param list<string> $migrations
     *
     * @return array<string, mixed>
     */
    private function migrate(
        bool $allOrNothing,
        array $migrations
    ): array {
        $process = proc_open(
            [
                PHP_BINARY,
                __DIR__ . '/_scripts/migrate.php',
                $this->path,
                $allOrNothing ? '1' : '0',
                implode(',', $migrations),
            ],
            [1 => ['pipe', 'w'], 2 => ['file', $this->path . '.errors', 'w']],
            $pipes
        );
        self::assertIsResource($process);
        $output = (string)stream_get_contents($pipes[1]);
        proc_close($process);
        // PHP can print notices of its own before the report
        $report = json_decode((string)strrchr("\n" . $output, "\n"), true);
        self::assertIsArray($report, $output . file_get_contents($this->path . '.errors'));

        return $report;
    }

    /**
     * @return list<string>
     */
    private function read(string $sql): array
    {
        $statement = (new PDO('sqlite:' . $this->path))->query($sql);
        self::assertNotFalse($statement);

        return array_map('strval', array_values($statement->fetchAll(PDO::FETCH_COLUMN)));
    }
}
