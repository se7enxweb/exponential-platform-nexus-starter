<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Integration;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Ibexa\Bundle\DoctrineMigrations\Migrations\RecordStorage;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateOrders;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CutOffBeforeRecord;

/**
 * What a database looks like after processes that end early or run side by side.
 */
final class ProcessTest extends IntegrationTestCase
{
    private string $output;

    protected function setUp(): void
    {
        parent::setUp();
        $this->output = (string)tempnam(sys_get_temp_dir(), 'platform-migrations-');
    }

    public function testARunIsCutOffBeforeTheRecord(): void
    {
        $migrations = [CreateOrders::class, CutOffBeforeRecord::class];
        $this->useSite($migrations);

        $this->wait($this->start($migrations));

        self::assertRecorded([CreateOrders::class], RecordStorage::TABLE_NAME, $this);
        if (!$this->getConnection()->getDatabasePlatform() instanceof AbstractMySQLPlatform) {
            self::assertNotContains('test_cut_off', $this->getTables());

            return;
        }

        // Without a transaction the change is there and its record is not. The way out is to add the record by hand.
        self::assertContains('test_cut_off', $this->getTables());
        self::assertNotSame(0, $this->platform('migrate')[0]);
        self::assertSame(0, $this->platform('version', ['version' => CutOffBeforeRecord::class, '--add' => true])[0]);
        self::assertSame(0, $this->platform('up-to-date')[0]);
    }

    /**
     * Containers that all start at once: nothing is to be migrated, but each of them prepares the record table.
     */
    public function testRunsWithNothingToMigrateDoNotDisturbEachOther(): void
    {
        for ($round = 0; $round < 5; ++$round) {
            $this->setUp();
            $records = array_fill_keys(self::MIGRATIONS, ['2026-11-10 10:00:00', 12]);
            $this->createRecordTable(self::PROJECT_TABLE, $records);

            $processes = [];
            for ($i = 0; $i < 4; ++$i) {
                $processes[] = $this->start(self::MIGRATIONS);
            }
            $exitCodes = [];
            foreach ($processes as $process) {
                $exitCodes[] = $this->wait($process);
            }

            self::assertSame([0, 0, 0, 0], $exitCodes, (string)file_get_contents($this->output));
            self::assertRecorded(self::MIGRATIONS, RecordStorage::TABLE_NAME, $this);
            self::assertRecorded([], self::PROJECT_TABLE, $this);
        }
    }

    public function testTwoRunsAtTheSameTime(): void
    {
        if ($this->getConnection()->getDatabasePlatform() instanceof AbstractMySQLPlatform) {
            self::markTestSkipped('MySQL and MariaDB cannot take back the half of a change, see the README.');
        }

        for ($round = 0; $round < 5; ++$round) {
            $this->setUp();
            $processes = [$this->start(self::MIGRATIONS), $this->start(self::MIGRATIONS)];
            foreach ($processes as $process) {
                $this->wait($process);
            }

            // One of them may have stopped with an error. What it began is gone, and a further run completes the rest.
            [$exitCode, $output] = $this->platform('migrate');
            self::assertSame(0, $exitCode, $output);
            self::assertRecorded(self::MIGRATIONS, RecordStorage::TABLE_NAME, $this);
            self::assertSame(
                [RecordStorage::TABLE_NAME, 'test_address', 'test_invoice', 'test_order', 'test_order_item'],
                $this->getTables(),
            );
        }
    }

    /**
     * @param list<class-string> $migrations
     *
     * @return resource
     */
    private function start(array $migrations)
    {
        $process = proc_open(
            [
                PHP_BINARY,
                __DIR__ . '/console.php',
                self::PROJECT_DIRECTORY,
                json_encode($migrations, JSON_THROW_ON_ERROR),
                json_encode(['command' => 'ibexa:doctrine:migrations:migrate'], JSON_THROW_ON_ERROR),
            ],
            [1 => ['file', $this->output, 'a'], 2 => ['file', $this->output, 'a']],
            $pipes,
        );
        self::assertIsResource($process);

        return $process;
    }

    /**
     * @param resource $process
     */
    private function wait($process): int
    {
        while (($status = proc_get_status($process))['running']) {
            usleep(10000);
        }
        proc_close($process);

        return $status['exitcode'];
    }
}
