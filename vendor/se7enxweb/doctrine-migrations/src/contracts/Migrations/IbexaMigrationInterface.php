<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineMigrations\Migrations;

use DateTimeInterface;

/**
 * Tells where a platform migration belongs in the running order.
 *
 * Migrations run by target version first and by creation date second.
 */
interface IbexaMigrationInterface
{
    /**
     * Release that brings the change, for example "4.6.21".
     */
    public static function getTargetVersion(): string;

    public static function getCreationDate(): DateTimeInterface;
}
