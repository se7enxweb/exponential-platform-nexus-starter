<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Sqlite;

use const PHP_SAPI;

/**
 * How the SQLite driver waits and which journal mode it uses.
 *
 * The defaults are those of Exponential's own SQLite driver ([DatabaseSettings] SQLite* in its site.ini), so both
 * behave alike on a database they share.
 */
final readonly class SqliteSettings
{
    /** Set to "off" (or 0, false, no, disabled), this environment variable gives back Doctrine's own driver. */
    public const string ENV_SWITCH = 'EXP_SQLITE_DRIVER';

    public const string WAL_AUTO = 'auto';
    public const string WAL_ON = 'on';
    public const string WAL_OFF = 'off';

    /**
     * @param int $transactionWait seconds
     * @param int $cliTransactionWait seconds
     * @param int $statementWait milliseconds
     * @param int $cliStatementWait milliseconds
     */
    public function __construct(
        private bool $enabled = true,
        private string $wal = self::WAL_AUTO,
        private string $lockDirectory = '',
        private int $transactionWait = 25,
        private int $cliTransactionWait = 300,
        private int $statementWait = 5000,
        private int $cliStatementWait = 30000,
        private bool $foreignKeys = false
    ) {}

    public function isEnabled(): bool
    {
        $switch = $_SERVER[self::ENV_SWITCH] ?? $_ENV[self::ENV_SWITCH] ?? getenv(self::ENV_SWITCH);
        if (is_string($switch) && in_array(strtolower(trim($switch)), ['off', '0', 'false', 'no', 'disabled'], true)) {
            return false;
        }

        return $this->enabled;
    }

    public function getWal(): string
    {
        return $this->wal;
    }

    public function getLockDirectory(): string
    {
        return $this->lockDirectory;
    }

    /**
     * Whether SQLite checks the foreign keys of the tables for this connection.
     */
    public function areForeignKeysChecked(): bool
    {
        return $this->foreignKeys;
    }

    /**
     * How long the start of a transaction waits for the writers ahead of it, in seconds.
     */
    public function getTransactionWait(): float
    {
        return (float)max(1, self::isWebProcess() ? $this->transactionWait : $this->cliTransactionWait);
    }

    /**
     * How long a single statement waits for a lock, in seconds.
     */
    public function getStatementWait(): float
    {
        return max(0, self::isWebProcess() ? $this->statementWait : $this->cliStatementWait) / 1000;
    }

    /**
     * Whether this process answers web requests. A Velocity worker does, although it runs on PHP's command line.
     */
    public static function isWebProcess(): bool
    {
        return PHP_SAPI !== 'cli'
            || defined('QBIX_WEBSERVER')
            || isset($_SERVER['QBIX_WORKER'])
            || isset($_SERVER['VELOCITY'])
            || class_exists('Q_WebServer', false);
    }
}
