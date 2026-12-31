<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Storage;

use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\LayoutTypeFilter;
use Netgen\Layouts\Persistence\Storage\StorageSelector;
use Netgen\Layouts\Tests\Persistence\Exponential\TestCaseTrait;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;

use function array_reverse;
use function file_get_contents;
use function preg_match_all;
use function sprintf;

#[CoversClass(Gateway::class)]
#[CoversClass(LayoutTypeFilter::class)]
#[CoversClass(StorageSelector::class)]
final class StorageSelectorTest extends TestCase
{
    use TestCaseTrait;

    protected function setUp(): void
    {
        $this->createExponentialDatabase();
        $this->dropPlatformTables();
    }

    protected function tearDown(): void
    {
        $this->dropPlatformTables();
        $this->closeExponentialDatabase();
    }

    public function testExponentialIsUsedWithoutPlatformTables(): void
    {
        self::assertTrue((new StorageSelector($this->gateway))->useExponential());
    }

    public function testExponentialIsUsedWithEmptyPlatformTables(): void
    {
        $this->createPlatformTable();

        self::assertTrue((new StorageSelector($this->gateway))->useExponential());
    }

    public function testPlatformLayoutsAlwaysWin(): void
    {
        $this->createPlatformTable();
        $this->databaseConnection->executeStatement('INSERT INTO nglayouts_layout (id) VALUES (1)');

        self::assertFalse((new StorageSelector($this->gateway))->useExponential());
    }

    public function testPlatformIsUsedWithoutExponentialTables(): void
    {
        $this->databaseConnection->executeStatement('DROP TABLE explayouts_layout');

        self::assertFalse((new StorageSelector($this->gateway))->useExponential());
    }

    public function testPlatformIsUsedWithEmptyExponentialTables(): void
    {
        $this->databaseConnection->executeStatement('DELETE FROM explayouts_layout');

        self::assertFalse((new StorageSelector($this->gateway))->useExponential());
    }

    public function testAdministrationLayoutsAreNotLayoutsOfTheSite(): void
    {
        $this->databaseConnection->executeStatement("DELETE FROM explayouts_layout WHERE layout_type <> 'admin_3col'");

        self::assertFalse((new StorageSelector($this->gateway))->useExponential());
    }

    public function testMissingTableDoesNotBreakTheTransaction(): void
    {
        $this->databaseConnection->beginTransaction();

        try {
            self::assertTrue((new StorageSelector($this->gateway))->useExponential());
            self::assertCount(6, $this->databaseConnection->fetchAllAssociative('SELECT id FROM explayouts_layout'));
        } finally {
            $this->databaseConnection->rollBack();
        }
    }

    public function testConfiguredStorageIsUsed(): void
    {
        self::assertFalse((new StorageSelector($this->gateway, StorageSelector::STORAGE_PLATFORM))->useExponential());
        self::assertTrue((new StorageSelector($this->gateway, StorageSelector::STORAGE_AUTO))->useExponential());

        $this->createPlatformTable();
        $this->databaseConnection->executeStatement('INSERT INTO nglayouts_layout (id) VALUES (1)');

        self::assertTrue((new StorageSelector($this->gateway, StorageSelector::STORAGE_EXPONENTIAL))->useExponential());
    }

    public function testAnswerIsKeptUntilReset(): void
    {
        $selector = new StorageSelector($this->gateway);
        self::assertTrue($selector->useExponential());

        $this->createPlatformTable();
        $this->databaseConnection->executeStatement('INSERT INTO nglayouts_layout (id) VALUES (1)');
        self::assertTrue($selector->useExponential());

        $selector->reset();
        self::assertFalse($selector->useExponential());
    }

    private function createPlatformTable(): void
    {
        $this->databaseConnection->executeStatement('CREATE TABLE nglayouts_layout (id INTEGER NOT NULL)');
    }

    /**
     * A database which is not in the memory can have the tables of other tests, which refer to each other.
     */
    private function dropPlatformTables(): void
    {
        $schema = (string) file_get_contents(
            sprintf('%s/../../../_fixtures/schema/schema.%s.sql', __DIR__, $this->databaseServer),
        );

        preg_match_all('/^CREATE TABLE\W+(?:IF NOT EXISTS\W+)?(nglayouts_\w+)/m', $schema, $matches);

        // The tables which refer to other tables come after them. Other tests create the tables again.
        foreach (array_reverse($matches[1]) as $tableName) {
            $this->databaseConnection->executeStatement('DROP TABLE IF EXISTS ' . $tableName);
        }
    }
}
