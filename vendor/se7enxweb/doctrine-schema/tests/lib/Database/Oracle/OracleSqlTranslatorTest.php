<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Oracle;

use Ibexa\DoctrineSchema\Database\Oracle\OracleSqlTranslator;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

#[CoversClass(OracleSqlTranslator::class)]
final class OracleSqlTranslatorTest extends TestCase
{
    /**
     * @return iterable<string, array{string, string}>
     */
    public static function provideStatements(): iterable
    {
        yield 'quoted names are stored in capitals' => [
            'SELECT "id" FROM "ibexa_content"',
            'SELECT "ID" FROM "IBEXA_CONTENT"',
        ];
        yield 'reserved column names are quoted' => [
            'SELECT f.size, mode FROM t f WHERE level = 1',
            'SELECT f."SIZE", "MODE" FROM t f WHERE "LEVEL" = 1',
        ];
        yield 'columns of an INSERT' => [
            'INSERT INTO t (id, group, size) VALUES (?, ?, ?)',
            'INSERT INTO t (id, "GROUP", "SIZE") VALUES (:p1, :p2, :p3)',
        ];
        yield 'a type is no name' => [
            'SELECT CAST(x AS NUMBER) AS number FROM t',
            'SELECT CAST(x AS NUMBER) AS "NUMBER" FROM t',
        ];
        yield 'reserved parameter names' => [
            'SELECT id FROM t WHERE a = :user AND b > :group',
            'SELECT id FROM t WHERE a = :b_user AND b > :b_group',
        ];
        yield 'a text is left alone' => [
            "SELECT id FROM t WHERE a = 'size ? :x \"y\" it''s'",
            "SELECT id FROM t WHERE a = 'size ? :x \"y\" it''s'",
        ];
        yield 'comparison with an empty text' => [
            "SELECT id FROM t WHERE a = '' AND b <> ''",
            'SELECT id FROM t WHERE a IS NULL AND b IS NOT NULL',
        ];
        yield 'an empty text as a value' => [
            "UPDATE t SET a = '' WHERE b = ''",
            "UPDATE t SET a = '' WHERE b IS NULL",
        ];
        yield 'another text than this one' => [
            "SELECT id FROM t WHERE t.a <> 'x' AND b < 'x' AND c >= 'x'",
            "SELECT id FROM t WHERE (t.a <> 'x' OR t.a IS NULL) AND (b < 'x' OR b IS NULL) AND c >= 'x'",
        ];
        yield 'another number than this one' => [
            'SELECT id FROM t WHERE a != 5 AND b NOT IN (1, 2)',
            'SELECT id FROM t WHERE a <> 5 AND b NOT IN (1, 2)',
        ];
        yield 'a calculated text' => [
            "SELECT id FROM t WHERE LOWER(a) || b <> 'x'",
            "SELECT id FROM t WHERE (LOWER(a) || b <> 'x' OR LOWER(a) || b IS NULL)",
        ];
        yield 'the text of a CASE' => [
            "SELECT id FROM t WHERE CASE WHEN a = '' THEN b ELSE c END <> 'x'",
            "SELECT id FROM t WHERE (CASE WHEN a IS NULL THEN b ELSE c END <> 'x'"
            . ' OR CASE WHEN a IS NULL THEN b ELSE c END IS NULL)',
        ];
        yield 'the text stands first' => [
            "SELECT id FROM t WHERE '' = a AND 'x' <> b AND 'x' < c",
            "SELECT id FROM t WHERE a IS NULL AND (b <> 'x' OR b IS NULL) AND c > 'x'",
        ];
        yield 'texts in a list' => [
            "SELECT id FROM t WHERE a IN ('x', '') AND b NOT IN ('x', 'y') AND c NOT IN ('x', '') AND d IN ('')",
            "SELECT id FROM t WHERE (a IN ('x') OR a IS NULL) AND (b NOT IN ('x', 'y') OR b IS NULL)"
            . " AND (c NOT IN ('x') AND c IS NOT NULL) AND d IS NULL",
        ];
        yield 'patterns' => [
            "SELECT id FROM t WHERE a LIKE 'x%' ESCAPE '\\' AND b NOT LIKE 'x%' AND c LIKE '%'",
            "SELECT id FROM t WHERE a LIKE 'x%' ESCAPE '\\' AND (b NOT LIKE 'x%' OR b IS NULL)"
            . " AND (c LIKE '%' OR c IS NULL)",
        ];
        yield 'patterns in a function or a column' => [
            "SELECT id FROM t WHERE LOWER(a) LIKE LOWER('x%') AND b LIKE CONCAT(c, '%') AND LOWER(d) LIKE UPPER( '%' ) AND e LIKE f.g",
            "SELECT id FROM t WHERE LOWER(a) LIKE LOWER('x%') AND b LIKE CONCAT(c, '%')"
            . " AND (LOWER(d) LIKE UPPER( '%' ) OR LOWER(d) IS NULL) AND e LIKE f.g",
        ];
        yield 'the opposite of a comparison' => [
            "SELECT id FROM t WHERE NOT (a = 'x' OR b = 1)",
            "SELECT id FROM t WHERE NOT ((a = 'x' AND a IS NOT NULL) OR b = 1)",
        ];
        yield 'two columns' => [
            'SELECT id FROM t WHERE a <> b AND c IN (SELECT d FROM u)',
            'SELECT id FROM t WHERE a <> b AND c IN (SELECT d FROM u)',
        ];
        yield 'alias of a table' => [
            'SELECT 1 FROM (SELECT x.id AS y FROM t AS x INNER JOIN u AS z ON z.id = x.id) as V',
            'SELECT 1 FROM (SELECT x.id AS y FROM t  x INNER JOIN u  z ON z.id = x.id)  V',
        ];
        yield 'and of bits' => [
            'SELECT id FROM t v WHERE v.language_mask & n.language_id > 0 AND (a & :id) <> 0',
            'SELECT id FROM t v WHERE BITAND(v.language_mask, n.language_id) > 0 AND (BITAND(a, :b_id)) <> 0',
        ];
        yield 'bits taken away' => [
            'UPDATE t SET lang_mask = lang_mask & ~ 4 WHERE lang_mask & ~ 4 <> 0',
            'UPDATE t SET lang_mask = BITAND(lang_mask, (-1 - 4)) WHERE BITAND(lang_mask, (-1 - 4)) <> 0',
        ];
        yield 'or of bits' => [
            'SELECT CASE WHEN a = 1 THEN (CAST(:id AS NUMBER) | 1) ELSE b | c & 2 END FROM t',
            'SELECT CASE WHEN a = 1 THEN ((CAST(:b_id AS NUMBER) + 1 - BITAND(CAST(:b_id AS NUMBER), 1)))'
            . ' ELSE (b + BITAND(c, 2) - BITAND(b, BITAND(c, 2))) END FROM t',
        ];
        yield 'bits of a calculation' => [
            'SELECT id FROM t WHERE a + b & c = 0 AND a & b - 1 = 0 AND a + (b & c) = 0',
            'SELECT id FROM t WHERE BITAND(a + b, c) = 0 AND BITAND(a, b - 1) = 0 AND a + (BITAND(b, c)) = 0',
        ];
        yield 'joined texts are no bits' => ['SELECT a || b FROM t', 'SELECT a || b FROM t'];
        yield 'SELECT without a table' => ['SELECT 1', 'SELECT 1 FROM DUAL'];
        yield 'truth values' => ['SELECT id FROM t WHERE a = true', 'SELECT id FROM t WHERE a = 1'];
        yield 'semicolon at the end' => ['DELETE FROM t;', 'DELETE FROM t'];
        yield 'column names of Exponential' => [
            'SELECT size FROM ezdbfile',
            'SELECT FILESIZE FROM ezdbfile',
        ];
        yield 'column names of the file cluster of Exponential' => [
            'UPDATE ezdfsfile SET size = :size WHERE name_hash = :hash',
            'UPDATE ezdfsfile SET FILESIZE = :b_size WHERE name_hash = :b_hash',
        ];
        yield 'the same column elsewhere' => [
            'SELECT contentobject_attribute_version FROM ibexa_url_content_link',
            'SELECT contentobject_attribute_version FROM ibexa_url_content_link',
        ];
        yield 'definition of a table' => [
            'CREATE TABLE t (id NUMBER(10) NOT NULL, "size" NUMBER(20) DEFAULT 0)',
            'CREATE TABLE t (id NUMBER(10) NOT NULL, "SIZE" NUMBER(20) DEFAULT 0)',
        ];
        yield 'PL/SQL' => [
            'BEGIN size := 1; END;',
            'BEGIN size := 1; END;',
        ];
    }

