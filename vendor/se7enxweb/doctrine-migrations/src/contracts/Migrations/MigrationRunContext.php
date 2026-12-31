<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineMigrations\Migrations;

use InvalidArgumentException;

/**
 * What a migration may know about the run it is part of.
 */
final class MigrationRunContext
{
    /**
     * @param array<string, mixed> $tableOptions options for new tables, as set in "ibexa_doctrine_schema.tables.options"
     */
    public function __construct(
        private readonly array $tableOptions = [],
        private bool $dryRun = false,
    ) {
    }

    public function isDryRun(): bool
    {
        return $this->dryRun;
    }

    public function setDryRun(bool $dryRun): void
    {
        $this->dryRun = $dryRun;
    }

    /**
     * @return array<string, mixed>
     */
    public function getTableOptions(): array
    {
        return $this->tableOptions;
    }

    /**
     * The charset the site has set for new tables, or null.
     *
     * @throws InvalidArgumentException if the text is not a name
     */
    public function getTableCharset(): ?string
    {
        return $this->getName('charset');
    }

    /**
     * The collation the site has set for new tables, or null. DBAL knows it by two keys.
     *
     * @throws InvalidArgumentException if the text is not a name
     */
    public function getTableCollation(): ?string
    {
        return $this->getName('collation') ?? $this->getName('collate');
    }

    private function getName(string $option): ?string
    {
        $value = $this->tableOptions[$option] ?? null;
        if (!is_string($value) || $value === '') {
            return null;
        }

        if (preg_match('/^\w+$/D', $value) !== 1) {
            throw new InvalidArgumentException(sprintf(
                'The setting "ibexa_doctrine_schema.tables.options.%s" has the value "%s", which is not a plain name.',
                $option,
                $value,
            ));
        }

        return $value;
    }
}
