<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineMigrations\Migrations;

use Doctrine\Migrations\AbstractMigration;
use Doctrine\Migrations\Exception\MigrationClassNotFound;
use Doctrine\Migrations\Metadata\AvailableMigration;
use Doctrine\Migrations\Metadata\AvailableMigrationsSet;
use Doctrine\Migrations\MigrationsRepository;
use Doctrine\Migrations\Version\Version;
use Psr\Container\ContainerInterface;

/**
 * Holds the migrations that are registered as tagged services, and no others. Their version is the service id.
 */
final class TaggedMigrationsRepository implements MigrationsRepository
{
    /**
     * @param ContainerInterface $migrations migration services by id
     * @param list<string> $ids
     */
    public function __construct(
        private readonly ContainerInterface $migrations,
        private readonly array $ids,
    ) {
    }

    public function hasMigration(string $version): bool
    {
        return in_array($version, $this->ids, true);
    }

    public function getMigration(Version $version): AvailableMigration
    {
        if (!$this->hasMigration((string)$version)) {
            throw MigrationClassNotFound::new((string)$version);
        }

        /** @var AbstractMigration $migration */
        $migration = $this->migrations->get((string)$version);

        return new AvailableMigration($version, $migration);
    }

    public function getMigrations(): AvailableMigrationsSet
    {
        return new AvailableMigrationsSet(array_map(
            fn (string $id): AvailableMigration => $this->getMigration(new Version($id)),
            $this->ids,
        ));
    }
}