    #[DataProvider('provideStatements')]
    public function testTranslate(
        string $sql,
        string $expected
    ): void {
        self::assertSame($expected, (new OracleSqlTranslator())->translate($sql)->toSql());
    }

    public function testParameterWithAnEmptyText(): void
    {
        $sql = (new OracleSqlTranslator())->translate('UPDATE t SET a = :x WHERE b = :x AND c <> ? AND d = ?');

        self::assertSame(['x' => 'b_x', 1 => 'p1', 2 => 'p2'], $sql->getBindNames());
        self::assertSame(
            'UPDATE t SET a = :b_x WHERE b IS NULL AND c IS NOT NULL AND d = :p2',
            $sql->toSql(['x' => '', 1 => ''])
        );
        self::assertSame(['x' => 'b_x', 2 => 'p2'], $sql->getBindNames(['x' => '', 1 => '']));
    }

    public function testParameterWithAText(): void
    {
        $sql = (new OracleSqlTranslator())->translate('SELECT id FROM t WHERE a <> :x AND b | ? <> ?');

        self::assertSame(
            'SELECT id FROM t WHERE a <> :b_x AND (b + :p1 - BITAND(b, :p1)) <> :p2',
            $sql->toSql()
        );
        self::assertSame(
            'SELECT id FROM t WHERE (a <> :b_x OR a IS NULL) AND (b + :p1 - BITAND(b, :p1)) <> :p2',
            $sql->toSql(['x' => 'y'])
        );
        self::assertSame(
            'SELECT id FROM t WHERE (DBMS_LOB.COMPARE(TO_CLOB(a), TO_CLOB(:b_x)) <> 0 OR a IS NULL)'
            . ' AND (b + :p1 - BITAND(b, :p1)) <> :p2',
            $sql->toSql(['x' => str_repeat('y', 4001)])
        );
    }

