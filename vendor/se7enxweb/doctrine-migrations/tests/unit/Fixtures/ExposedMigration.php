<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Unit\Fixtures;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\Query\Query;
use Ibexa\Contracts\DoctrineMigrations\Migrations\AbstractSqlMigration;
use Ibexa\Contracts\DoctrineMigrations\Migrations\SqlPlatform;

/**
 * Opens the protected methods of the base class.
 */
final class ExposedMigration extends AbstractSqlMigration
{
    public function up(Schema $schema): void
    {
    }

    /**
     * @return array<string, bool>
     */
    public function getPlatformChecks(): array
    {
        return [
            'mysql' => $this->isMySQL(),
            'mariadb' => $this->isMariaDB(),
            'postgresql' => $this->isPostgreSQL(),
            'sqlite' => $this->isSqlite(),
            'oracle' => $this->isOracle(),
            'sqlserver' => $this->isSqlServer(),
        ];
    }

    public function is(SqlPlatform $platform): bool
    {
        return $this->isPlatform($platform);
    }

    public function supports(SqlPlatform ...$platforms): void
    {
        $this->abortIfUnsupportedPlatform(...$platforms);
    }

    public function read(string $file): string
    {
        return $this->readSqlFile($file);
    }

    public function runsDry(): bool
    {
        return $this->isDryRun();
    }

    /**
     * @return list<string>
     */
    public function split(string $file, string ...$delimiter): array
    {
        $this->addSqlFile($file, ...$delimiter);

        return array_values(array_map(static fn (Query $query): string => $query->getStatement(), $this->getSql()));
    }
}
