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

final class CreateBySchema extends AbstractSqlMigration implements IbexaMigrationInterface
{
    public function getDescription(): string
    {
        return 'Uses the schema object';
    }

    public static function getTargetVersion(): string
    {
        return '5.0.11';
    }

    public static function getCreationDate(): DateTimeInterface
    {
        return new DateTimeImmutable('2026-05-01 00:00:00');
    }

    public function up(Schema $schema): void
    {
        $schema->createTable('test_by_schema')->addColumn('id', 'integer');
    }
}