    /**
     * An id bound without a type is a text. A row without a number must not be found by "smaller than".
     */
    public function testParameterWithANumberAsAText(): void
    {
        $sql = (new OracleSqlTranslator())->translate(
            'SELECT id FROM t WHERE a < ? AND b <> ? AND c NOT IN (?, ?) AND NOT (d = ?) AND e NOT LIKE ?'
        );

        self::assertSame(
            'SELECT id FROM t WHERE a < :p1 AND b <> :p2 AND c NOT IN (:p3, :p4) AND NOT (d = :p5)'
            . ' AND (e NOT LIKE :p6 OR e IS NULL)',
            $sql->toSql([1 => '3', 2 => '-3.5', 3 => '4', 4 => '5', 5 => '6', 6 => '7'])
        );
        self::assertSame(
            'SELECT id FROM t WHERE (a < :p1 OR a IS NULL) AND b <> :p2 AND (c NOT IN (:p3, :p4) OR c IS NULL)'
            . ' AND NOT ((d = :p5 AND d IS NOT NULL)) AND e NOT LIKE :p6',
            $sql->toSql([1 => 'x', 3 => '4', 4 => 'x', 5 => 'x'])
        );
    }

    public function testParameterInAFunctionBehindLike(): void
    {
        $sql = (new OracleSqlTranslator())->translate('SELECT id FROM t WHERE LOWER(a) LIKE LOWER(:x)');

        self::assertSame('SELECT id FROM t WHERE LOWER(a) LIKE LOWER(:b_x)', $sql->toSql(['x' => 'y%']));
        self::assertSame(['x' => 'b_x'], $sql->getBindNames(['x' => 'y%']));
        self::assertSame('SELECT id FROM t WHERE LOWER(a) IS NULL', $sql->toSql(['x' => '']));
        self::assertSame([], $sql->getBindNames(['x' => '']));
    }

    public function testEachRowOfAnInsertIsAStatement(): void
    {
        $sql = (new OracleSqlTranslator())->translate("INSERT INTO t (a, size) VALUES (?, '),('), (?, ?)");

        self::assertSame("INSERT INTO t (a, \"SIZE\") VALUES (:p1, '),(')", $sql->toSql());
        self::assertCount(1, $sql->furtherRows);
        self::assertSame('INSERT INTO t (a, "SIZE") VALUES (:p2, :p3)', $sql->furtherRows[0]->toSql());
        self::assertSame([2 => 'p2', 3 => 'p3'], $sql->furtherRows[0]->getBindNames());
        self::assertSame('T', $sql->furtherRows[0]->insertTable);
    }

