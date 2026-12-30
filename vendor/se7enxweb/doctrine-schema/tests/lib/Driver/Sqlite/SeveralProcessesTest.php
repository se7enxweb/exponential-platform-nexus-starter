<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Driver\Sqlite;

use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSettings;
use PDO;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Group;
use PHPUnit\Framework\TestCase;

/**
 * Several processes save in the same SQLite file at the same time.
 */
final class SeveralProcessesTest extends TestCase
{
    use FetchValueTrait;
    use TemporaryDirectoryTrait;

    private const int PROCESSES = 8;
    private const int SAVES = 40;

    private string $path;

    /** @var array<int, array{resource, string}> */
    private array $processes = [];

    protected function setUp(): void
    {
        $this->path = $this->createTemporaryDirectory() . '/data.db';
        $pdo = $this->open();
        $pdo->exec('CREATE TABLE saved (id INTEGER PRIMARY KEY, process INT, number INT)');
        $pdo->exec('CREATE TABLE counter (id INTEGER PRIMARY KEY, total INT)');
        $pdo->exec('INSERT INTO counter VALUES (1, 0)');
    }

    protected function tearDown(): void
    {
        foreach ($this->processes as $process) {
            proc_terminate($process[0], 9);
            proc_close($process[0]);
        }
        $this->processes = [];
    }

    #[DataProvider('provideJournalModes')]
    public function testEverySaveIsStored(
        string $wal,
        string $mode
    ): void {
        for ($i = 0; $i < self::PROCESSES; ++$i) {
            $this->start('platform', 'save', $i, self::SAVES, $wal);
        }

        $reports = $this->finish();
        self::assertSame(0, array_sum(array_column($reports, 'failed')), $this->errors());
        $this->assertStored(self::PROCESSES * self::SAVES);
        self::assertSame($mode, $this->fetchValue($this->open(), 'PRAGMA journal_mode'));
    }

    /**
     * @return iterable<string, array{string, string}>
     */
    public static function provideJournalModes(): iterable
    {
        yield 'WAL' => [SqliteSettings::WAL_ON, 'wal'];
        yield 'the older journal mode' => [SqliteSettings::WAL_OFF, 'delete'];
    }

    /**
     * Shows what the driver is for: the same saves with Doctrine's own driver.
     */
    public function testSwitchedOffSavesAreLostAsBefore(): void
    {
        $this->open()->exec('PRAGMA journal_mode = WAL');
        for ($i = 0; $i < self::PROCESSES; ++$i) {
            $this->start('platform', 'save', $i, self::SAVES, 'on', [SqliteSettings::ENV_SWITCH => 'off']);
        }

        $failed = array_sum(array_column($this->finish(), 'failed'));
        self::assertGreaterThan(0, $failed);
        fwrite(STDERR, sprintf("\nDoctrine's own driver: %d of %d saves failed\n", $failed, self::PROCESSES * self::SAVES));
        self::assertFileDoesNotExist($this->path . '.writer-lock');
    }

    public function testStatementsWithoutATransactionAreStored(): void
    {
        for ($i = 0; $i < 4; ++$i) {
            $this->start('platform', 'save', $i, 25);
            $this->start('platform', 'single', 10 + $i, 25);
        }

        $reports = $this->finish();
        self::assertSame(0, array_sum(array_column($reports, 'failed')), $this->errors());
        self::assertSame(200, (int)$this->fetchValue($this->open(), 'SELECT total FROM counter'));
    }

    public function testAProcessThatIsKilledBlocksNobodyAndLeavesNothing(): void
    {
        $this->start('platform', 'hold', 0, 0);
        $this->waitUntilReady();
        self::assertFalse($this->isGateFree(), 'The process holds the lock.');

        proc_terminate($this->processes[0][0], 9);
        proc_close($this->processes[0][0]);
        $this->processes = [];

        $start = microtime(true);
        $this->start('platform', 'save', 1, 5);
        $reports = $this->finish();
        self::assertSame(0, $reports[0]['failed'], $this->errors());
        self::assertLessThan(10, microtime(true) - $start);
        $this->assertStored(5);
    }

    /**
     * In WAL mode a long read neither holds up the writers nor sees what they write.
     */
    public function testALongReadBesideWriters(): void
    {
        $this->open()->exec('PRAGMA journal_mode = WAL');
        $this->start('platform', 'read', 0, 0);
        for ($i = 1; $i <= 4; ++$i) {
            $this->start('platform', 'save', $i, 25);
        }

        $this->waitUntilReady();
        touch($this->path . '.go');
        $reader = $this->processes[0];
        $this->processes = array_slice($this->processes, 1);
        $reports = $this->finish();
        self::assertSame(0, array_sum(array_column($reports, 'failed')), $this->errors());
        $this->assertStored(100);

        touch($this->path . '.finish');
        $this->processes = [$reader];
        self::assertSame([['failed' => 0, 'first' => 0, 'last' => 0, 'rows' => 0]], $this->finish());
    }

    public function testWritersWaitForALongTransactionThatOnlyReads(): void
    {
        $this->start('platform', 'transaction', 0, 0);
        $this->waitUntilReady();
        for ($i = 1; $i <= 4; ++$i) {
            $this->start('platform', 'save', $i, 5);
        }

        $start = microtime(true);
        $reports = $this->finish();
        self::assertGreaterThan(1.9, microtime(true) - $start);
        self::assertSame(0, array_sum(array_column($reports, 'failed')), $this->errors());
        $this->assertStored(20);
    }

