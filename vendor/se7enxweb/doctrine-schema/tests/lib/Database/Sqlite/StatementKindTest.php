<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Sqlite;

use Ibexa\DoctrineSchema\Database\Sqlite\StatementKind;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class StatementKindTest extends TestCase
{
    #[DataProvider('provideStatements')]
    public function testKind(
        string $sql,
        string $expected
    ): void {
        self::assertSame($expected, StatementKind::of($sql));
    }

    /**
     * @return iterable<array{string, string}>
     */
    public static function provideStatements(): iterable
    {
        $statements = [
            StatementKind::READ => [
                'SELECT 1',
                " \n select * from a",
                "/* a */ -- b\n SELECT 'INSERT'",
                'EXPLAIN QUERY PLAN SELECT 1',
                'WITH x AS (SELECT 1) SELECT * FROM x',
                'PRAGMA table_info(a)',
                'PRAGMA journal_mode',
                'PRAGMA foreign_keys = ON',
                '-- ',
            ],
            StatementKind::WRITE => [
                'INSERT INTO a VALUES (1)',
                'insert or replace into a values (1)',
                'REPLACE INTO a VALUES (1)',
                'UPDATE a SET b = 1',
                'DELETE FROM a',
                'CREATE TABLE a (b INT)',
                'DROP TABLE a',
                'ALTER TABLE a ADD c INT',
                'VACUUM',
                'PRAGMA journal_mode = WAL',
                'PRAGMA wal_checkpoint(TRUNCATE)',
                'WITH x AS (SELECT 1) INSERT INTO a SELECT * FROM x',
                "-- note\nUPDATE a SET b = 2",
            ],
            StatementKind::BEGIN => ['BEGIN', 'BEGIN IMMEDIATE', 'begin transaction'],
            StatementKind::END => ['COMMIT', 'END TRANSACTION', 'ROLLBACK', 'rollback;'],
            StatementKind::SAVEPOINT => ['SAVEPOINT DOCTRINE2_SAVEPOINT_2'],
            StatementKind::RELEASE => ['RELEASE SAVEPOINT DOCTRINE2_SAVEPOINT_2'],
            StatementKind::ROLLBACK_TO => ['ROLLBACK TO SAVEPOINT x', 'ROLLBACK TRANSACTION TO x'],
        ];

        foreach ($statements as $kind => $list) {
            foreach ($list as $sql) {
                yield $sql => [$sql, $kind];
            }
        }
    }
}