    #[DataProvider('provideStatementsWithLongTexts')]
    public function testLongTexts(
        string $sql,
        string $expected
    ): void {
        $translator = new OracleSqlTranslator();

        self::assertSame(
            $expected,
            $translator->translate($sql, ['T' => ['BODY' => true], 'OTHER' => ['A' => true]])->toSql()
        );
        // kept for the next time
        self::assertSame($expected, $translator->translate($sql)->toSql());
    }

    /**
     * @return iterable<string, array{string, string}>
     */
    public static function provideStatementsWithLongTexts(): iterable
    {
        yield 'comparison' => [
            "SELECT a FROM t WHERE t.body = 'x' AND a = 'x' AND body <> ''",
            "SELECT a FROM t WHERE DBMS_LOB.COMPARE(TO_CLOB(t.body), TO_CLOB('x')) = 0 AND a = 'x'"
            . ' AND body IS NOT NULL',
        ];
        yield 'list' => [
            "SELECT a FROM t WHERE body IN ('x', 'y')",
            "SELECT a FROM t WHERE (DBMS_LOB.COMPARE(TO_CLOB(body), TO_CLOB('x')) = 0"
            . " OR DBMS_LOB.COMPARE(TO_CLOB(body), TO_CLOB('y')) = 0)",
        ];
        yield 'two columns' => [
            'SELECT a FROM t INNER JOIN u ON u.a = t.body',
            'SELECT a FROM t INNER JOIN u ON DBMS_LOB.COMPARE(TO_CLOB(u.a), TO_CLOB(t.body)) = 0',
        ];
        yield 'pattern' => [
            "SELECT a FROM t WHERE body LIKE 'x%'",
            "SELECT a FROM t WHERE body LIKE 'x%'",
        ];
        yield 'order' => [
            'SELECT body AS long_text FROM t ORDER BY t.body DESC, long_text, a',
            'SELECT body AS long_text FROM t'
            . ' ORDER BY DBMS_LOB.SUBSTR(t.body, 1000, 1) DESC, DBMS_LOB.SUBSTR(long_text, 1000, 1), a',
        ];
        yield 'different rows' => [
            'SELECT DISTINCT a, t.body FROM t ORDER BY t.body',
            'SELECT DISTINCT a, TO_CHAR(t.body) AS body FROM t ORDER BY TO_CHAR(t.body)',
        ];
        yield 'number of different texts' => [
            'SELECT COUNT(DISTINCT t.body) FROM t',
            'SELECT COUNT(DISTINCT TO_CHAR(t.body)) FROM t',
        ];
        yield 'groups' => [
            'SELECT COUNT(*), body AS x FROM t GROUP BY body',
            'SELECT COUNT(*), TO_CHAR(body) AS x FROM t GROUP BY TO_CHAR(body)',
        ];
    }

    public function testColumnNamesKeepTheCaseOfTheStatement(): void
    {
        $sql = (new OracleSqlTranslator())->translate('SELECT t.id AS ID_0, t.name, t.size AS fileSize FROM t');

        self::assertSame('ID_0', $sql->columnNames['ID_0']);
        self::assertSame('name', $sql->columnNames['NAME']);
        self::assertSame('fileSize', $sql->columnNames['FILESIZE']);
    }

    public function testRenamedColumnKeepsItsNameInTheResult(): void
    {
        $sql = (new OracleSqlTranslator())->translate('SELECT size FROM ezdbfile');

        self::assertSame('size', $sql->columnNames['FILESIZE']);

        $sql = (new OracleSqlTranslator())->translate('SELECT * FROM ezdfsfile');

        self::assertSame('size', $sql->columnNames['FILESIZE']);
    }

    public function testInsertTable(): void
    {
        $translator = new OracleSqlTranslator();

        self::assertSame('IBEXA_URL', $translator->translate('INSERT INTO "ibexa_url" (id) VALUES (1)')->insertTable);
        self::assertSame('IBEXA_URL', $translator->translate('INSERT INTO ibexa_url (id) VALUES (1)')->insertTable);
        self::assertNull($translator->translate('SELECT id FROM ibexa_url')->insertTable);
    }

    /**
     * Values of such a statement are names, and go to Oracle in capitals.
     */
    #[DataProvider('provideDictionaryStatements')]
    public function testDictionaryViews(
        bool $readsDictionary,
        string $sql
    ): void {
        self::assertSame($readsDictionary, (new OracleSqlTranslator())->translate($sql)->readsDictionary);
    }

