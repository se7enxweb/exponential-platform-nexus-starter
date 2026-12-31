<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\SqlServer;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Driver\AbstractSQLServerDriver;
use Doctrine\DBAL\Driver\API\ExceptionConverter;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Schema\AbstractSchemaManager;
use Ibexa\DoctrineSchema\Database\DbPlatform\SqlServerDbPlatform;
use SensitiveParameter;

/**
 * Connects with the PHP extension sqlsrv: sqlsrv://user:password@host:1433/database.
 *
 * Every option of the extension can be set with "driverOptions", e.g. Encrypt, TrustServerCertificate and
 * ApplicationIntent.
 *
 * @internal
 */
final class SqlServerDriver extends AbstractSQLServerDriver
{
    /** The longest name of an application SQL Server keeps. */
    private const int APPLICATION_NAME_LENGTH = 128;

    /**
     * Sets the session to what a new one of this user has. The numbers are the bits of "user options".
     *
     * All of it comes from the server and nothing from the session, as nothing tells a new session from a used one:
     * a mark in SESSION_CONTEXT is gone when Microsoft's driver has opened a lost connection again, while the
     * settings of before are back.
     */
    private const string START_SQL = <<<'SQL'
        SET IMPLICIT_TRANSACTIONS OFF;
        DECLARE @language NVARCHAR(128) = %s;
        DECLARE @options INT = CONVERT(INT, (SELECT value_in_use FROM sys.configurations WHERE configuration_id = 1534));
        -- not a login of SQL Server itself; as a text, because it costs much more than the rest and is hardly needed
        IF @language IS NULL
            EXEC sp_executesql N'
                IF CONVERT(INT, SERVERPROPERTY(''EngineEdition'')) <> 5
                    SELECT @language = default_language_name FROM sys.server_principals WHERE sid = SUSER_SID();
                IF @language IS NULL
                    SELECT @language = default_language_name FROM sys.database_principals WHERE principal_id = USER_ID();
                IF @language IS NULL
                    SELECT @language = l.name FROM sys.configurations c JOIN sys.syslanguages l
                        ON l.langid = CONVERT(INT, c.value_in_use) WHERE c.configuration_id = 124;
            ', N'@language NVARCHAR(128) OUTPUT', @language OUTPUT;
        %s
        SET LANGUAGE @language;
        SET ANSI_NULLS, ANSI_NULL_DFLT_ON, ANSI_PADDING, ANSI_WARNINGS, CONCAT_NULL_YIELDS_NULL ON;
        SET QUOTED_IDENTIFIER %s;
        SET CURSOR_CLOSE_ON_COMMIT OFF;
        SET TRANSACTION ISOLATION LEVEL %s;
        SET LOCK_TIMEOUT -1;
        SET DEADLOCK_PRIORITY NORMAL;
        SET ROWCOUNT 0;
        SET TEXTSIZE -1;
        IF @options & 64 = 64 SET ARITHABORT ON ELSE SET ARITHABORT OFF;
        IF @options & 128 = 128 SET ARITHIGNORE ON ELSE SET ARITHIGNORE OFF;
        IF @options & 512 = 512 SET NOCOUNT ON ELSE SET NOCOUNT OFF;
        IF @options & 8192 = 8192 SET NUMERIC_ROUNDABORT ON ELSE SET NUMERIC_ROUNDABORT OFF;
        IF @options & 16384 = 16384 SET XACT_ABORT ON ELSE SET XACT_ABORT OFF;
        SQL;

    public function connect(
        #[SensitiveParameter]
        array $params,
    ): SqlServerConnection {
        $server = (string)($params['host'] ?? 'localhost');
        if (isset($params['port'])) {
            $server .= ',' . $params['port'];
        }

        $options = ($params['driverOptions'] ?? []) + [
            'CharacterSet' => $this->getCharacterSet($params['charset'] ?? null),
            'ReturnDatesAsStrings' => true,
            'MultipleActiveResultSets' => false,
        ];
        foreach (['Database' => 'dbname', 'UID' => 'user', 'PWD' => 'password'] as $option => $param) {
            if (isset($params[$param])) {
                $options[$option] = $params[$param];
            }
        }

        // the extension reads the names of its options in any case
        $given = array_change_key_case($options);
        unset($options['app'], $options['App']);
        $options['APP'] = $this->getApplicationName($given);

        // messages like "changed database context" are no errors
        sqlsrv_configure('WarningsReturnAsErrors', 0);
        $connection = sqlsrv_connect($server, $options);
        if ($connection === false) {
            throw SqlServerException::fromLastError();
        }

        $this->startClean($connection, $given);

        return new SqlServerConnection($connection, new SqlServerSqlTranslator());
    }

