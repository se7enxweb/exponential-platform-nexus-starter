<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineMigrations\Generator;

use Doctrine\DBAL\Configuration;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Schema\AbstractAsset;
use Doctrine\DBAL\Schema\AbstractSchemaManager;
use Doctrine\DBAL\Schema\NamedObject;
use Doctrine\Migrations\Generator\DiffGenerator;
use Doctrine\Migrations\Generator\Generator;
use Doctrine\Migrations\Generator\SqlGenerator;
use Doctrine\Migrations\Provider\SchemaProvider;
use Ibexa\Bundle\DoctrineMigrations\Migrations\SchemaFilter;

/**
 * Keeps the tables that record finished migrations out of a schema comparison.
 *
 * No schema definition knows these tables, so a comparison would propose to drop them.
 */
final class VersionTablesDiffGenerator extends DiffGenerator
{
    /**
     * @param AbstractSchemaManager<AbstractPlatform> $schemaManager
     * @param list<string> $versionTables
     */
    public function __construct(
        private readonly Configuration $configuration,
        AbstractSchemaManager $schemaManager,
        SchemaProvider $schemaProvider,
        AbstractPlatform $platform,
        Generator $migrationGenerator,
        SqlGenerator $migrationSqlGenerator,
        SchemaProvider $emptySchemaProvider,
        private readonly array $versionTables,
    ) {
        parent::__construct(
            $configuration,
            $schemaManager,
            $schemaProvider,
            $platform,
            $migrationGenerator,
            $migrationSqlGenerator,
            $emptySchemaProvider,
        );
    }

    /**
     * @param mixed ...$options the further options of the parent method, which differ between its releases
     */
    public function generate(string $fqcn, ?string $filterExpression, mixed ...$options): string
    {
        $siteFilter = $this->configuration->getSchemaAssetsFilter();

        $filter = function (mixed $asset) use ($filterExpression, $siteFilter): bool {
            $name = $this->getName($asset);
            if ($this->isVersionTable($name)) {
                return false;
            }

            return $filterExpression === null
                ? (bool)$siteFilter($asset)
                : preg_match($filterExpression, $name) === 1;
        };

        return SchemaFilter::replaceDuring(
            $this->configuration,
            $filter,
            fn (): string => parent::generate($fqcn, null, ...$options), // @phpstan-ignore argument.type
        );
    }

    private function getName(mixed $asset): string
    {
        if ($asset instanceof NamedObject) {
            return $asset->getObjectName()->toString();
        }

        if ($asset instanceof AbstractAsset) {
            return $asset->getName();
        }

        return is_string($asset) ? $asset : '';
    }

    private function isVersionTable(string $name): bool
    {
        $name = strtolower(str_replace(['"', '`'], '', $name));
        foreach ($this->versionTables as $table) {
            $table = strtolower($table);
            if ($name === $table || str_ends_with($name, '.' . $table)) {
                return true;
            }
        }

        return false;
    }
}