    /**
     * @return iterable<string, array{bool, string}>
     */
    public static function provideDictionaryStatements(): iterable
    {
        yield 'a view' => [true, 'SELECT TABLE_NAME FROM USER_TABLES WHERE TABLE_NAME = ?'];
        yield 'a view with its owner' => [true, 'SELECT SEQUENCE_NAME FROM SYS.ALL_SEQUENCES WHERE SEQUENCE_OWNER = ?'];
        yield 'a view of the columns' => [true, 'SELECT COLUMN_NAME FROM USER_TAB_COLS WHERE TABLE_NAME = ?'];
        yield 'a view of all objects' => [true, 'SELECT OBJECT_NAME FROM ALL_OBJECTS WHERE OBJECT_NAME = ?'];
        yield 'joined views' => [
            true,
            'SELECT C.COLUMN_NAME FROM USER_TAB_COLUMNS C INNER JOIN USER_TABLES T ON T.TABLE_NAME = C.TABLE_NAME',
        ];
        yield 'a view in a subquery' => [true, 'SELECT * FROM (SELECT TABLE_NAME FROM ALL_TABLES) t'];
        yield 'a table in small letters' => [false, 'SELECT id FROM ibexa_user_setting'];
        yield 'a table of a project' => [false, 'SELECT name FROM USER_PROFILE WHERE name = ?'];
        yield 'a view beside a table' => [
            false,
            'SELECT p.id FROM USER_TABLES t JOIN project p ON p.name = t.TABLE_NAME WHERE p.code = ?',
        ];
        yield 'a table behind a comma' => [false, 'SELECT p.id FROM USER_TABLES t, project p WHERE p.code = ?'];
        yield 'a word in a text' => [false, "SELECT id FROM message WHERE code = 'FROM USER_TABLES' AND name = ?"];
        yield 'a word in a comment' => [false, 'SELECT id FROM message /* FROM USER_TABLES */ WHERE name = ?'];
        yield 'a column' => [false, 'SELECT USER_NAME FROM message WHERE ALL_DAY = ?'];
        yield 'a table behind a subquery' => [
            false,
            'SELECT p.id FROM (SELECT TABLE_NAME FROM USER_TABLES WHERE STATUS = ?) t, project p WHERE p.code = ?',
        ];
        yield 'a table behind a condition' => [
            false,
            'SELECT p.id FROM USER_TABLES t JOIN USER_INDEXES i ON i.TABLE_NAME = t.TABLE_NAME, project p WHERE p.code = ?',
        ];
        yield 'a table in a subquery' => [
            false,
            'SELECT TABLE_NAME FROM USER_TABLES WHERE TABLE_NAME IN (SELECT name FROM project WHERE code = ?)',
        ];
        yield 'columns named like views' => [
            false,
            'SELECT USER_TABLES, t.USER_OBJECTS FROM t WHERE a = ? ORDER BY id, USER_TABLES',
        ];
        yield 'an INSERT' => [false, 'INSERT INTO USER_PROFILE (name) VALUES (?)'];
        yield 'an INSERT with a SELECT' => [false, 'INSERT INTO names (name) SELECT ? FROM USER_TABLES'];
        yield 'an UPDATE' => [false, "UPDATE message SET name = ? WHERE code = 'USER_LOGIN'"];
        yield 'an UPDATE with a view' => [
            false,
            'UPDATE names SET name = ? WHERE name IN (SELECT TABLE_NAME FROM USER_TABLES)',
        ];
        yield 'a DELETE' => [false, 'DELETE FROM USER_PROFILE WHERE name = ?'];
    }

    public function testLongListsAreSplit(): void
    {
        $values = implode(', ', array_fill(0, 1001, '?'));
        $translator = new OracleSqlTranslator();

        $in = $translator->translate("SELECT id FROM t c WHERE c.id IN ($values) AND x = 1")->toSql();
        self::assertStringContainsString('WHERE (c.id IN (:p1,', $in);
        self::assertStringContainsString(':p1000) OR c.id IN (:p1001)) AND x = 1', $in);

        $notIn = $translator->translate("SELECT id FROM t c WHERE c.id NOT IN ($values)")->toSql();
        self::assertStringContainsString('WHERE (c.id NOT IN (:p1,', $notIn);
        self::assertStringEndsWith(':p1000) AND c.id NOT IN (:p1001))', $notIn);
    }
}
