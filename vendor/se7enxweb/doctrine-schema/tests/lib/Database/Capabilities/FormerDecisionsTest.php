<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Capabilities;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Platforms\DB2Platform;
use Doctrine\DBAL\Platforms\MariaDB1010Platform;
use Doctrine\DBAL\Platforms\MariaDBPlatform;
use Doctrine\DBAL\Platforms\MySQL80Platform;
use Doctrine\DBAL\Platforms\MySQL84Platform;
use Doctrine\DBAL\Platforms\MySQLPlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Ibexa\Contracts\DoctrineSchema\Database\Capabilities\DatabaseCapabilitiesResolver;
use Ibexa\Contracts\DoctrineSchema\Database\DatabasePlatformResolver;
use Ibexa\Contracts\DoctrineSchema\Exception\UnsupportedDatabaseException;
use Ibexa\DoctrineSchema\Database\DbPlatform\PostgreSqlDbPlatform;
use Ibexa\DoctrineSchema\Database\DbPlatform\SqliteDbPlatform;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/**
 * The capabilities replaced "SQLite, PostgreSQL, otherwise MySQL" decisions in ibexa/core. The expected
 * values here are those decisions, copied from core as it was before, so a database that worked then
 * gets the same answers now.
 */
final class FormerDecisionsTest extends TestCase
{
    /**
     * @return iterable<string, array{AbstractPlatform}>
     */
    public static function providePlatforms(): iterable
    {
        yield 'MySQL' => [new MySQLPlatform()];
        yield 'MySQL 8.0' => [new MySQL80Platform()];
        yield 'MySQL 8.4' => [new MySQL84Platform()];
        yield 'MariaDB' => [new MariaDBPlatform()];
        yield 'MariaDB 10.10' => [new MariaDB1010Platform()];
        yield 'PostgreSQL' => [new PostgreSQLPlatform()];
        yield 'PostgreSQL of this package' => [new PostgreSqlDbPlatform()];
        yield 'SQLite' => [new SQLitePlatform()];
        yield 'SQLite of this package' => [new SqliteDbPlatform()];
    }

    #[DataProvider('providePlatforms')]
    public function testSameAnswersAsBefore(AbstractPlatform $platform): void
    {
        $capabilities = DatabaseCapabilitiesResolver::resolve($platform);

        self::assertSame(DatabasePlatformResolver::resolveName($platform), $capabilities->getName());

        // Content\Gateway\DoctrineDatabase::getLastVersionNumberForUpdate()
        self::assertSame(!$platform instanceof SQLitePlatform, $capabilities->supportsRowLock());

        // ReindexCommand::getAutoProcessCount()
        self::assertSame(!$platform instanceof SQLitePlatform, $capabilities->supportsParallelWriters());

        // InstallPlatformCommand::checkCreateDatabase()
        self::assertSame(!$platform instanceof SQLitePlatform, $capabilities->supportsCreateDatabase());

        // UrlAlias\Gateway\DoctrineDatabase::getNextId()
        self::assertSame(
            $platform->supportsSequences() ? "NEXTVAL('ibexa_url_alias_ml_incr_id_seq')" : null,
            $capabilities->getSequenceNextValueExpression('ibexa_url_alias_ml_incr_id_seq')
        );

        // UrlAlias\Gateway\DoctrineDatabase::getIntegerType()
        self::assertSame(
            $platform instanceof AbstractMySQLPlatform ? 'signed' : 'integer',
            $capabilities->getIntegerCastType()
        );

        // SortClauseHandler\Random\*
        foreach ([null, 0, 7] as $seed) {
            self::assertSame(
                $platform instanceof AbstractMySQLPlatform ? 'RAND(' . $seed . ')' : 'random()',
                $capabilities->getRandomExpression($seed)
            );
        }

        self::assertSame($this->formerJsonText($platform, 'c.names', '?'), $capabilities->getJsonTextExpression('c.names', '?'));
        self::assertSame(
            $this->formerEmptyTables($platform, ['"a"', '"b"']),
            array_values(array_filter([
                $capabilities->getForeignKeyChecksSql(false),
                ...$capabilities->getEmptyTablesSql(['"a"', '"b"']),
                $capabilities->getForeignKeyChecksSql(true),
            ]))
        );

        self::assertFalse($capabilities->isEmptyStringNull());
        self::assertSame([], $capabilities->getExponentialColumnNames());
    }

    public function testAnUnknownDatabaseIsAnError(): void
    {
        self::assertNull(DatabaseCapabilitiesResolver::find(new DB2Platform()));

        $this->expectException(UnsupportedDatabaseException::class);
        $this->expectExceptionMessage('Unsupported database platform: ' . DB2Platform::class);

        DatabaseCapabilitiesResolver::resolve(new DB2Platform());
    }

    #[DataProvider('providePlatforms')]
    public function testTheQuotesAreThoseOfDoctrine(AbstractPlatform $platform): void
    {
        $rules = DatabaseCapabilitiesResolver::resolve($platform)->getSqlLexicalRules();
        $quoted = $platform->quoteSingleIdentifier('name');

        self::assertSame($quoted[-1], $rules->identifierQuotes[$quoted[0]] ?? null);
        self::assertContains($platform->quoteStringLiteral('text')[0], $rules->stringQuotes);
        self::assertArrayNotHasKey("'", $rules->identifierQuotes);
    }

    /**
     * JsonTextFunction::getSql().
     */
    private function formerJsonText(
        AbstractPlatform $platform,
        string $value,
        string $key
    ): string {
        if ($platform instanceof PostgreSQLPlatform) {
            return sprintf('%s ->> %s', $value, $key);
        }

        if ($platform instanceof AbstractMySQLPlatform) {
            return sprintf("JSON_UNQUOTE(JSON_EXTRACT(%s, CONCAT('$.\"', %s, '\"')))", $value, $key);
        }

        return sprintf("json_extract(%s, '$.\"' || %s || '\"')", $value, $key);
    }

    /**
     * ExponentialMediaInstaller::emptyTables().
     *
     * @param list<string> $tables
     *
     * @return list<string>
     */
    private function formerEmptyTables(
        AbstractPlatform $platform,
        array $tables
    ): array {
        if ($platform instanceof PostgreSQLPlatform) {
            return ['TRUNCATE TABLE ' . implode(', ', $tables) . ' CASCADE'];
        }

        $statements = [];
        if ($platform instanceof AbstractMySQLPlatform) {
            $statements[] = 'SET FOREIGN_KEY_CHECKS = 0';
        } elseif ($platform instanceof SQLitePlatform) {
            $statements[] = 'PRAGMA foreign_keys = OFF';
        }

        foreach ($tables as $table) {
            $statements[] = 'DELETE FROM ' . $table;
        }

        if ($platform instanceof AbstractMySQLPlatform) {
            $statements[] = 'SET FOREIGN_KEY_CHECKS = 1';
        }

        return $statements;
    }
}
