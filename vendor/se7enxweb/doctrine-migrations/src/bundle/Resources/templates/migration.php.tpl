<?php

declare(strict_types=1);

namespace <namespace>;

use Doctrine\DBAL\Schema\Schema;
use Ibexa\Contracts\DoctrineMigrations\Migrations\AbstractSqlMigration;
use Ibexa\Contracts\DoctrineMigrations\Migrations\IbexaMigrationInterface;

/**
 * Platform migration.
 *
 * It does not run from this directory. Move the class into the source of your package or project, adapt the namespace,
 * and register it as a service with the tag "ibexa.doctrine_migrations.migration".
 */
final class <className> extends AbstractSqlMigration implements IbexaMigrationInterface
{
    public function getDescription(): string
    {
        return '';
    }

    /**
     * The release this change belongs to. Migrations run in the order of their release, then of their creation date.
     */
    public static function getTargetVersion(): string
    {
        return '6.0.0';
    }

    public static function getCreationDate(): \DateTimeInterface
    {
        return new \DateTimeImmutable('<creationDate>');
    }

    public function up(Schema $schema): void
    {
<up>
    }

    public function down(Schema $schema): void
    {
<down>
    }<override>
}
