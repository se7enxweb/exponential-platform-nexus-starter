<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Resilience;

use Doctrine\DBAL\Configuration;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Driver\Middleware;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Exception\DatabaseObjectNotFoundException;
use Doctrine\DBAL\Exception\LockWaitTimeoutException;
use Doctrine\DBAL\Exception\TableNotFoundException;
use Doctrine\DBAL\Tools\DsnParser;
use Ibexa\DoctrineSchema\Database\Oracle\OracleMiddleware;
use Ibexa\DoctrineSchema\Database\SqlServer\SqlServerMiddleware;
use RuntimeException;

/**
 * The real server a test runs on, and what is said differently on each of them.
 */
final readonly class TestServer
{
    public const string MYSQL = 'MYSQL_DATABASE_URL';

    public const string POSTGRESQL = 'POSTGRES_DATABASE_URL';

    public const string ORACLE = 'ORACLE_DATABASE_URL';

    public const string SQL_SERVER = 'SQLSERVER_DATABASE_URL';

    /** Someone who may end the sessions of others; on Oracle the user of the tests may not. */
    private const string ORACLE_ADMINISTRATOR = 'ORACLE_ADMIN_URL';

    private const array DRIVERS = [
        'mysql' => 'pdo_mysql',
        'postgresql' => 'pdo_pgsql',
        'oci8' => 'oci8',
        'sqlsrv' => 'sqlsrv',
    ];

    /**
     * @param self::MYSQL|self::POSTGRESQL|self::ORACLE|self::SQL_SERVER $kind
     */
    private function __construct(
        public string $kind,
        private string $url
    ) {}

    public static function find(): ?self
    {
        foreach ([self::MYSQL, self::POSTGRESQL, self::ORACLE, self::SQL_SERVER] as $kind) {
            $url = getenv($kind);
            if ($url !== false && $url !== '') {
                return new self($kind, $url);
            }
        }

        return null;
    }

    /**
     * @param list<Middleware> $middlewares above the one of the driver
     * @param array<string, mixed> $driverOptions
     */
    public function connect(
        array $middlewares = [],
        array $driverOptions = []
    ): Connection {
        return $this->connectTo($this->url, $middlewares, $driverOptions);
    }

    /**
     * Names a session and no other one, also not a later one that gets the same number.
     */
    public function getSessionId(Connection $connection): string
    {
        return (string)$connection->fetchOne(match ($this->kind) {
            self::MYSQL => 'SELECT CONNECTION_ID()',
            self::POSTGRESQL => 'SELECT pg_backend_pid()',
            self::ORACLE => "SELECT SYS_CONTEXT('USERENV', 'SESSIONID') FROM DUAL",
            self::SQL_SERVER => "SELECT CONCAT(session_id, ' ', connection_id)"
                . ' FROM sys.dm_exec_connections WHERE session_id = @@SPID',
        });
    }

    /**
     * Ends the session from another one.
     *
     * @return string the id of the session that is gone
     */
    public function cut(Connection $connection): string
    {
        $id = $this->getSessionId($connection);
        match ($this->kind) {
            self::MYSQL => $this->connect()->executeStatement('KILL ' . $id),
            self::POSTGRESQL => $this->connect()->fetchOne('SELECT pg_terminate_backend(' . $id . ')'),
            self::ORACLE => $this->killOracleSession($id),
            self::SQL_SERVER => $this->connect()->executeStatement('KILL ' . (int)$id),
        };
        // the server ends the connection a moment after it has answered
        usleep(300_000);

        return $id;
    }

    public function dropTable(
        Connection $connection,
        string $name
    ): void {
        if ($this->kind !== self::ORACLE) {
            $connection->executeStatement('DROP TABLE IF EXISTS ' . $name);

            return;
        }

        // the locks of a session that was ended go a while after it
        $connection->executeStatement('ALTER SESSION SET DDL_LOCK_TIMEOUT = 90');
        try {
            $connection->executeStatement('DROP TABLE ' . $name);
        } catch (TableNotFoundException | DatabaseObjectNotFoundException) {
            // IF EXISTS came with 23ai only
        } catch (LockWaitTimeoutException $e) {
            throw new RuntimeException('Still locked by: ' . $this->queryOracle(
                "SELECT LISTAGG(s.sid || ' ' || s.status || ' since ' || s.last_call_et || ' s, ' || s.event, '; ')"
                . ' WITHIN GROUP (ORDER BY s.sid) FROM v$locked_object l JOIN v$session s ON s.sid = l.session_id'
            ), 0, $e);
        }
    }

    /**
     * How many sessions wait for a lock another one holds.
     */
    public function countWaitingSessions(): int
    {
        return match ($this->kind) {
            self::ORACLE => (int)$this->queryOracle('SELECT COUNT(*) FROM v$session WHERE type = \'USER\' AND blocking_session IS NOT NULL'),
            self::SQL_SERVER => (int)$this->connect()->fetchOne(
                'SELECT COUNT(*) FROM sys.dm_exec_requests WHERE blocking_session_id <> 0'
            ),
            default => throw new RuntimeException('Not needed on ' . $this->kind),
        };
    }

    private function killOracleSession(string $id): void
    {
        $session = $this->queryOracle(
            "SELECT sid || ',' || serial# FROM v\$session WHERE audsid = " . (int)$id
        );
        if ($session === null) {
            throw new RuntimeException('There is no session ' . $id);
        }

        $this->queryOracle("ALTER SYSTEM KILL SESSION '" . $session . "' IMMEDIATE");
    }

    /**
     * Without the driver under test, as it does not know the names with $ and #.
     */
    private function queryOracle(string $sql): ?string
    {
        $url = getenv(self::ORACLE_ADMINISTRATOR);
        if ($url === false || $url === '') {
            throw new RuntimeException(self::ORACLE_ADMINISTRATOR . ' is not set.');
        }

        $native = $this->connectTo($url)->getNativeConnection();
        if (!is_resource($native)) {
            throw new RuntimeException('This is no connection of oci8.');
        }
        $statement = oci_parse($native, $sql);
        if ($statement === false || !@oci_execute($statement)) {
            $error = oci_error($statement === false ? $native : $statement);
            // the session is marked, and ends as soon as it can
            if ($error !== false && $error['code'] === 31) {
                return null;
            }

            throw new RuntimeException($sql . ': ' . ($error === false ? 'unknown error' : $error['message']));
        }
        if (oci_statement_type($statement) !== 'SELECT') {
            return null;
        }

        $row = oci_fetch_row($statement);

        return is_array($row) && isset($row[0]) ? (string)$row[0] : null;
    }

    /**
     * @param list<Middleware> $middlewares
     * @param array<string, mixed> $driverOptions
     */
    private function connectTo(
        string $url,
        array $middlewares = [],
        array $driverOptions = []
    ): Connection {
        $configuration = new Configuration();
        $configuration->setMiddlewares([
            ...match ($this->kind) {
                self::ORACLE => [new OracleMiddleware()],
                self::SQL_SERVER => [new SqlServerMiddleware()],
                default => [],
            },
            ...$middlewares,
        ]);
        $parameters = (new DsnParser(self::DRIVERS))->parse($url);
        if ($this->kind === self::SQL_SERVER) {
            // the server of the tests has a certificate of its own
            $driverOptions += ['TrustServerCertificate' => true];
        }
        if ($driverOptions !== []) {
            $parameters['driverOptions'] = $driverOptions;
        }

        return DriverManager::getConnection($parameters, $configuration);
    }
}
