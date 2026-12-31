<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Unit;

use DateTimeImmutable;
use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\ParameterType;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Platforms\MariaDBPlatform;
use Doctrine\DBAL\Platforms\MySQLPlatform;
use Doctrine\DBAL\Platforms\OraclePlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Platforms\SQLServerPlatform;
use Doctrine\Migrations\Query\Query;
use Ibexa\Bundle\DoctrineMigrations\Generator\SqlFileBuilder;
use InvalidArgumentException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class SqlFileBuilderTest extends TestCase
{
    /**
     * @param list<mixed>|array<string, mixed> $values
     * @param array<int|string, mixed> $types
     */
    #[DataProvider('provideStatements')]
    public function testValuesReplacePlaceholdersOnly(AbstractPlatform $platform, string $sql, array $values, string $expected, array $types = []): void
    {
        self::assertStringEndsWith("\n" . $expected . "\n", $this->build($platform, new Query($sql, $values, $types)));
    }

    /**
     * @return iterable<string, array{0: AbstractPlatform, 1: string, 2: list<mixed>|array<string, mixed>, 3: string, 4?: array<int|string, mixed>}>
     */
    public static function provideStatements(): iterable
    {
        yield 'names, texts, casts and lists' => [
            new PostgreSQLPlatform(),
            "UPDATE a SET b = :b, c = ':b', d = 'it''s :b', e = :e::text WHERE b = :b AND f IN (:f) /* :b */",
            ['b' => 5, 'e' => 'x :b ?', 'f' => [1, 2]],
            "UPDATE a SET b = '5', c = ':b', d = 'it''s :b', e = 'x :b ?'::text WHERE b = '5' AND f IN ('1', '2') /* :b */;",
            ['f' => ArrayParameterType::INTEGER],
        ];
        yield 'an empty list' => [new SQLitePlatform(), 'DELETE FROM a WHERE b IN (?)', [[]], 'DELETE FROM a WHERE b IN (NULL);', [ArrayParameterType::INTEGER]];
        yield 'question marks in comments' => [
            new SQLitePlatform(),
            "SELECT ? -- really?\n, /* or ? */ ?",
            [1, 2],
            "SELECT 1 -- really?\n, /* or ? */ '2';",
            ['integer'],
        ];
        yield 'operators of PostgreSQL' => [
            new PostgreSQLPlatform(),
            "DELETE FROM a WHERE b ?? 'c??' AND b ??| ARRAY[?] AND d = ?",
            ['x', 2],
            "DELETE FROM a WHERE b ? 'c??' AND b ?| ARRAY['x'] AND d = '2';",
        ];
        yield 'operators with named values' => [
            new PostgreSQLPlatform(),
            'DELETE FROM a WHERE b ?? :c AND d = :d',
            ['d' => 2, 'c' => 'x'],
            "DELETE FROM a WHERE b ? 'x' AND d = '2';",
        ];
        foreach ([new MySQLPlatform(), new MariaDBPlatform()] as $platform) {
            yield 'backslashes on ' . $platform::class => [
                $platform,
                'UPDATE a SET b = "\" ? ", c = \'\\\' ? \', d = ? WHERE e = "?"',
                [7],
                'UPDATE a SET b = "\" ? ", c = \'\\\' ? \', d = 7 WHERE e = "?";',
                ['integer'],
            ];
        }
        yield 'a named value that is not used' => [new PostgreSQLPlatform(), 'SELECT :a', ['a' => 'x', 'b' => new DateTimeImmutable()], "SELECT 'x';"];
        yield 'only named values that are not used' => [new PostgreSQLPlatform(), 'SELECT 1', ['b' => 2], 'SELECT 1;'];
        yield 'backslashes elsewhere' => [new PostgreSQLPlatform(), "SELECT 'a\\', ?", [1], "SELECT 'a\\', '1';"];
    }

    public function testAStatementWithoutValuesStaysAsItIs(): void
    {
        self::assertStringEndsWith("\nSELECT b ? 'c' FROM a;\n", $this->build(new PostgreSQLPlatform(), new Query("SELECT b ? 'c' FROM a")));
    }

    /**
     * @param list<mixed>|array<string, mixed> $values
     */
    #[DataProvider('provideMismatches')]
    public function testValuesAndPlaceholdersMustMatch(string $sql, array $values): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage($sql);
        $this->build(new PostgreSQLPlatform(), new Query($sql, $values));
    }

    /**
     * @return iterable<string, array{string, list<mixed>|array<string, mixed>}>
     */
    public static function provideMismatches(): iterable
    {
        yield 'too few' => ['SELECT ?, ?', [1]];
        yield 'too many' => ['SELECT ?', [1, 2]];
        yield 'only in a comment' => ['SELECT 1 -- ?', [1]];
        yield 'a name without a value' => ['SELECT :a, :b', ['a' => 1]];
        yield 'names for positions' => ['SELECT ?', ['a' => 1]];
        yield 'a wrong operator' => ["SELECT b ? 'c' FROM a WHERE d = ?", [1]];
    }

    /**
     * Doctrine sends a value without a type as a text.
     */
    public function testValuesFollowTypeAndDatabase(): void
    {
        $platforms = [
            [new MySQLPlatform(), "1, '1', 7, '7', X'00ff'"],
            [new SQLitePlatform(), "1, '1', 7, '7', X'00ff'"],
            [new PostgreSQLPlatform(), "true, '1', '7', '7', '\\x00ff'::bytea"],
            [new OraclePlatform(), "1, '1', 7, '7', HEXTORAW('00ff')"],
            [new SQLServerPlatform(), "1, N'1', 7, N'7', 0x00ff"],
        ];
        foreach ($platforms as [$platform, $expected]) {
            $query = new Query('SELECT ?, ?, ?, ?, ?', [true, true, '7', 7, "\0\xff"], [0 => 'boolean', 2 => 'integer', 4 => ParameterType::BINARY]);

            self::assertStringContainsString('SELECT ' . $expected . ';', $this->build($platform, $query));
        }
    }

    public function testATextWithANullCharacterStaysWholeOnSQLite(): void
    {
        self::assertStringContainsString(
            "SELECT CAST(X'610062' AS TEXT);",
            $this->build(new SQLitePlatform(), new Query('SELECT ?', ["a\0b"])),
        );
    }

    public function testAValueThatDoctrineCannotSendIsRefused(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->build(new SQLitePlatform(), new Query('SELECT ?', [[1, 2]]));
    }

    public function testEveryStatementHasOneEnd(): void
    {
        $file = $this->build(new MySQLPlatform(), new Query('SELECT 1;'), new Query('SELECT 2 -- two'));
        self::assertStringContainsString("SELECT 1;\nSELECT 2 -- two\n;\n", $file);

        $file = $this->build(new OraclePlatform(), new Query('SELECT 1 FROM dual'), new Query('BEGIN NULL; END;'));
        self::assertStringContainsString("SELECT 1 FROM dual;\nBEGIN NULL; END;\n/\n", $file);
    }

    private function build(AbstractPlatform $platform, Query ...$queries): string
    {
        $connection = $this->createStub(Connection::class);
        $connection->method('getDatabasePlatform')->willReturn($platform);
        $connection->method('quote')->willReturnCallback(
            static fn (string $value): string => "'" . str_replace("'", "''", $value) . "'",
        );

        return (new SqlFileBuilder($connection))->buildMigrationFile(['Version' => array_values($queries)], 'up');
    }
}
