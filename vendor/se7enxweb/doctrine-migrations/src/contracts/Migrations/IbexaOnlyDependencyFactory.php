<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineMigrations\Migrations;

/**
 * Names the {@see \Doctrine\Migrations\DependencyFactory} that works on platform migrations only.
 */
final class IbexaOnlyDependencyFactory
{
    public const string SERVICE_ID = 'ibexa.doctrine_migrations.dependency_factory.ibexa_migrations_only';

    private function __construct()
    {
    }
}