    #[Group('exponential')]
    public function testExponentialAndThePlatformOnOneFile(): void
    {
        $this->requireExponential();
        for ($i = 0; $i < 4; ++$i) {
            $this->start('platform', 'save', $i, self::SAVES);
            $this->start('exponential', 'save', 10 + $i, self::SAVES);
        }

        $reports = $this->finish();
        $platform = $exponential = 0;
        foreach ($reports as $i => $report) {
            $i % 2 === 0 ? $platform += $report['failed'] : $exponential += $report['failed'];
        }

        self::assertSame(0, $platform, $this->errors());
        if ($this->hasExponentialAWriterQueue()) {
            self::assertSame(0, $exponential, $this->errors());
        } else {
            // before its writer queue, Exponential itself could fail a save; it must then be told, never lose one
            fwrite(STDERR, sprintf("\nThis Exponential failed %d of %d saves itself\n", $exponential, 4 * self::SAVES));
        }
        $this->assertStored(8 * self::SAVES - $exponential);
    }

    #[Group('exponential')]
    public function testExponentialAndThePlatformInOneProcess(): void
    {
        $this->requireExponential();
        $this->start('exponential', 'bridge', 1, 20);
        $report = $this->finish()[0];

        self::assertSame(40, $report['in turn'], $this->errors());
        self::assertStringContainsString('same process', $report['platform inside exponential']);
        self::assertLessThan(1, $report['platform waited']);
        self::assertNotSame('saved', $report['exponential inside platform']);
        self::assertSame(1, $report['exponential beside platform'], 'Exponential saves beside an idle transaction.');
        self::assertSame(3, $report['kept'], 'What each had begun first was kept.');
        self::assertSame(1, $report['afterwards'], 'Exponential goes on after its error.');
    }

    private function requireExponential(): void
    {
        if (!is_file(getenv('EXPONENTIAL_ROOT') . '/lib/ezdb/classes/ezsqlite3db.php')) {
            self::markTestSkipped('EXPONENTIAL_ROOT does not name an unpacked Exponential.');
        }
    }

    private function hasExponentialAWriterQueue(): bool
    {
        $driver = (string)file_get_contents(getenv('EXPONENTIAL_ROOT') . '/lib/ezdb/classes/ezsqlite3db.php');

        return str_contains($driver, 'writer-queue');
    }

    private function assertStored(int $saves): void
    {
        $pdo = $this->open();
        self::assertSame($saves, (int)$this->fetchValue($pdo, 'SELECT COUNT(*) FROM saved'), 'rows');
        self::assertSame($saves, (int)$this->fetchValue($pdo, 'SELECT COALESCE(MAX(id), 0) FROM saved'), 'ids without a gap');
        self::assertSame($saves, (int)$this->fetchValue($pdo, 'SELECT total FROM counter'), 'counted');
        self::assertSame('ok', $this->fetchValue($pdo, 'PRAGMA integrity_check'));
        self::assertTrue($this->isGateFree(), 'The lock is free again.');
    }

    private function isGateFree(): bool
    {
        $gate = fopen($this->path . '.writer-lock', 'c');
        self::assertNotFalse($gate);

        return flock($gate, LOCK_EX | LOCK_NB);
    }

    /**
     * @param array<string, string> $environment
     */
    private function start(
        string $script,
        string $task,
        int $number,
        int $saves,
        string $wal = SqliteSettings::WAL_ON,
        array $environment = []
    ): void {
        $output = dirname($this->path) . '/output-' . $number;
        $process = proc_open(
            [PHP_BINARY, __DIR__ . '/_scripts/' . $script . '.php', $task, $this->path, (string)$number, (string)$saves, $wal],
            [1 => ['file', $output, 'w'], 2 => ['file', $output . '.err', 'w']],
            $pipes,
            null,
            $environment + getenv()
        );
        self::assertIsResource($process);
        $this->processes[] = [$process, $output];
    }

    private function waitUntilReady(): void
    {
        $until = microtime(true) + 20;
        while (count(glob($this->path . '.ready-*') ?: []) < count($this->processes) && microtime(true) < $until) {
            usleep(1000);
        }
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function finish(): array
    {
        if (!file_exists($this->path . '.go')) {
            $until = microtime(true) + 20;
            while (count(glob($this->path . '.ready-*') ?: []) < count($this->processes) && microtime(true) < $until) {
                if (!$this->isAnyoneRunning()) {
                    break;
                }
                usleep(1000);
            }
            touch($this->path . '.go');
        }

        $reports = [];
        foreach ($this->processes as [$process, $output]) {
            while ($this->isRunning($process)) {
                usleep(5000);
            }
            proc_close($process);
            $report = json_decode((string)file_get_contents($output), true);
            self::assertIsArray($report, file_get_contents($output) . $this->errors());
            $reports[] = $report;
        }
        $this->processes = [];

        return $reports;
    }

    private function isAnyoneRunning(): bool
    {
        foreach ($this->processes as [$process]) {
            if ($this->isRunning($process)) {
                return true;
            }
        }

        return false;
    }

    /**
     * @param resource $process
     */
    private function isRunning($process): bool
    {
        return proc_get_status($process)['running'];
    }

    private function errors(): string
    {
        $errors = '';
        foreach (glob(dirname($this->path) . '/*.err') ?: [] as $file) {
            $errors .= file_get_contents($file);
        }

        return substr($errors, 0, 3000);
    }

    private function open(): PDO
    {
        return new PDO('sqlite:' . $this->path, null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    }
}
