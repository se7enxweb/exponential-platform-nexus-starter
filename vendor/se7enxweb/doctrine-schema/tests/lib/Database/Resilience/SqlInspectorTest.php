<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Resilience;

use Ibexa\DoctrineSchema\Database\Resilience\SqlInspector;
use PHPUnit\Framework\TestCase;

/**
 * @covers \Ibexa\DoctrineSchema\Database\Resilience\SqlInspector
 */
final class SqlInspectorTest extends TestCase
{
    /**
     * @return iterable<array{string, bool, bool}>
     */
    public static function provideStatements(): iterable
    {
        yield ['SELECT id FROM t', true, true];
        yield ["SELECT id FROM t WHERE a = 'update' -- delete\n;", true, true];
        yield ['(SELECT a FROM t) UNION (SELECT b FROM t)', true, true];
        yield ['SELECT id FROM t FOR UPDATE', true, false];
        yield ['SELECT id FROM t FOR NO KEY UPDATE', true, false];
        yield ["SELECT GET_LOCK('a', 1)", true, false];
        yield ['SELECT id INTO u FROM t', true, false];
        yield ['UPDATE t SET a = 1', true, false];
        yield ['INSERT INTO t (a) SELECT b FROM u', true, false];
        yield ['INSERT INTO t (a) VALUES (1) ON DUPLICATE KEY UPDATE a = 2', true, false];
        yield ['INSERT INTO t (a) VALUES (1) ON CONFLICT (a) DO UPDATE SET a = 2', true, false];
        yield ['MERGE INTO t USING u ON (t.a = u.a) WHEN MATCHED THEN UPDATE SET t.b = u.b', true, false];
        yield ['UPDATE t SET a = 1; UPDATE t SET b = 1', false, false];
        yield ['UPDATE t SET a = 1 UPDATE t SET b = 1', false, false];
        yield ['DELETE FROM t WHERE a = [for] UPDATE t SET b = 1', false, false];
        yield ['SELECT 1; UPDATE t SET a = 1', false, false];
        yield ['SELECT 1 UPDATE t SET a = 1', true, false];
        yield ["UPDATE t SET a = 'x\\'; UPDATE t SET b = 'y'", false, false];
        yield ["UPDATE t SET a = 'a;b'", false, false];
        yield ['CALL p()', false, false];
        yield ['EXEC p', false, false];
        yield ['BEGIN p; END;', false, false];
        yield ['', false, false];
    }

    /**
     * @dataProvider provideStatements
     */
    public function testWhatMayBeSentAgain(
        string $sql,
        bool $isSingleStatement,
        bool $isRead
    ): void {
        $inspector = new SqlInspector();

        self::assertSame($isSingleStatement, $inspector->isSingleStatement($sql));
        self::assertSame($isRead, $inspector->isRead($sql));
    }

    /**
     * @return iterable<array{string, int, int}>
     */
    public static function provideTransactions(): iterable
    {
        yield ['BEGIN', 0, 1];
        yield [' begin work ;', 0, 1];
        yield ['BEGIN IMMEDIATE', 0, 1];
        yield ["/* a */ -- b\nBEGIN TRAN t1", 0, 1];
        yield ['START TRANSACTION READ ONLY', 0, 1];
        yield ['SET NOCOUNT ON BEGIN TRANSACTION', 0, 1];
        yield ['BEGIN; UPDATE t SET a = 1', 0, 1];
        yield ['BEGIN p; COMMIT; END;', 1, 1];
        yield ['BEGIN p; COMMIT; END;', 0, 0];
        yield ["UPDATE t SET a = 'BEGIN'", 0, 0];
        yield ['SELECT CASE WHEN a = 1 THEN 2 END FROM t', 1, 1];
        yield ['COMMIT', 1, 0];
        yield ['COMMIT', 0, 0];
        yield ['COMMIT TRAN', 2, 1];
        yield ['END', 1, 0];
        yield ['COMMIT AND CHAIN', 1, 1];
        yield ['ROLLBACK AND NO CHAIN', 1, 0];
        yield ['/* a */ ROLLBACK WORK', 2, 0];
        yield ['ROLLBACK TO SAVEPOINT s', 1, 1];
        yield ['ROLLBACK TRANSACTION DOCTRINE_2', 1, 1];
    }