    public function getDatabasePlatform(): SqlServerDbPlatform
    {
        return new SqlServerDbPlatform();
    }

    /**
     * @return AbstractSchemaManager<AbstractPlatform>
     */
    public function getSchemaManager(
        Connection $conn,
        AbstractPlatform $platform
    ): AbstractSchemaManager {
        return $platform->createSchemaManager($conn);
    }

    public function getExceptionConverter(): ExceptionConverter
    {
        return new SqlServerExceptionConverter(parent::getExceptionConverter());
    }

    /**
     * With connection pooling, "connect" may give back a connection someone used before, with everything they left:
     * an open transaction, in which the next change would be lost without a word, and what they had SET.
     *
     * Pooling is switched on by the server's odbcinst.ini or by the extension pdo_odbc, and nothing here can see that.
     *
     * @param resource $connection
     * @param array<string, mixed> $options with names in lower case
     */
    private function startClean(
        $connection,
        array $options
    ): void {
        // the extension has to do this: a ROLLBACK sent as SQL would not bring its own state back to autocommit
        if (!sqlsrv_begin_transaction($connection) || !sqlsrv_rollback($connection)) {
            throw SqlServerException::fromLastError();
        }

        $sql = sprintf(
            self::START_SQL,
            isset($options['language'])
                ? SqlServerLiteral::fromText((string)$options['language'])
                : "CONVERT(NVARCHAR(128), LOGINPROPERTY(ORIGINAL_LOGIN(), 'DefaultLanguage'))",
            isset($options['database']) ? 'USE [' . str_replace(']', ']]', (string)$options['database']) . '];' : '',
            filter_var($options['quotedid'] ?? true, FILTER_VALIDATE_BOOL) ? 'ON' : 'OFF',
            match ((int)($options['transactionisolation'] ?? SQLSRV_TXN_READ_COMMITTED)) {
                SQLSRV_TXN_READ_UNCOMMITTED => 'READ UNCOMMITTED',
                SQLSRV_TXN_REPEATABLE_READ => 'REPEATABLE READ',
                SQLSRV_TXN_SERIALIZABLE => 'SERIALIZABLE',
                SQLSRV_TXN_SNAPSHOT => 'SNAPSHOT',
                default => 'READ COMMITTED',
            }
        );
        $statement = sqlsrv_query($connection, $sql);
        if ($statement === false) {
            throw SqlServerException::fromLastError();
        }

        try {
            // an error in a later statement only shows when it is asked for
            do {
                $hasNext = sqlsrv_next_result($statement);
                if ($hasNext === false) {
                    throw SqlServerException::fromLastError();
                }
            } while ($hasNext === true);
        } finally {
            sqlsrv_free_stmt($statement);
        }
    }

    /**
     * unixODBC looks for a connection to use again by the text of the options, also in a process forked after it was
     * opened. So the name has everything in it that must not be shared.
     *
     * @param array<string, mixed> $options with names in lower case
     */
    private function getApplicationName(array $options): string
    {
        $suffix = ' ' . getmypid();
        if (isset($options['accesstoken'])) {
            // the token is not part of that text, and the extension only adds it to a name of its own
            $suffix .= ' ' . substr(hash('sha256', (string)$options['accesstoken']), 0, 32);
        }
        if (!isset($options['database'])) {
            // nobody knows which database the one before has left, so this one is never used again
            $suffix .= ' ' . bin2hex(random_bytes(4));
        }

        return mb_substr((string)($options['app'] ?? 'PHP'), 0, self::APPLICATION_NAME_LENGTH - strlen($suffix)) . $suffix;
    }

    /**
     * The Doctrine bundle asks for "utf8" when the configuration names no encoding. SQL Server knows that name
     * only as "UTF-8".
     */
    private function getCharacterSet(?string $charset): string
    {
        $charset ??= 'utf8';

        return match (strtolower($charset)) {
            'utf8', 'utf-8', 'utf8mb4' => 'UTF-8',
            default => $charset,
        };
    }
}
