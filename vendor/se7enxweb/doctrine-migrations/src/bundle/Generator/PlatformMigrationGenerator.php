<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineMigrations\Generator;

use DateTimeImmutable;
use Doctrine\Migrations\Generator\Generator;
use RuntimeException;

/**
 * Writes the creation date into a new platform migration.
 */
final class PlatformMigrationGenerator extends Generator
{
    private const string PLACEHOLDER = '<creationDate>';

    public function generateMigration(string $fqcn, ?string $up = null, ?string $down = null): string
    {
        $path = parent::generateMigration($fqcn, $up, $down);

        $code = file_get_contents($path);
        if ($code === false) {
            throw new RuntimeException(sprintf('The new migration "%s" cannot be read.', $path));
        }
        file_put_contents(
            $path,
            str_replace(self::PLACEHOLDER, (new DateTimeImmutable())->format('Y-m-d H:i:s'), $code),
        );

        return $path;
    }
}
