<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineMigrations\Migrations;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\MariaDBPlatform;
use Doctrine\DBAL\Platforms\OraclePlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Platforms\SQLServerPlatform;
use Doctrine\Migrations\AbstractMigration;
use InvalidArgumentException;
use Psr\Log\LoggerInterface;
use RuntimeException;

/**
 * Base class for migrations that ship their statements as SQL files, one file per database system.
 */
abstract class AbstractSqlMigration extends AbstractMigration
{
    /**
     * Stands on a line of its own between two statements of an SQL file.
     */
    public const string DEFAULT_SQL_STATEMENT_DELIMITER = '-- ibexa:sql-statement-separator';

    /**
     * Ends every CREATE TABLE statement of the MySQL and MariaDB files.
     */
    private const string DEFAULT_TABLE_OPTIONS = 'DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_520_ci`';

    public function __construct(
        Connection $connection,
        LoggerInterface $logger,
        private readonly MigrationRunContext $migrationRunContext = new MigrationRunContext(),
    ) {
        parent::__construct($connection, $logger);
    }

    /**
     * MySQL, MariaDB and Oracle commit on every schema change, so a transaction would promise a rollback they cannot do.
     * A migration that changes only data may return true.
     */
    public function isTransactional(): bool
    {
        return !$this->isMySQL() && !$this->isMariaDB() && !$this->isOracle();
    }

    protected function isMySQL(): bool
    {
        return $this->platform instanceof AbstractMySQLPlatform && !$this->isMariaDB();
    }

    protected function isMariaDB(): bool
    {
        return $this->platform instanceof MariaDBPlatform;
    }

    protected function isPostgreSQL(): bool
    {
        return $this->platform instanceof PostgreSQLPlatform;
    }

    protected function isSqlite(): bool
    {
        return $this->platform instanceof SQLitePlatform;
    }

    protected function isOracle(): bool
    {
        return $this->platform instanceof OraclePlatform;
    }

    protected function isSqlServer(): bool
    {
        return $this->platform instanceof SQLServerPlatform;
    }

    final protected function isPlatform(SqlPlatform $platform): bool
    {
        return match ($platform) {
            SqlPlatform::MYSQL => $this->isMySQL(),
            SqlPlatform::MARIADB => $this->isMariaDB(),
            SqlPlatform::POSTGRESQL => $this->isPostgreSQL(),
            SqlPlatform::SQLITE => $this->isSqlite(),
            SqlPlatform::ORACLE => $this->isOracle(),
            SqlPlatform::SQLSERVER => $this->isSqlServer(),
        };
    }

    final protected function isDryRun(): bool
    {
        return $this->migrationRunContext->isDryRun();
    }

    /**
     * @throws \Doctrine\Migrations\Exception\AbortMigration if the current database is not one of the given ones
     */
    protected function abortIfUnsupportedPlatform(SqlPlatform ...$platforms): void
    {
        $current = array_filter($platforms, $this->isPlatform(...));
        $names = array_map(static fn (SqlPlatform $platform): string => $platform->value, $platforms);

        $this->abortIf($current === [], 'The current database is none of these: ' . implode(', ', $names) . '.');
    }

    /**
     * Queues every statement of an SQL file, in the order of the file.
     *
     * The default delimiter counts only when it stands alone on a line; any other delimiter splits wherever it stands.
     */
    protected function addSqlFile(string $file, string $delimiter = self::DEFAULT_SQL_STATEMENT_DELIMITER): void
    {
        if ($delimiter === '') {
            throw new InvalidArgumentException('The statement delimiter must not be empty.');
        }

        $sql = $this->readSqlFile($file);
        $statements = $delimiter === self::DEFAULT_SQL_STATEMENT_DELIMITER
            ? preg_split('/^\h*' . preg_quote($delimiter, '/') . '\h*\r?$/m', $sql)
            : explode($delimiter, $sql);

        foreach ($statements ?: [] as $statement) {
            $statement = trim($statement);
            if ($statement !== '') {
                $this->addSql($statement);
            }
        }
    }

    /**
     * Returns the content of an SQL file with the configured charset and collation for new tables.
     */
    protected function readSqlFile(string $file): string
    {
        $sql = is_file($file) && is_readable($file) ? file_get_contents($file) : false;
        if ($sql === false) {
            throw new RuntimeException(sprintf('The SQL file "%s" does not exist or cannot be read.', $file));
        }

        if (!$this->isMySQL() && !$this->isMariaDB()) {
            return $sql;
        }

        return str_replace(self::DEFAULT_TABLE_OPTIONS, $this->buildTableOptions(), $sql);
    }

    private function buildTableOptions(): string
    {
        $charset = $this->migrationRunContext->getTableCharset();
        $collation = $this->migrationRunContext->getTableCollation();

        if ($charset === null) {
            return $collation === null ? self::DEFAULT_TABLE_OPTIONS : sprintf('COLLATE `%s`', $collation);
        }

        return sprintf('DEFAULT CHARACTER SET %s COLLATE `%s`', $charset, $collation ?? $charset . '_unicode_ci');
    }
}
