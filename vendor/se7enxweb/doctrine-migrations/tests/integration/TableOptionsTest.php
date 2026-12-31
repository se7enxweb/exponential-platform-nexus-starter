<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Integration;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration\CreateWithOptions;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * Tables made by a migration get the charset and collation the site has set.
 */
final class TableOptionsTest extends IntegrationTestCase
{
    /**
     * @param array<string, string>|null $options
     */
    #[DataProvider('provideOptions')]
    public function testTableOptions(?array $options, string $expectedCollation): void
    {
        $this->useSite([CreateWithOptions::class], tableOptions: $options);
        $connection = $this->getConnection();
        if (!$connection->getDatabasePlatform() instanceof AbstractMySQLPlatform) {
            self::markTestSkipped('Only MySQL and MariaDB have table options.');
        }

        [$exitCode, $output] = $this->platform('migrate');
        self::assertSame(0, $exitCode, $output);

        self::assertSame([$expectedCollation, $expectedCollation], $this->getCollations('test_options'));
    }

    /**
     * @return iterable<string, array{array<string, string>|null, string}>
     */
    public static function provideOptions(): iterable
    {
        yield 'no setting' => [null, 'utf8mb4_unicode_520_ci'];
        yield 'charset and collation' => [['charset' => 'latin1', 'collation' => 'latin1_german2_ci'], 'latin1_german2_ci'];
        yield 'charset and collate' => [['charset' => 'latin1', 'collate' => 'latin1_german2_ci'], 'latin1_german2_ci'];
        yield 'collation only' => [['collation' => 'latin1_german1_ci'], 'latin1_german1_ci'];
        // Sites that come from line 4.6 or 5.0 have this collation, because DBAL 3 adds it to a charset.
        yield 'charset only' => [['charset' => 'utf8mb4'], 'utf8mb4_unicode_ci'];
    }

    /**
     * @return array{mixed, mixed} collation of the table and of its column "name"
     */
    private function getCollations(string $table): array
    {
        $connection = $this->getConnection();

        return [
            $connection->fetchOne(
                'SELECT table_collation FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ?',
                [$table],
            ),
            $connection->fetchOne(
                'SELECT collation_name FROM information_schema.columns'
                . ' WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?',
                [$table, 'name'],
            ),
        ];
    }
}
