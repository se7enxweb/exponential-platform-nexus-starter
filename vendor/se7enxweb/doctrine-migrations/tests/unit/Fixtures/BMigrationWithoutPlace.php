<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Unit\Fixtures;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class BMigrationWithoutPlace extends AbstractMigration
{
    public function up(Schema $schema): void
    {
    }
}
