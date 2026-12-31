<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\SqlServer;

use Ibexa\DoctrineSchema\Database\SqlServer\SqlServerParameter;
use Ibexa\DoctrineSchema\Database\SqlServer\SqlServerSqlTranslator;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

#[CoversClass(SqlServerSqlTranslator::class)]
final class SqlServerSqlTranslatorTest extends TestCase
{
    /**
     * @return iterable<string, array{string, string, list<int|string>}>
     */
    public static function provideStatements(): iterable
    {
        yield 'named parameters' => [
            'SELECT id FROM t WHERE a = :a AND b = :b AND c = :a',
            'SELECT id FROM t WHERE a = ? AND b = ? AND c = ?',
            ['a', 'b', 'a'],
        ];
        yield 'Unicode text' => ["SELECT id FROM t WHERE a = 'ä' AND b = 'b'", "SELECT id FROM t WHERE a = N'ä' AND b = 'b'", []];
        yield 'backslash at the end of a line' => [
            "SELECT id FROM t WHERE a = 'b\\\nc' AND d = 'e\\f'",
            "SELECT id FROM t WHERE a = (CAST(N'' AS NVARCHAR(MAX)) + N'b\\' + N'\nc') AND d = 'e\\f'",
            [],
        ];
        yield 'reserved column name' => ['SELECT t.key FROM t', 'SELECT t.[key] FROM t', []];
        yield 'reserved column in an INSERT' => [
            'INSERT INTO t (id, group) VALUES (?, ?)',
            'INSERT INTO t (id, [group]) VALUES (?, ?)',
            [1, 2],
        ];
        yield 'truth values' => ['SELECT id FROM t WHERE a = true', 'SELECT id FROM t WHERE a = 1', []];
        yield 'column names of Exponential' => [
            'UPDATE ezdfsfile SET size = :size WHERE name_hash = :hash',
            'UPDATE ezdfsfile SET filesize = ? WHERE name_hash = ?',
            ['size', 'hash'],
        ];
        yield 'column names of Exponential in an INSERT' => [
            'INSERT INTO ezdfsfile (name, "size") VALUES (?, ?)',
            'INSERT INTO ezdfsfile (name, filesize) VALUES (?, ?)',
            [1, 2],
        ];
        yield 'the same column elsewhere' => ['SELECT size FROM t', 'SELECT size FROM t', []];
        yield 'a column sorted twice' => [
            'SELECT a FROM t ORDER BY t.a DESC, b, "t"."a" ASC, c OFFSET 1 ROWS',
            'SELECT a FROM t ORDER BY t.a DESC, b, c OFFSET 1 ROWS',
            [],
        ];
        yield 'a column sorted twice at the end' => [
            'SELECT a FROM (SELECT TOP 1 a FROM t ORDER BY a, a) s ORDER BY a ASC, a DESC OFFSET ? ROWS',
            'SELECT a FROM (SELECT TOP 1 a FROM t ORDER BY a) s ORDER BY a ASC OFFSET ? ROWS',
            [1],
        ];
        yield 'the first direction of a column stays' => [
            'SELECT a FROM t ORDER BY a ASC, a DESC',
            'SELECT a FROM t ORDER BY a ASC',
            [],
        ];
        yield 'the order of a window' => [
            'SELECT SUM(a) OVER (PARTITION BY c ORDER BY b, b ROWS UNBOUNDED PRECEDING) FROM t ORDER BY a, a',
            'SELECT SUM(a) OVER (PARTITION BY c ORDER BY b, b ROWS UNBOUNDED PRECEDING) FROM t ORDER BY a',
            [],
        ];
        yield 'the order within a group' => [
            "SELECT STRING_AGG(a, ',') WITHIN GROUP (ORDER BY b, b) FROM t",
            "SELECT STRING_AGG(a, ',') WITHIN GROUP (ORDER BY b, b) FROM t",
            [],
        ];
        yield 'different sorting' => [
            'SELECT a FROM t ORDER BY COALESCE(a, ?), COALESCE(a, ?), t.a, u.a',
            'SELECT a FROM t ORDER BY COALESCE(a, ?), COALESCE(a, ?), t.a, u.a',
            [1, 2],
        ];
        yield 'a MERGE' => [
            'MERGE t USING s ON t.id = s.id WHEN MATCHED THEN UPDATE SET a = ?;',
            "MERGE t USING s ON t.id = s.id WHEN MATCHED THEN UPDATE SET a = ?\n;",
            [1],
        ];
        yield 'a MERGE behind WITH and before a comment' => [
            'WITH s AS (SELECT 1 AS id) MERGE t USING s ON t.id = s.id WHEN MATCHED THEN DELETE; -- done',
            "WITH s AS (SELECT 1 AS id) MERGE t USING s ON t.id = s.id WHEN MATCHED THEN DELETE; -- done\n;",
            [],
        ];
        yield 'names in brackets' => ['SELECT [a?b] FROM [t]', 'SELECT [a?b] FROM [t]', []];
    }

