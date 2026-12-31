<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsAdminBundle\Templating\Twig;

use Netgen\Layouts\Persistence\Storage\StorageCapabilities;

final class GlobalVariable
{
    public function __construct(
        private string $pageLayoutTemplate,
        private ?StorageCapabilities $storageCapabilities = null,
    ) {}

    /**
     * Sets the pagelayout template.
     */
    public function setPageLayoutTemplate(string $pageLayoutTemplate): void
    {
        $this->pageLayoutTemplate = $pageLayoutTemplate;
    }

    /**
     * Returns the pagelayout template.
     */
    public function getPageLayoutTemplate(): string
    {
        return $this->pageLayoutTemplate;
    }

    /**
     * Returns if some changes to layouts have to be made in Exponential, as it stores the layouts of the site.
     */
    public function isStorageLimited(): bool
    {
        return $this->storageCapabilities !== null && $this->storageCapabilities->isLimited();
    }

    /**
     * Returns if the storage of the layouts supports the change, named as the permission which it needs.
     */
    public function supports(string $change): bool
    {
        return $this->storageCapabilities === null || $this->storageCapabilities->supports($change);
    }

    /**
     * Returns if the storage of the layouts supports lists which are filled by the query.
     */
    public function supportsQueryType(string $queryType): bool
    {
        return $this->storageCapabilities === null || $this->storageCapabilities->supportsQueryType($queryType);
    }

    /**
     * Returns if the storage of the layouts supports lists with items of the type.
     */
    public function supportsItemType(string $valueType): bool
    {
        return $this->storageCapabilities === null || $this->storageCapabilities->supportsItemType($valueType);
    }

    /**
     * Returns if the storage of the layouts supports mappings with targets of the type.
     */
    public function supportsTargetType(string $targetType): bool
    {
        return $this->storageCapabilities === null || $this->storageCapabilities->supportsTargetType($targetType);
    }

    /**
     * Returns if the storage of the layouts supports mappings with conditions of the type.
     */
    public function supportsConditionType(string $conditionType): bool
    {
        return $this->storageCapabilities === null || $this->storageCapabilities->supportsConditionType($conditionType);
    }
}
