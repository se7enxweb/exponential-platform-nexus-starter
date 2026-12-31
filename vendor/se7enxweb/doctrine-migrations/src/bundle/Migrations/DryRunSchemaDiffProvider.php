<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineMigrations\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;
use Doctrine\Migrations\Exception\SkipMigration;
use Doctrine\Migrations\Provider\SchemaDiffProvider;

/**
 * Skips a migration that has nothing to do in a dry run.
 *
 * The schema difference is the last source of statements Doctrine asks, so this is the place where their number is known.
 */
final class DryRunSchemaDiffProvider implements SchemaDiffProvider
{
    private ?AbstractMigration $dryRunMigration = null;

    public function __construct(private readonly SchemaDiffProvider $provider)
    {
    }

    /**
     * @param AbstractMigration|null $migration the migration of a dry run, null in a real run
     */
    public function setDryRunMigration(?AbstractMigration $migration): void
    {
        $this->dryRunMigration = $migration;
    }

    public function createFromSchema(): Schema
    {
        return $this->provider->createFromSchema();
    }

    public function createToSchema(Schema $fromSchema): Schema
    {
        return $this->provider->createToSchema($fromSchema);
    }

    /**
     * @return string[]
     */
    public function getSqlDiffToMigrate(Schema $fromSchema, Schema $toSchema): array
    {
        $statements = $this->provider->getSqlDiffToMigrate($fromSchema, $toSchema);

        if ($this->dryRunMigration !== null && $statements === [] && $this->dryRunMigration->getSql() === []) {
            throw new SkipMigration(
                'It found nothing to do. Earlier migrations have not really run, so a real run may differ.'
            );
        }

        return $statements;
    }
}
