<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration;

use Doctrine\DBAL\Schema\Schema;
use Ibexa\Contracts\DoctrineMigrations\Migrations\AbstractSqlMigration;

final class TooManyValues extends AbstractSqlMigration
{
    public function up(Schema $schema): void
    {
        $this->addSql('DELETE FROM test_order WHERE id = ?', [1, 2]);
    }
}
