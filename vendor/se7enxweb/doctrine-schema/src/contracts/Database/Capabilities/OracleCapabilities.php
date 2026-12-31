<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Database\Capabilities;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Platforms\OraclePlatform;
use Ibexa\Contracts\DoctrineSchema\Database\DatabasePlatformName;
use LogicException;

final class OracleCapabilities extends AbstractDatabaseCapabilities
{
    /**
     * Exponential shortened these names when Oracle took 30 characters, and "size" is reserved.
     */
    public const array EXPONENTIAL_COLUMN_NAMES = [
        'ezenumobjectvalue' => ['contentobject_attribute_version' => 'contentobject_attr_version'],
        'ezurl_object_link' => ['contentobject_attribute_version' => 'contentobject_attr_version'],
        'ezdbfile' => ['size' => 'filesize'],
        'ezdfsfile' => ['size' => 'filesize'],
    ];

    public function getName(): DatabasePlatformName
    {
        return DatabasePlatformName::Oracle;
    }

    public function supportsPlatform(AbstractPlatform $platform): bool
    {
        return $platform instanceof OraclePlatform;
    }

    public function getSqlLexicalRules(): SqlLexicalRules
    {
        return new SqlLexicalRules(alternativeQuotes: true);
    }

    public function getExponentialColumnNames(): array
    {
        return self::EXPONENTIAL_COLUMN_NAMES;
    }

    /**
     * A database is a user with its tables here, and an administrator creates it.
     */
    public function supportsCreateDatabase(): bool
    {
        return false;
    }

    public function isEmptyStringNull(): bool
    {
        return true;
    }

    public function getRandomExpression(?int $seed): string
    {
        return 'DBMS_RANDOM.VALUE';
    }

    public function getJsonTextExpression(
        string $document,
        string $key
    ): string {
        // Oracle takes no parameter as a path
        if (preg_match("/^'([^'\"\\\\]+)'$/D", $key, $matches) !== 1) {
            throw new LogicException('Oracle needs the key of a JSON value as a text in the query, not as a parameter.');
        }

        return sprintf('JSON_VALUE(%s, \'$."%s"\')', $document, $matches[1]);
    }

    public function getForeignKeyChecksSql(bool $enabled): string
    {
        return sprintf(
            <<<'SQL'
                DECLARE
                    failures NUMBER := 0;
                    first_error VARCHAR2(1000);
                BEGIN
                    FOR fk IN (
                        SELECT TABLE_NAME, CONSTRAINT_NAME FROM USER_CONSTRAINTS
                         WHERE CONSTRAINT_TYPE = 'R' AND STATUS = '%s' AND TABLE_NAME NOT LIKE 'BIN$%%'
                    ) LOOP
                        BEGIN
                            EXECUTE IMMEDIATE 'ALTER TABLE "' || fk.TABLE_NAME || '" %s CONSTRAINT "' || fk.CONSTRAINT_NAME || '"';
                        EXCEPTION WHEN OTHERS THEN
                            -- the others are switched all the same
                            failures := failures + 1;
                            first_error := NVL(first_error, SUBSTR(SQLERRM, 1, 900));
                        END;
                    END LOOP;
                    IF failures > 0 THEN
                        RAISE_APPLICATION_ERROR(-20000, failures || ' foreign keys could not be switched, first: ' || first_error);
                    END IF;
                END;
                SQL,
            $enabled ? 'DISABLED' : 'ENABLED',
            $enabled ? 'ENABLE' : 'DISABLE'
        );
    }

    /**
     * Tables of the repository have an identity column, tables of Exponential a trigger that uses a sequence.
     *
     * A counter never goes back here: Oracle tells its next value, so the ids of deleted rows are not given out again.
     */
    public function resetIdCounters(Connection $connection): void
    {
        $connection->executeStatement(
            <<<'SQL'
                DECLARE
                    next_id NUMBER;
                    counter NUMBER;
                BEGIN
                    FOR id IN (
                        SELECT C.TABLE_NAME, C.COLUMN_NAME, C.SEQUENCE_NAME, S.LAST_NUMBER
                          FROM USER_TAB_IDENTITY_COLS C
                          JOIN USER_SEQUENCES S ON S.SEQUENCE_NAME = C.SEQUENCE_NAME
                         WHERE C.TABLE_NAME NOT LIKE 'BIN$%' -- dropped, in the recycle bin
                    ) LOOP
                        EXECUTE IMMEDIATE 'SELECT NVL(MAX("' || id.COLUMN_NAME || '"), 0) + 1 FROM "' || id.TABLE_NAME || '"'
                            INTO next_id;
                        -- LAST_NUMBER is the end of the ids kept in memory, not the next one, so only a counter that
                        -- was never used is known to be right; changing a table is slow
                        IF next_id > 1 OR id.LAST_NUMBER > 1 THEN
                            EXECUTE IMMEDIATE 'SELECT "' || id.SEQUENCE_NAME || '".NEXTVAL FROM DUAL' INTO counter;
                            EXECUTE IMMEDIATE 'ALTER TABLE "' || id.TABLE_NAME || '" MODIFY ("' || id.COLUMN_NAME
                                || '" GENERATED BY DEFAULT ON NULL AS IDENTITY (START WITH '
                                || GREATEST(next_id, counter) || '))';
                        END IF;
                    END LOOP;
                    FOR id IN (
                        SELECT T.TABLE_NAME, D.REFERENCED_NAME AS SEQUENCE_NAME, MIN(C.COLUMN_NAME) AS COLUMN_NAME
                          FROM USER_TRIGGERS T
                          JOIN USER_DEPENDENCIES D
                            ON D.NAME = T.TRIGGER_NAME AND D.TYPE = 'TRIGGER' AND D.REFERENCED_TYPE = 'SEQUENCE'
                          JOIN USER_TRIGGER_COLS C
                            ON C.TRIGGER_NAME = T.TRIGGER_NAME AND C.COLUMN_USAGE LIKE '%NEW%'
                         WHERE T.TRIGGERING_EVENT LIKE '%INSERT%' AND T.TABLE_NAME NOT LIKE 'BIN$%'
                           AND D.REFERENCED_OWNER = USER
                         GROUP BY T.TABLE_NAME, D.REFERENCED_NAME
                        HAVING COUNT(DISTINCT C.COLUMN_NAME) = 1
                    ) LOOP
                        EXECUTE IMMEDIATE 'SELECT NVL(MAX("' || id.COLUMN_NAME || '"), 0) + 1 FROM "' || id.TABLE_NAME || '"'
                            INTO next_id;
                        EXECUTE IMMEDIATE 'SELECT "' || id.SEQUENCE_NAME || '".NEXTVAL FROM DUAL' INTO counter;
                        EXECUTE IMMEDIATE 'ALTER SEQUENCE "' || id.SEQUENCE_NAME || '" RESTART START WITH '
                            || GREATEST(next_id, counter);
                    END LOOP;
                END;
                SQL
        );
    }
}