    /**
     * @dataProvider provideTransactions
     */
    public function testOpenTransactions(
        string $sql,
        int $before,
        int $after
    ): void {
        self::assertSame($after, (new SqlInspector())->getOpenTransactions($sql, $before));
    }

    /**
     * @return iterable<array{string, bool|null}>
     */
    public static function provideSettings(): iterable
    {
        yield ['SET autocommit=0', true];
        yield ['/* a */ SET @@session.autocommit = OFF', true];
        yield ['SET NAMES utf8mb4, autocommit = 0', true];
        yield ['SET autocommit = ?', true];
        yield ['SET autocommit = 1', false];
        yield ['SET GLOBAL autocommit = 1', null];
        yield ['SELECT @@autocommit', null];
        yield ['SET IMPLICIT_TRANSACTIONS ON', true];
        yield ['SET ANSI_DEFAULTS ON', true];
        yield ['SET IMPLICIT_TRANSACTIONS OFF', false];
        yield ['SET IMPLICIT_TRANSACTIONS OFF SET ANSI_DEFAULTS ON', true];
        yield ['UPDATE t SET a = 1', null];
    }

    /**
     * @dataProvider provideSettings
     */
    public function testImplicitTransactions(
        string $sql,
        ?bool $expected
    ): void {
        self::assertSame($expected, (new SqlInspector())->getImplicitTransactions($sql));
    }

    /**
     * @return iterable<array{string, string}>
     */
    public static function provideValues(): iterable
    {
        yield ["SELECT a1 FROM t2 WHERE b = 'Smith' AND c = 4711", 'SELECT a1 FROM t2 WHERE b = ? AND c = ?'];
        yield ["SELECT a FROM t WHERE b = N'it''s' AND c = :c AND d = ?", 'SELECT a FROM t WHERE b = ? AND c = :c AND d = ?'];
        yield ['SELECT `a` FROM t WHERE b = "Smith"', 'SELECT `a` FROM t WHERE b = ?'];
        yield ['SELECT a FROM t WHERE b = 0x536d697468 AND c = 1.5e3', 'SELECT a FROM t WHERE b = ? AND c = ?'];
        yield ["SELECT a FROM t -- Smith\nWHERE b = 1 /* Smith */", 'SELECT a FROM t WHERE b = ? '];
        yield ["SELECT a FROM t WHERE b = 'it\\'s Smith' AND c = 'x'", 'SELECT a FROM t WHERE b = ?...'];
        yield ["SELECT a FROM t WHERE b = 'x\\' OR c = ' Smith'", 'SELECT a FROM t WHERE b = ?...'];
        yield ['SELECT a FROM t WHERE b = $$it\'s Smith$$', 'SELECT a FROM t WHERE b = ?...'];
        yield ['SELECT a FROM t WHERE b = $x$Smith$x$', 'SELECT a FROM t WHERE b = ?...'];
        yield ['SELECT a FROM t WHERE b = $1', 'SELECT a FROM t WHERE b = $?'];
        yield ["SELECT a FROM t WHERE b = q'[it's Smith]'", 'SELECT a FROM t WHERE b = q?...'];
        yield ["SELECT a FROM t # it's Smith", 'SELECT a FROM t ?...'];
        yield ["SELECT a FROM t WHERE b = 'Smith", 'SELECT a FROM t WHERE b = ?...'];
        yield ['SELECT a /* b /* c */ Smith */ FROM t', 'SELECT a ?...'];
    }

    /**
     * @dataProvider provideValues
     */
    public function testValuesAreRemoved(
        string $sql,
        string $expected
    ): void {
        self::assertSame($expected, (new SqlInspector())->removeValues($sql));
    }
}
