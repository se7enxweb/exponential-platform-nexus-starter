<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Unit;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Platforms\DB2Platform;
use Doctrine\DBAL\Platforms\MariaDB1010Platform;
use Doctrine\DBAL\Platforms\MariaDBPlatform;
use Doctrine\DBAL\Platforms\MySQL84Platform;
use Doctrine\DBAL\Platforms\MySQLPlatform;
use Doctrine\DBAL\Platforms\OraclePlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Platforms\SQLServerPlatform;
use Doctrine\Migrations\Exception\AbortMigration;
use Ibexa\Contracts\DoctrineMigrations\Migrations\MigrationRunContext;
use Ibexa\Contracts\DoctrineMigrations\Migrations\SqlPlatform;
use Ibexa\Tests\DoctrineMigrations\Unit\Fixtures\ExposedMigration;
use InvalidArgumentException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Psr\Log\NullLogger;
use RuntimeException;

final class AbstractSqlMigrationTest extends TestCase
{
    private const string TABLE = 'CREATE TABLE a (b INT) ';
    private const string FILE_OPTIONS = 'DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_520_ci`';

    #[DataProvider('providePlatforms')]
    public function testAtMostOnePlatformMatches(AbstractPlatform $platform, ?SqlPlatform $expected, bool $transactional): void
    {
        $migration = $this->createMigration($platform);

        self::assertSame($expected === null ? [] : [$expected->value], array_keys(array_filter($migration->getPlatformChecks())));
        self::assertSame($transactional, $migration->isTransactional());
        foreach (SqlPlatform::all() as $case) {
            self::assertSame($case === $expected, $migration->is($case));
        }
    }

    /**
     * @return iterable<string, array{AbstractPlatform, SqlPlatform|null, bool}>
     */
    public static function providePlatforms(): iterable
    {
        yield 'MySQL' => [new MySQLPlatform(), SqlPlatform::MYSQL, false];
        yield 'MySQL 8.4' => [new MySQL84Platform(), SqlPlatform::MYSQL, false];
        yield 'MariaDB' => [new MariaDBPlatform(), SqlPlatform::MARIADB, false];
        yield 'MariaDB 10.10' => [new MariaDB1010Platform(), SqlPlatform::MARIADB, false];
        yield 'PostgreSQL' => [new PostgreSQLPlatform(), SqlPlatform::POSTGRESQL, true];
        yield 'SQLite' => [new SQLitePlatform(), SqlPlatform::SQLITE, true];
        yield 'Oracle' => [new OraclePlatform(), SqlPlatform::ORACLE, false];
        yield 'extended Oracle' => [new class () extends OraclePlatform {}, SqlPlatform::ORACLE, false];
        yield 'SQL Server' => [new SQLServerPlatform(), SqlPlatform::SQLSERVER, true];
        yield 'extended SQL Server' => [new class () extends SQLServerPlatform {}, SqlPlatform::SQLSERVER, true];
        yield 'unknown' => [new DB2Platform(), null, true];
    }

    public function testUnsupportedPlatformsAbortWithTheSupportedOnes(): void
    {
        $migration = $this->createMigration(new SQLitePlatform());
        $migration->supports(SqlPlatform::MYSQL, SqlPlatform::SQLITE);

        $this->expectException(AbortMigration::class);
        $this->expectExceptionMessage('mysql, mariadb');
        $migration->supports(SqlPlatform::MYSQL, SqlPlatform::MARIADB);
    }

    public function testAllHasSixPlatforms(): void
    {
        self::assertSame(
            ['mysql', 'mariadb', 'postgresql', 'sqlite', 'oracle', 'sqlserver'],
            array_map(static fn (SqlPlatform $platform): string => $platform->value, SqlPlatform::all()),
        );
    }

    /**
     * @param list<SqlPlatform> $supported
     */
    #[DataProvider('provideSupportedPlatforms')]
    public function testOracleAndSqlServerMustBeNamed(array $supported, bool $onOracle, bool $onSqlServer): void
    {
        $platforms = [
            [new OraclePlatform(), $onOracle],
            [new SQLServerPlatform(), $onSqlServer],
            [new DB2Platform(), false],
        ];
        foreach ($platforms as [$platform, $accepted]) {
            try {
                $this->createMigration($platform)->supports(...$supported);
                self::assertTrue($accepted, $platform::class);
            } catch (AbortMigration $e) {
                self::assertFalse($accepted, $platform::class);
                self::assertStringContainsString($supported[0]->value, $e->getMessage());
            }
        }
    }

    /**
     * @return iterable<string, array{list<SqlPlatform>, bool, bool}>
     */
    public static function provideSupportedPlatforms(): iterable
    {
        $older = [SqlPlatform::MYSQL, SqlPlatform::MARIADB, SqlPlatform::POSTGRESQL, SqlPlatform::SQLITE];

        yield 'the four older ones' => [$older, false, false];
        yield 'Oracle' => [[SqlPlatform::ORACLE], true, false];
        yield 'SQL Server' => [[SqlPlatform::SQLSERVER], false, true];
        yield 'all' => [SqlPlatform::all(), true, true];
    }

