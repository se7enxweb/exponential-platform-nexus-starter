<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Unit;

use Ibexa\Contracts\DoctrineMigrations\Migrations\MigrationRunContext;
use InvalidArgumentException;
use PHPUnit\Framework\TestCase;

final class MigrationRunContextTest extends TestCase
{
    public function testCharsetAndCollationOfNewTables(): void
    {
        $context = new MigrationRunContext(['charset' => 'latin1', 'collation' => 'latin1_bin', 'collate' => 'other']);
        self::assertSame('latin1', $context->getTableCharset());
        self::assertSame('latin1_bin', $context->getTableCollation());

        $context = new MigrationRunContext(['collate' => 'latin1_bin']);
        self::assertNull($context->getTableCharset());
        self::assertSame('latin1_bin', $context->getTableCollation());
    }

    public function testValuesThatAreNotTextCountAsNotSet(): void
    {
        foreach ([null, '', 8, true, ['latin1']] as $value) {
            $context = new MigrationRunContext(['charset' => $value, 'collation' => $value, 'collate' => $value]);
            self::assertNull($context->getTableCharset());
            self::assertNull($context->getTableCollation());
        }
    }

    public function testTextMustBeAName(): void
    {
        $context = new MigrationRunContext(['collation' => 'latin1_bin`']);

        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('tables.options.collation" has the value "latin1_bin`"');
        $context->getTableCollation();
    }
}
