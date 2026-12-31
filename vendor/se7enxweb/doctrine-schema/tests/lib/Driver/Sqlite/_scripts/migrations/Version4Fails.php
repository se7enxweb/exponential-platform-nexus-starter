<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Driver\Sqlite\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version4Fails extends AbstractMigration
{
    public function up(Schema $schema): void
    {
        $this->addSql("INSERT INTO article (name) VALUES ('of the failed one')");
        $this->addSql('INSERT INTO nowhere (name) VALUES (1)');
    }
}