    public function testOnlyWholeLinesSeparateStatements(): void
    {
        $separator = '-- ibexa:sql-statement-separator';
        $file = $this->createFile(
            "$separator\nSELECT 1;\nSELECT 2;\r\n$separator\r\n\n  \n$separator\nSELECT '$separator';\n"
            . "  $separator\nSELECT 3;\n$separator \t\r\nSELECT 4;\n\t$separator "
        );

        self::assertSame(
            ["SELECT 1;\nSELECT 2;", "SELECT '$separator';", 'SELECT 3;', 'SELECT 4;'],
            $this->createMigration(new SQLitePlatform())->split($file),
        );
    }

    public function testOtherSeparators(): void
    {
        $file = $this->createFile("SELECT 1; SELECT 2;\n");

        self::assertSame(['SELECT 1', 'SELECT 2'], $this->createMigration(new SQLitePlatform())->split($file, ';'));

        $this->expectException(InvalidArgumentException::class);
        $this->createMigration(new SQLitePlatform())->split($file, '');
    }

    public function testAMissingFileIsNamed(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('/no/such/file.sql');
        $this->createMigration(new SQLitePlatform())->split('/no/such/file.sql');
    }

    /**
     * @param array<string, mixed> $options
     */
    #[DataProvider('provideTableOptions')]
    public function testTableOptions(array $options, string $expected): void
    {
        $file = $this->createFile(self::TABLE . self::FILE_OPTIONS . ';');
        $context = new MigrationRunContext($options);

        foreach ([new MySQLPlatform(), new MariaDBPlatform()] as $platform) {
            self::assertSame(self::TABLE . $expected . ';', $this->createMigration($platform, $context)->read($file));
        }
        foreach ([new PostgreSQLPlatform(), new SQLitePlatform(), new OraclePlatform(), new SQLServerPlatform()] as $platform) {
            self::assertSame(
                self::TABLE . self::FILE_OPTIONS . ';',
                $this->createMigration($platform, $context)->read($file),
            );
        }
    }

    /**
     * @return iterable<string, array{array<string, mixed>, string}>
     */
    public static function provideTableOptions(): iterable
    {
        $both = 'DEFAULT CHARACTER SET latin1 COLLATE `latin1_bin`';
        yield 'none' => [[], self::FILE_OPTIONS];
        yield 'empty' => [['charset' => null, 'collation' => ''], self::FILE_OPTIONS];
        yield 'not text' => [['charset' => 8, 'collation' => ['latin1_bin']], self::FILE_OPTIONS];
        yield 'collation not text' => [['charset' => 'latin1', 'collation' => false, 'collate' => 'latin1_bin'], $both];
        yield 'charset and collation' => [['charset' => 'latin1', 'collation' => 'latin1_bin'], $both];
        yield 'charset and collate' => [['charset' => 'latin1', 'collate' => 'latin1_bin'], $both];
        yield 'charset' => [['charset' => 'latin1'], 'DEFAULT CHARACTER SET latin1 COLLATE `latin1_unicode_ci`'];
        yield 'collation' => [['collation' => 'latin1_bin'], 'COLLATE `latin1_bin`'];
    }

    public function testTableOptionsMustBeNames(): void
    {
        $file = $this->createFile(self::FILE_OPTIONS);
        $context = new MigrationRunContext(['charset' => 'utf8mb4; DROP TABLE a']);

        $this->expectException(InvalidArgumentException::class);
        $this->createMigration(new MySQLPlatform(), $context)->read($file);
    }

    public function testDryRunComesFromTheContext(): void
    {
        $platform = new SQLitePlatform();

        self::assertFalse($this->createMigration($platform)->runsDry());
        self::assertTrue($this->createMigration($platform, new MigrationRunContext([], true))->runsDry());
    }

    private function createMigration(AbstractPlatform $platform, ?MigrationRunContext $context = null): ExposedMigration
    {
        $connection = $this->createStub(Connection::class);
        $connection->method('getDatabasePlatform')->willReturn($platform);

        return $context === null
            ? new ExposedMigration($connection, new NullLogger())
            : new ExposedMigration($connection, new NullLogger(), $context);
    }

    private function createFile(string $content): string
    {
        $file = (string)tempnam(sys_get_temp_dir(), 'sql');
        file_put_contents($file, $content);

        return $file;
    }

    /**
     * Service definitions of sites use the name of the argument.
     */
    public function testTheContextCanBeGivenByName(): void
    {
        $connection = $this->createStub(Connection::class);
        $connection->method('getDatabasePlatform')->willReturn(new SQLitePlatform());

        $migration = new ExposedMigration(
            connection: $connection,
            logger: new NullLogger(),
            migrationRunContext: new MigrationRunContext([], true),
        );

        self::assertTrue($migration->runsDry());
    }
}
