<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Storage;

use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\Handler\CollectionHandler;
use Netgen\Layouts\Persistence\Exponential\IdentifierMap;

use function count;
use function in_array;

/**
 * Tells the administration interface which changes the storage of the layouts can take, so it does not offer the others.
 *
 * Changes are named as the permissions which they need. The handlers refuse what is not supported in any case.
 */
final class StorageCapabilities
{
    private const string LAYOUT_VERSIONS = 'nglayouts:layout:versions';

    private const string LAYOUT_DESCRIPTION = 'nglayouts:layout:edit_description';

    private const string ITEM_VIEW_TYPE = 'nglayouts:collection:item_view_type';

    /**
     * Changes which cannot be made (yet) to layouts stored by Exponential.
     */
    private const array NOT_SUPPORTED_BY_EXPONENTIAL = [
        'nglayouts:layout:delete',
        'nglayouts:mapping:edit_description',
        'nglayouts:mapping:edit_group',
        'nglayouts:mapping:activate_group',
    ];

    public function __construct(
        private StorageSelector $storageSelector,
        private ?Gateway $gateway = null,
        private ?IdentifierMap $identifierMap = null,
    ) {}

    /**
     * Returns if some changes have to be made in Exponential.
     */
    public function isLimited(): bool
    {
        return $this->storageSelector->useExponential();
    }

    /**
     * Returns if new layouts can have the layout type.
     */
    public function supportsLayoutType(string $layoutType): bool
    {
        return !$this->isLimited()
            || IdentifierMap::isExponentialLayoutType($layoutType)
            || ($this->gateway !== null && $this->gateway->usesLayoutType($layoutType));
    }

    /**
     * Returns if a list can be filled by the query.
     */
    public function supportsQueryType(string $queryType): bool
    {
        return !$this->isLimited() || IdentifierMap::getCollectionQueryType($queryType) !== null;
    }

    /**
     * Returns if the parameter of the query can have more than one value.
     */
    public function supportsQueryParameter(string $queryType, string $parameterName): bool
    {
        return !$this->isLimited() || count(IdentifierMap::getCollectionQueryValues($queryType)[$parameterName] ?? [true, false]) > 1;
    }

    /**
     * Returns if items of the type can be picked for a list.
     */
    public function supportsItemType(string $valueType): bool
    {
        return !$this->isLimited() || $valueType === CollectionHandler::ITEM_VALUE_TYPE;
    }

    /**
     * Returns if mappings can have new targets of the type.
     */
    public function supportsTargetType(string $targetType): bool
    {
        return !$this->isLimited() || ($this->identifierMap !== null && $this->identifierMap->getNewTargetType($targetType) !== null);
    }

    /**
     * Returns if mappings can have new conditions of the type.
     */
    public function supportsConditionType(string $conditionType): bool
    {
        return !$this->isLimited() || ($this->identifierMap !== null && $this->identifierMap->getNewConditionType($conditionType) !== null);
    }

    public function supports(string $change): bool
    {
        // These depend on the version of the extension
        if ($change === self::LAYOUT_VERSIONS) {
            return $this->isLimited() && $this->gateway !== null && $this->gateway->hasLayoutVersions();
        }

        // The description and the settings of blocks and items came with the same version
        if (in_array($change, [self::LAYOUT_DESCRIPTION, self::ITEM_VIEW_TYPE], true)) {
            return !$this->isLimited() || ($this->gateway !== null && $this->gateway->hasLayoutDescription());
        }

        return !in_array($change, self::NOT_SUPPORTED_BY_EXPONENTIAL, true) || !$this->isLimited();
    }
}
