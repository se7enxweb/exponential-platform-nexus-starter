<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration;

use DateTimeImmutable;
use DateTimeInterface;
use Doctrine\DBAL\Schema\Schema;
use Ibexa\Contracts\DoctrineMigrations\Migrations\AbstractSqlMigration;
use Ibexa\Contracts\DoctrineMigrations\Migrations\IbexaMigrationInterface;

final class FailInTheMiddle extends AbstractSqlMigration implements IbexaMigrationInterface
{
    public function getDescription(): string
    {
        return 'Fails after its first statement';
    }

    public static function getTargetVersion(): string
    {
        return '7.0.0';
    }

    public static function getCreationDate(): DateTimeInterface
    {
        return new DateTimeImmutable('2026-05-01 00:00:00');
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE test_partial (id INTEGER NOT NULL, PRIMARY KEY (id))');
        $this->addSql('INSERT INTO test_missing (id) VALUES (1)');
    }
}
