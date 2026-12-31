<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Unit;

use Doctrine\Migrations\Version\Comparator;
use Doctrine\Migrations\Version\Version;
use Ibexa\Bundle\DoctrineMigrations\Comparator\IbexaMigrationComparator;
use Ibexa\Tests\DoctrineMigrations\Unit\Fixtures\AMigrationFor4621;
use Ibexa\Tests\DoctrineMigrations\Unit\Fixtures\AMigrationWithoutPlace;
use Ibexa\Tests\DoctrineMigrations\Unit\Fixtures\BLaterMigrationFor500;
use Ibexa\Tests\DoctrineMigrations\Unit\Fixtures\BMigrationWithoutPlace;
use Ibexa\Tests\DoctrineMigrations\Unit\Fixtures\CMigrationFor500;
use Ibexa\Tests\DoctrineMigrations\Unit\Fixtures\DMigrationFor500;
use Ibexa\Tests\DoctrineMigrations\Unit\Fixtures\EMigrationFor464;
use PHPUnit\Framework\TestCase;

final class IbexaMigrationComparatorTest extends TestCase
{
    public function testOrder(): void
    {
        $expected = [
            'Vendor\Gone\Migration',
            EMigrationFor464::class,
            AMigrationFor4621::class,
            CMigrationFor500::class,
            DMigrationFor500::class,
            BLaterMigrationFor500::class,
            AMigrationWithoutPlace::class,
            BMigrationWithoutPlace::class,
        ];

        $comparator = new IbexaMigrationComparator();
        foreach ($expected as $i => $first) {
            foreach ($expected as $j => $second) {
                self::assertSame(
                    $i <=> $j,
                    $comparator->compare(new Version($first), new Version($second)) <=> 0,
                    $first . ' and ' . $second,
                );
            }
        }
    }

    public function testAnotherComparatorDecidesBetweenClassesWithoutPlace(): void
    {
        $reversed = $this->createStub(Comparator::class);
        $reversed->method('compare')->willReturnCallback(
            static fn (Version $a, Version $b): int => strcmp((string)$b, (string)$a),
        );
        $versions = array_map(static fn (string $class): Version => new Version($class), [
            AMigrationWithoutPlace::class,
            CMigrationFor500::class,
            BMigrationWithoutPlace::class,
            'Vendor\Gone\B',
            EMigrationFor464::class,
            'Vendor\Gone\A',
        ]);
        usort($versions, [new IbexaMigrationComparator($reversed), 'compare']);

        self::assertSame(
            [
                'Vendor\Gone\A',
                'Vendor\Gone\B',
                EMigrationFor464::class,
                CMigrationFor500::class,
                BMigrationWithoutPlace::class,
                AMigrationWithoutPlace::class,
            ],
            array_map('strval', $versions),
        );
    }
}
