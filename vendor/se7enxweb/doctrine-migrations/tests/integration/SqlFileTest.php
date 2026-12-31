<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Integration;

use Ibexa\Bundle\DoctrineMigrations\Migrations\RecordStorage;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\AdjustNothing;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateNotes;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateOrders;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\TooManyValues;
use PDO;

/**
 * The file of "--write-sql" is run by hand on a new database, then the migrations are recorded by hand.
 */
final class SqlFileTest extends IntegrationTestCase
{
    private const array TABLES = ['test_note', 'test_order', 'test_order_item'];

    public function testTheFileDoesTheWorkOfTheCommand(): void
    {
        $this->useSite([CreateOrders::class, CreateNotes::class, AdjustNothing::class]);
        $file = sys_get_temp_dir() . '/' . uniqid('platform-migrations-') . '.sql';
        [$exitCode, $output] = $this->platform('migrate', ['--dry-run' => true, '--write-sql' => $file]);
        self::assertSame(0, $exitCode, $output);
        self::assertSame([], $this->getTables());

        $sql = (string)file_get_contents($file);
        self::assertStringNotContainsString(RecordStorage::TABLE_NAME, $sql);
        self::assertStringContainsString('-- Version ' . CreateOrders::class, $sql);
        self::assertStringContainsString('-- Version ' . CreateNotes::class, $sql);
        self::assertStringNotContainsString('-- Version ' . AdjustNothing::class, $sql);
        self::assertStringContainsString('nothing to do: ' . AdjustNothing::class, $sql);

        self::assertStringContainsString('"migrate next"', $sql);

        $this->runByHand($sql);
        self::assertSame(self::TABLES, $this->getTables());
        $rows = $this->getNotes();

        foreach ([CreateOrders::class, CreateNotes::class] as $version) {
            self::assertSame(0, $this->platform('version', ['version' => $version, '--add' => true])[0]);
        }
        self::assertStringContainsString('1 migration is available', $this->platform('up-to-date')[1]);
        self::assertSame(0, $this->platform('migrate')[0]);
        self::assertSame(0, $this->platform('up-to-date')[0]);

        // The command itself leaves the same rows.
        $this->setUp();
        $this->useSite([CreateNotes::class]);
        self::assertSame(0, $this->platform('migrate')[0]);
        self::assertSame($rows, $this->getNotes());
        self::assertSame(CreateNotes::TEXT, $rows[0][1]);
        self::assertSame(['3', '7', '8', CreateNotes::DATA], $rows[2]);
    }

    /**
     * The procedure of the README for a database that somebody else changes.
     */
    public function testOneMigrationAtATimeDoesAllTheWork(): void
    {
        $this->useSite([CreateOrders::class, CreateNotes::class, AdjustNothing::class]);
        $files = 0;
        for ($step = 0; $step < 3; ++$step) {
            self::assertSame(1, $this->platform('up-to-date')[0]);
            $file = sys_get_temp_dir() . '/' . uniqid('platform-migrations-') . '.sql';
            [$exitCode, $output] = $this->platform('migrate', ['version' => 'next', '--dry-run' => true, '--write-sql' => $file]);
            self::assertSame(0, $exitCode, $output);

            $sql = is_file($file) ? (string)file_get_contents($file) : '';
            self::assertStringNotContainsString('several migrations', $sql);
            if (preg_match('/^-- Version (\S+)$/m', $sql, $match) === 1) {
                $this->runByHand($sql);
                self::assertSame(0, $this->platform('version', ['version' => $match[1], '--add' => true])[0]);
                ++$files;
            } else {
                self::assertSame(0, $this->platform('migrate', ['version' => 'next'])[0]);
            }
        }

        self::assertSame(2, $files);
        self::assertSame(0, $this->platform('up-to-date')[0]);
        self::assertSame(array_merge([RecordStorage::TABLE_NAME], self::TABLES), $this->getTables());
        self::assertCount(3, $this->getNotes());
    }

    public function testNoFileIsWrittenWhenTheValuesDoNotMatch(): void
    {
        $this->useSite([CreateOrders::class, TooManyValues::class]);
        $file = sys_get_temp_dir() . '/' . uniqid('platform-migrations-') . '.sql';

        [$exitCode, $output] = $this->platform('migrate', ['--dry-run' => true, '--write-sql' => $file]);

        self::assertNotSame(0, $exitCode);
        self::assertStringContainsString('No SQL file is written', $output);
        self::assertFileDoesNotExist($file);
        self::assertSame([], $this->getTables());
    }

    public function testAllCanBeRecordedAtOnce(): void
    {
        self::assertSame(0, $this->platform('version', ['--add' => true, '--all' => true])[0]);
        self::assertSame(0, $this->platform('up-to-date')[0]);
        self::assertSame([RecordStorage::TABLE_NAME], $this->getTables());
    }

    /**
     * @return list<list<string|null>>
     */
    private function getNotes(): array
    {
        $rows = $this->getConnection()->fetchAllNumeric('SELECT id, text, amount, data FROM test_note ORDER BY id');

        return array_map(
            static fn (array $row): array => array_map(
                static fn ($value): ?string => is_resource($value)
                    ? (string)stream_get_contents($value)
                    : (is_scalar($value) ? (string)$value : null),
                $row,
            ),
            $rows,
        );
    }

    private function runByHand(string $sql): void
    {
        $pdo = $this->getConnection()->getNativeConnection();
        self::assertInstanceOf(PDO::class, $pdo);
        if ($pdo->getAttribute(PDO::ATTR_DRIVER_NAME) !== 'mysql') {
            $pdo->exec($sql);

            return;
        }

        // An error in a later statement shows when its result is read.
        $statement = $pdo->query($sql);
        self::assertNotFalse($statement);
        while ($statement->nextRowset()) {
        }
    }
}
