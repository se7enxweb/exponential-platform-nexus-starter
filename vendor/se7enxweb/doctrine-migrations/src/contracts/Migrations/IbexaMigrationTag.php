<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineMigrations\Migrations;

/**
 * Service tag that registers a migration class with the platform migrations.
 */
final class IbexaMigrationTag
{
    public const string TAG = 'ibexa.doctrine_migrations.migration';

    private function __construct()
    {
    }
}