    /**
     * @param list<int|string> $keys
     */
    #[DataProvider('provideStatements')]
    public function testTranslate(
        string $sql,
        string $expected,
        array $keys
    ): void {
        $translated = (new SqlServerSqlTranslator())->translate($sql);

        self::assertSame($expected, $this->render($translated->parts));
        self::assertSame($keys, $translated->getParameterKeys());
    }

    /**
     * @param array<string, string> $expected
     */
    #[DataProvider('provideRenamedColumns')]
    public function testRenamedColumnKeepsItsNameInTheResult(
        string $sql,
        array $expected
    ): void {
        self::assertSame($expected, (new SqlServerSqlTranslator())->translate($sql)->columnNames);
    }

    /**
     * @return iterable<string, array{string, array<string, string>}>
     */
    public static function provideRenamedColumns(): iterable
    {
        yield 'column' => ['SELECT e.size, e.mtime FROM ezdfsfile e', ['filesize' => 'size']];
        yield 'every column' => ['SELECT * FROM ezdfsfile', ['filesize' => 'size']];
        yield 'name in the database' => ['SELECT filesize FROM ezdfsfile', ['filesize' => 'filesize']];
        yield 'alias' => ['SELECT e.size AS total FROM ezdfsfile e', ['filesize' => 'size']];
        yield 'alias with the name in the database' => [
            'SELECT e.size AS filesize FROM ezdfsfile e WHERE e.size > 1',
            ['filesize' => 'filesize'],
        ];
        yield 'another table' => ['SELECT size FROM t', []];
    }

    public function testInsertWithoutTheIdentityColumn(): void
    {
        $translator = new SqlServerSqlTranslator();

        $insert = $translator->translate('INSERT INTO "t" (id, name) VALUES (:id, UPPER(:name))')->insert;
        self::assertNotNull($insert);
        self::assertSame('"t"', $insert->table);
        self::assertSame(['id', 'name'], $insert->columns);
        self::assertSame('INSERT INTO "t" (name) VALUES (UPPER(?))', $this->render($insert->getPartsWithout(0)));

        $insert = $translator->translate('INSERT INTO t (id) VALUES (NULL)')->insert;
        self::assertNotNull($insert);
        self::assertSame('INSERT INTO t DEFAULT VALUES', $this->render($insert->getPartsWithout(0)));
    }

    public function testInsertOfManyRowsHasNoSingleValues(): void
    {
        $translator = new SqlServerSqlTranslator();

        self::assertNull($translator->translate('INSERT INTO t (a) VALUES (1), (2)')->insert?->values);
        self::assertNull($translator->translate('INSERT INTO t (a) SELECT b FROM u')->insert?->values);
    }

    /**
     * @param list<string|SqlServerParameter> $parts
     */
    private function render(array $parts): string
    {
        return implode('', array_map(static fn ($part): string => is_string($part) ? $part : '?', $parts));
    }
}
