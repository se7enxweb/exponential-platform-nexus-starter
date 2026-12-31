<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use function str_starts_with;

/**
 * Exponential stores the layouts of its administration interface and of mails in the same tables as the layouts
 * of the site and tells them apart by the group of their layout type. The group is a setting in Exponential, so
 * the prefix of the layout type identifier is used here.
 *
 * @internal
 */
final class LayoutTypeFilter
{
    /**
     * @param string[] $excludedPrefixes
     */
    public function __construct(
        private array $excludedPrefixes,
    ) {}

    public function isSiteLayoutType(string $layoutType): bool
    {
        foreach ($this->excludedPrefixes as $prefix) {
            if (str_starts_with($layoutType, $prefix)) {
                return false;
            }
        }

        return true;
    }
}
