<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\DbPlatform;

use Doctrine\DBAL\Schema\Table;
use Ibexa\DoctrineSchema\Database\DbPlatform\OracleDbPlatform;
use PHPUnit\Framework\TestCase;

/**
 * @covers \Ibexa\DoctrineSchema\Database\DbPlatform\OracleDbPlatform
 */
final class OracleDbPlatformTest extends TestCase
{
    /**
     * Schema tools and migrations of a project use it. It must not take the foreign keys of other tables with it.
     */
    public function testDropsATableWithItsCounter(): void
    {
        $platform = new OracleDbPlatform();

        self::assertSame('DROP TABLE t PURGE', $platform->getDropTableSQL('t'));
        self::assertSame('DROP TABLE t PURGE', $platform->getDropTableSQL(new Table('t')));
    }

    public function testDropsATableForAReinstallation(): void
    {
        self::assertSame(
            'DROP TABLE t CASCADE CONSTRAINTS PURGE',
            (new OracleDbPlatform())->getDropTableForReinstallationSQL(new Table('t'))
        );
    }
}
