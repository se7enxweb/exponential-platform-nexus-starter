<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineMigrations\Comparator;

use Doctrine\Migrations\Version\Comparator;
use Doctrine\Migrations\Version\Version;
use Ibexa\Contracts\DoctrineMigrations\Migrations\IbexaMigrationInterface;

/**
 * Sorts by target version, then by creation date, then by version, which is the class name or the service id.
 *
 * Classes that do not tell their place come after those that do. Records of classes that no longer exist come before
 * everything else: Doctrine takes the last record for the current version, which must be one that can be found.
 */
final class IbexaMigrationComparator implements Comparator
{
    private const int GONE = 0;
    private const int WITH_PLACE = 1;
    private const int WITHOUT_PLACE = 2;

    /**
     * @param Comparator|null $classComparator decides between two classes that do not tell their place
     * @param array<string, class-string> $classes classes of the migrations by version, where the version is not the class
     */
    public function __construct(
        private readonly ?Comparator $classComparator = null,
        private readonly array $classes = [],
    ) {
    }

    public function compare(Version $a, Version $b): int
    {
        $first = (string)$a;
        $second = (string)$b;

        $firstClass = $this->classes[$first] ?? $first;
        $secondClass = $this->classes[$second] ?? $second;

        $group = $this->getGroup($firstClass);
        $order = $group <=> $this->getGroup($secondClass) ?: $this->comparePlaces($firstClass, $secondClass);
        if ($order === 0 && $group === self::WITHOUT_PLACE && $this->classComparator !== null) {
            $order = $this->classComparator->compare($a, $b);
        }

        return $order ?: strcmp($first, $second);
    }

    private function getGroup(string $class): int
    {
        if (!class_exists($class)) {
            return self::GONE;
        }

        return is_subclass_of($class, IbexaMigrationInterface::class) ? self::WITH_PLACE : self::WITHOUT_PLACE;
    }

    private function comparePlaces(string $first, string $second): int
    {
        if (
            !is_subclass_of($first, IbexaMigrationInterface::class)
            || !is_subclass_of($second, IbexaMigrationInterface::class)
        ) {
            return 0;
        }

        return version_compare($first::getTargetVersion(), $second::getTargetVersion())
            ?: $first::getCreationDate() <=> $second::getCreationDate();
    }
}
