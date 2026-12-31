<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential\Handler;

use Netgen\Layouts\Block\BlockDefinitionInterface;
use Netgen\Layouts\Block\ContainerDefinitionInterface;
use Netgen\Layouts\Exception\BadStateException;
use Netgen\Layouts\Exception\NotFoundException;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Persistence\Exponential\BlockSettings;
use Netgen\Layouts\Persistence\Exponential\Definitions;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\IdentifierMap;
use Netgen\Layouts\Persistence\Exponential\LayoutLoader;
use Netgen\Layouts\Persistence\Exponential\LayoutWriter;
use Netgen\Layouts\Persistence\Exponential\LocaleMapper;
use Netgen\Layouts\Persistence\Exponential\ParameterDenormalizer;
use Netgen\Layouts\Persistence\Exponential\ParameterNormalizer;
use Netgen\Layouts\Persistence\Exponential\ReferenceResolver;
use Netgen\Layouts\Persistence\Exponential\UuidFactory;
use Netgen\Layouts\Persistence\Handler\BlockHandlerInterface;
use Netgen\Layouts\Persistence\Values\Block\Block;
use Netgen\Layouts\Persistence\Values\Block\BlockCreateStruct;
use Netgen\Layouts\Persistence\Values\Block\BlockTranslationUpdateStruct;
use Netgen\Layouts\Persistence\Values\Block\BlockUpdateStruct;
use Netgen\Layouts\Persistence\Values\Layout\Layout;
use Netgen\Layouts\Persistence\Values\Status;
use Symfony\Component\Uid\Uuid;

use function array_fill_keys;
use function array_filter;
use function array_intersect_key;
use function array_keys;
use function array_map;
use function array_splice;
use function array_values;
use function count;
use function in_array;
use function is_array;
use function is_int;
use function is_numeric;
use function ksort;
use function mb_strtolower;
use function mb_trim;
use function sprintf;
use function str_starts_with;

/**
 * Reads the blocks made in Exponential Layouts from its own tables.
 *
 * Exponential does not have root blocks: the blocks without a parent belong to the zone. The root block of the zone
 * is made up here, and its ID is the negative ID of the zone. Rows without a block definition, which are left over
 * from imported layouts, are not shown by Exponential and are left out.
 *
 * Blocks of drafts can be added, copied, moved, changed, translated and deleted. What Exponential cannot hold is
 * refused with the reason.
 */
final class BlockHandler implements BlockHandlerInterface
{
    private ParameterDenormalizer $parameterDenormalizer;

    private BlockSettings $blockSettings;

    public function __construct(
        private Gateway $gateway,
        private LayoutLoader $layoutLoader,
        private IdentifierMap $identifierMap,
        private Definitions $definitions,
        private ParameterNormalizer $parameterNormalizer,
        private ReferenceResolver $referenceResolver,
        private LocaleMapper $localeMapper,
        private ?LayoutWriter $layoutWriter = null,
        ?ParameterDenormalizer $parameterDenormalizer = null,
        ?BlockSettings $blockSettings = null,
    ) {
        $this->parameterDenormalizer = $parameterDenormalizer ?? new ParameterDenormalizer($parameterNormalizer);
        $this->blockSettings = $blockSettings ?? new BlockSettings($gateway);
    }

    public function loadBlock(int|string|Uuid $blockId, Status $status): Block
    {
        $blockId = $blockId instanceof Uuid ? $blockId->toString() : $blockId;
        $block = $this->findBlock($blockId, $status);

        if ($block === null) {
            throw new NotFoundException('block', $blockId);
        }

        return $block;
    }

    public function blockExists(int|string|Uuid $blockId, Status $status): bool
    {
        $blockId = $blockId instanceof Uuid ? $blockId->toString() : $blockId;

        return $this->findBlock($blockId, $status) !== null;
    }

    public function loadLayoutBlocks(Layout $layout): array
    {
        $layoutRow = $this->layoutLoader->loadLayoutData($layout->id, $layout->status);
        if ($layoutRow === null) {
            return [];
        }

        $blocks = [];
        foreach ($this->layoutLoader->loadZoneGroups($layoutRow) as $zoneRows) {
            $rootBlock = $this->mapRootBlock($zoneRows, $layout);
            $blocks = [...$blocks, $rootBlock, ...$this->loadDescendants($rootBlock)];
        }

        return $blocks;
    }

    public function loadChildBlocks(Block $block, ?string $placeholder = null): array
    {
        $rows = $block->id < 0 ?
            $this->loadTopLevelRows($block) :
            $this->loadChildRows($block);

        if ($placeholder !== null) {
            $rows = array_values(
                array_filter($rows, static fn (array $row): bool => $row['placeholder'] === $placeholder),
            );
        }

        return $this->mapBlocks($rows, $block);
    }

    public function createBlock(BlockCreateStruct $blockCreateStruct, Layout $layout, ?Block $targetBlock = null, ?string $placeholder = null): Block
    {
        if ($targetBlock === null || $placeholder === null) {
            throw ReadOnlyStorageException::cannotWrite('createBlock');
        }

        if ($targetBlock->layoutId !== $layout->id) {
            throw new BadStateException('targetBlock', 'Target block is not in the provided layout.');
        }

        $definition = $this->definitions->getBlockDefinition($blockCreateStruct->definitionIdentifier);
        if ($definition === null) {
            throw ReadOnlyStorageException::cannotStore(sprintf('the block definition "%s" does not exist here', $blockCreateStruct->definitionIdentifier));
        }

        if (!$this->gateway->hasBlockSettings()) {
            if (!$blockCreateStruct->isAlwaysAvailable) {
                throw ReadOnlyStorageException::cannotStore('blocks do not have a setting for availability of translations there');
            }

            $this->refuseConfig($definition, $blockCreateStruct->config);
        }

        $identifier = $this->identifierMap->getExponentialBlockDefinition($blockCreateStruct->definitionIdentifier);

        $blockId = 0;
        $this->getLayoutWriter()->changeBlocks(
            $layout->id,
            function () use ($blockCreateStruct, $targetBlock, $placeholder, $definition, $identifier, &$blockId): void {
                if (!$this->identifierMap->isExponentialBlockDefinition($identifier) && !$this->gateway->usesBlockDefinition($identifier)) {
                    throw ReadOnlyStorageException::cannotStore(sprintf('Exponential does not have the "%s" block', $identifier));
                }

                $values = [
                    'definition_identifier' => $identifier,
                    'view_type' => $blockCreateStruct->viewType,
                    'item_view_type' => $blockCreateStruct->itemViewType,
                    'name' => mb_trim($blockCreateStruct->name),
                ] + $this->getPlace($targetBlock, $placeholder);

                $this->refuseViewType($values, $blockCreateStruct->definitionIdentifier, $blockCreateStruct->viewType, $blockCreateStruct->itemViewType);

                $parameters = $this->getParametersToCreate($values, $definition, $blockCreateStruct->parameters);
                $blockId = $this->getLayoutWriter()->createBlock($values, $parameters);

                $this->putInOrder($targetBlock, $placeholder, $blockId, $blockCreateStruct->position);

                if ($this->gateway->hasBlockSettings()) {
                    $this->updateBlock(
                        $this->loadBlock($blockId, $targetBlock->status),
                        BlockUpdateStruct::fromArray(['config' => $blockCreateStruct->config, 'isAlwaysAvailable' => $blockCreateStruct->isAlwaysAvailable]),
                    );
                }
            },
        );

        return $this->loadBlock($blockId, $targetBlock->status);
    }

    public function createBlockTranslation(Block $block, string $locale, string $sourceLocale): Block
    {
        // Exponential shows the main language until the text is translated, so there is nothing to store
        if (!in_array($locale, $block->availableLocales, true) || $sourceLocale !== $block->mainLocale) {
            throw ReadOnlyStorageException::cannotWrite('createBlockTranslation');
        }

        return $block;
    }

    public function updateBlock(Block $block, BlockUpdateStruct $blockUpdateStruct): Block
    {
        $row = $this->loadWritableRow($block);
        $storedBlock = $this->loadBlock($block->id, $block->status);

        if (
            !BlockSettings::isSupported($row)
            && (
                ($blockUpdateStruct->isAlwaysAvailable ?? $storedBlock->isAlwaysAvailable) !== $storedBlock->isAlwaysAvailable
                || ($blockUpdateStruct->isTranslatable ?? $storedBlock->isTranslatable) !== $storedBlock->isTranslatable
            )
        ) {
            throw ReadOnlyStorageException::cannotStore('blocks do not have a setting for availability of translations there');
        }

        if (!BlockSettings::isSupported($row)) {
            $this->refuseConfig(
                $this->definitions->getBlockDefinition($storedBlock->definitionIdentifier),
                $blockUpdateStruct->config ?? [],
            );
        }

        $values = [];

        $name = mb_trim($blockUpdateStruct->name ?? $storedBlock->name);
        if ($name !== mb_trim($storedBlock->name)) {
            $values['name'] = $name;
        }

        $viewType = $blockUpdateStruct->viewType ?? $storedBlock->viewType;
        $itemViewType = $blockUpdateStruct->itemViewType ?? $storedBlock->itemViewType;

        if ($viewType !== $storedBlock->viewType || $itemViewType !== $storedBlock->itemViewType) {
            $values['definition_identifier'] = $this->identifierMap->getBlockDefinitionForViewType((string) $row['definition_identifier'], $viewType);
            $values['view_type'] = $viewType;
            $values['item_view_type'] = $itemViewType;

            $this->refuseViewType($values, $storedBlock->definitionIdentifier, $viewType, $itemViewType);
        }

        if (count($values) > 0) {
            $this->getLayoutWriter()->updateBlock($row, $values);
        }

        if (BlockSettings::isSupported($row)) {
            $this->updateSettings($row, $storedBlock, $blockUpdateStruct);
        }

        return $this->loadBlock($block->id, $block->status);
    }

    public function updateBlockTranslation(Block $block, string $locale, BlockTranslationUpdateStruct $translationUpdateStruct): Block
    {
        $row = $this->loadWritableRow($block);
        $storedBlock = $this->loadBlock($block->id, $block->status);
        $definition = $this->definitions->getBlockDefinition($storedBlock->definitionIdentifier);

        $changedValues = [];
        foreach ($translationUpdateStruct->parameters ?? [] as $name => $value) {
            $storedValue = $storedBlock->parameters[$locale][$name] ?? null;

            // The platform copies the values of untranslatable parameters to all translations. Exponential does not need the
            // copy, as it uses the value of the main language if there is no translation.
            if (
                $locale !== $storedBlock->mainLocale
                && $definition !== null
                && !$this->parameterDenormalizer->isTranslatable($definition, $name)
                && $this->parameterDenormalizer->isSame($value, $storedBlock->parameters[$storedBlock->mainLocale][$name] ?? null)
            ) {
                continue;
            }

            if (
                $definition === null ?
                    !$this->parameterDenormalizer->isSame($value, $storedValue) :
                    $this->parameterDenormalizer->isChanged($definition, $name, $value, $storedValue)
            ) {
                $changedValues[$name] = $value;
            }
        }

        if (count($changedValues) === 0) {
            return $storedBlock;
        }

        if ($definition === null) {
            throw ReadOnlyStorageException::cannotStore(sprintf('the block definition "%s" does not exist here', $storedBlock->definitionIdentifier));
        }

        if ($locale !== $storedBlock->mainLocale) {
            $this->storeTranslation($row, $storedBlock, $locale, $definition, $changedValues);

            return $this->loadBlock($block->id, $block->status);
        }

        $parameters = $this->parameterDenormalizer->denormalize($definition, $changedValues);

        // What is about to be stored has to be read as what was asked for, and nothing else may change with it
        $newValues = $this->normalizeParameters(
            $row,
            $definition,
            $parameters + ($this->gateway->loadBlockParameters([$block->id])[$block->id] ?? []),
        );

        $this->refuseOtherValues($newValues, $changedValues + $storedBlock->parameters[$locale]);

        $this->getLayoutWriter()->updateBlockParameters($row, $parameters);

        return $this->loadBlock($block->id, $block->status);
    }

    public function setMainTranslation(Block $block, string $mainLocale): Block
    {
        if ($mainLocale !== $block->mainLocale) {
            throw ReadOnlyStorageException::cannotWrite('setMainTranslation');
        }

        return $block;
    }

    public function copyBlock(Block $block, Block $targetBlock, string $placeholder, ?int $position = null): Block
    {
        if (str_starts_with($targetBlock->path, $block->path)) {
            throw new BadStateException('targetBlock', 'Block cannot be copied below itself or its children.');
        }

        $blockId = 0;
        $this->getLayoutWriter()->changeBlocks(
            $targetBlock->layoutId,
            function () use ($block, $targetBlock, $placeholder, $position, &$blockId): void {
                $row = $this->loadWritableRow($block);
                $blockId = $this->getLayoutWriter()->copyBlock($row, $this->getPlace($targetBlock, $placeholder));

                $this->putInOrder($targetBlock, $placeholder, $blockId, $position);
            },
        );

        return $this->loadBlock($blockId, $targetBlock->status);
    }

    public function moveBlock(Block $block, Block $targetBlock, string $placeholder, int $position): Block
    {
        if ($block->parentId === $targetBlock->id && $block->placeholder === $placeholder) {
            throw new BadStateException('targetBlock', 'Block is already in specified target block and placeholder.');
        }

        if (str_starts_with($targetBlock->path, $block->path)) {
            throw new BadStateException('targetBlock', 'Block cannot be moved below itself or its children.');
        }

        $this->getLayoutWriter()->changeBlocks(
            $targetBlock->layoutId,
            function () use ($block, $targetBlock, $placeholder, $position): void {
                $row = $this->loadWritableRow($block);
                $this->getLayoutWriter()->moveBlock($row, $this->getPlace($targetBlock, $placeholder));

                $this->putInOrder($targetBlock, $placeholder, (int) $row['id'], $position);
                $this->closeGap($block, $row);
            },
        );

        return $this->loadBlock($block->id, $block->status);
    }

    public function moveBlockToPosition(Block $block, int $position): Block
    {
        if ($block->parentId === null || $block->placeholder === null) {
            throw new BadStateException('position', 'Root blocks cannot be moved.');
        }

        $this->getLayoutWriter()->changeBlocks(
            $block->layoutId,
            function () use ($block, $position): void {
                $this->loadWritableRow($block);

                $parentBlock = $this->loadBlock((int) $block->parentId, $block->status);
                $this->getPlace($parentBlock, (string) $block->placeholder);
                $this->putInOrder($parentBlock, (string) $block->placeholder, $block->id, $position);
            },
        );

        return $this->loadBlock($block->id, $block->status);
    }

    public function createBlockStatus(Block $block, Status $newStatus): Block
    {
        throw ReadOnlyStorageException::cannotWrite('createBlockStatus');
    }

    public function restoreBlock(Block $block, Status $fromStatus): Block
    {
        if ($block->status === $fromStatus) {
            throw new BadStateException('block', 'Block is already in provided status.');
        }

        $this->getLayoutWriter()->changeBlocks(
            $block->layoutId,
            function () use ($block, $fromStatus): void {
                $row = $this->loadWritableRow($block);

                // The published block has an ID of its own, but the same UUID
                $publishedBlock = $this->loadBlock($block->uuid, $fromStatus);
                $publishedRow = $this->gateway->loadBlock($publishedBlock->id, Gateway::STATUS_PUBLISHED);
                if ($publishedRow === null || $publishedBlock->layoutUuid !== $block->layoutUuid) {
                    throw new NotFoundException('block', $block->uuid);
                }

                $this->getLayoutWriter()->restoreBlock($row, $publishedRow);
            },
        );

        return $this->loadBlock($block->id, $block->status);
    }

    public function deleteBlock(Block $block): void
    {
        $this->getLayoutWriter()->changeBlocks(
            $block->layoutId,
            function () use ($block): void {
                $row = $this->loadWritableRow($block);

                $this->getLayoutWriter()->deleteBlock($row);
                $this->closeGap($block, $row);
            },
        );
    }

    public function deleteBlockTranslation(Block $block, string $locale): Block
    {
        throw ReadOnlyStorageException::cannotWrite('deleteBlockTranslation');
    }

    public function deleteLayoutBlocks(int $layoutId, ?Status $status = null): void
    {
        throw ReadOnlyStorageException::cannotWrite('deleteLayoutBlocks');
    }

    public function deleteBlocks(array $blockIds, ?Status $status = null): void
    {
        throw ReadOnlyStorageException::cannotWrite('deleteBlocks');
    }

    /**
     * @param int[] $visitedIds IDs of the blocks below the block, which guard against blocks nested in themselves
     */
    private function findBlock(int|string $blockId, Status $status, array $visitedIds = []): ?Block
    {
        $exponentialStatus = LayoutLoader::getExponentialStatus($status);
        $zoneId = is_int($blockId) ?
            ($blockId < 0 ? -$blockId : null) :
            UuidFactory::getId(UuidFactory::TYPE_ZONE, $blockId);

        if ($zoneId !== null) {
            return $this->findRootBlock($zoneId, $status);
        }

        $numericId = is_int($blockId) ? $blockId : UuidFactory::getId(UuidFactory::TYPE_BLOCK, $blockId);

        $row = $numericId !== null ?
            $this->gateway->loadBlock($numericId, $exponentialStatus) :
            $this->gateway->loadBlockByUuid($blockId, $exponentialStatus);

        if ($row === null || in_array((int) $row['id'], $visitedIds, true)) {
            return null;
        }

        $parentRow = (int) $row['parent_id'] > 0 ?
            $this->gateway->loadBlock((int) $row['parent_id'], $exponentialStatus) :
            null;

        $parentBlock = $parentRow !== null ?
            $this->findBlock((int) $parentRow['id'], $status, [...$visitedIds, (int) $row['id']]) :
            $this->findRootBlock((int) $row['zone_id'], $status);

        if ($parentBlock === null) {
            return null;
        }

        foreach ($this->loadChildBlocks($parentBlock) as $block) {
            if ($block->id === (int) $row['id']) {
                return $block;
            }
        }

        return null;
    }

    private function findRootBlock(int $zoneId, Status $status): ?Block
    {
        $zoneRow = $this->gateway->loadZone($zoneId);
        if ($zoneRow === null || (int) $zoneRow['status'] !== LayoutLoader::getExponentialStatus($status)) {
            return null;
        }

        $layoutRow = $this->layoutLoader->loadLayoutData((int) $zoneRow['layout_id'], $status);
        if ($layoutRow === null) {
            return null;
        }

        foreach ($this->layoutLoader->loadZoneGroups($layoutRow) as $zoneRows) {
            if (in_array($zoneId, $this->getIds($zoneRows), true)) {
                return $this->mapRootBlock($zoneRows, $this->layoutLoader->mapLayouts([$layoutRow])[0]);
            }
        }

        return null;
    }

    /**
     * @return \Netgen\Layouts\Persistence\Values\Block\Block[]
     */
    private function loadDescendants(Block $block): array
    {
        $blocks = [];
        foreach ($this->loadChildBlocks($block) as $childBlock) {
            $blocks = [...$blocks, $childBlock, ...$this->loadDescendants($childBlock)];
        }

        return $blocks;
    }

    /**
     * Returns the blocks which Exponential shows directly in the zone (or in all zones shown by the root block).
     *
     * @return array<int, array<string, mixed>>
     */
    private function loadTopLevelRows(Block $rootBlock): array
    {
        $zoneRow = $this->gateway->loadZone(-$rootBlock->id);
        $layoutRow = $zoneRow !== null ? $this->layoutLoader->loadLayoutData((int) $zoneRow['layout_id'], $rootBlock->status) : null;
        if ($zoneRow === null || $layoutRow === null) {
            return [];
        }

        $zoneRows = $this->layoutLoader->loadZoneGroups($layoutRow)[
            $this->identifierMap->getZone((string) $layoutRow['layout_type'], (string) $zoneRow['identifier'])
        ] ?? [$zoneRow];

        $topLevelRows = [];
        foreach ($zoneRows as $groupZoneRow) {
            $sourceZoneRow = count($zoneRows) > 1 ?
                $this->layoutLoader->loadLinkedZone($groupZoneRow) ?? $groupZoneRow :
                $groupZoneRow;

            $rows = $this->gateway->loadZoneBlocks([(int) $sourceZoneRow['id']], (int) $sourceZoneRow['status']);

            $parentIds = [];
            foreach ($rows as $row) {
                if ((string) $row['definition_identifier'] !== '') {
                    $parentIds[(int) $row['id']] = true;
                }
            }

            foreach ($rows as $row) {
                if ((string) $row['definition_identifier'] !== '' && !isset($parentIds[(int) $row['parent_id']])) {
                    $row['placeholder'] = 'root';
                    $topLevelRows[] = $row;
                }
            }
        }

        return $this->numberPositions($topLevelRows);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function loadChildRows(Block $block): array
    {
        $rows = $this->gateway->loadChildBlocks($block->id, LayoutLoader::getExponentialStatus($block->status));

        $definition = $this->definitions->getBlockDefinition($block->definitionIdentifier);
        $placeholders = $definition instanceof ContainerDefinitionInterface ? $definition->placeholders : [];

        foreach ($rows as &$row) {
            if (count($placeholders) > 0 && !in_array($row['placeholder'], $placeholders, true)) {
                $row['placeholder'] = array_values($placeholders)[0];
            }
        }

        return $this->numberPositions($rows);
    }

    /**
     * Positions of blocks can have gaps in Exponential, while the platform counts them from zero.
     *
     * @param array<int, array<string, mixed>> $rows
     *
     * @return array<int, array<string, mixed>>
     */
    private function numberPositions(array $rows): array
    {
        $placeholders = [];
        foreach ($rows as $row) {
            $placeholders[(string) $row['placeholder']][] = $row;
        }

        ksort($placeholders);

        $numberedRows = [];
        foreach ($placeholders as $placeholderRows) {
            foreach ($placeholderRows as $position => $row) {
                $numberedRows[] = ['position' => $position] + $row;
            }
        }

        return $numberedRows;
    }

    /**
     * @param non-empty-list<array<string, mixed>> $zoneRows
     */
    private function mapRootBlock(array $zoneRows, Layout $layout): Block
    {
        $zoneId = (int) $zoneRows[0]['id'];

        return Block::fromArray(
            [
                'id' => -$zoneId,
                'uuid' => UuidFactory::create(UuidFactory::TYPE_ZONE, $zoneId),
                'layoutId' => $layout->id,
                'layoutUuid' => $layout->uuid,
                'depth' => 0,
                'path' => '/' . -$zoneId . '/',
                'parentId' => null,
                'parentUuid' => null,
                'placeholder' => null,
                'position' => null,
                'definitionIdentifier' => '',
                'viewType' => '',
                'itemViewType' => '',
                'name' => '',
                'isTranslatable' => false,
                'mainLocale' => $layout->mainLocale,
                'isAlwaysAvailable' => true,
                'status' => $layout->status,
                'config' => [],
                'parameters' => array_fill_keys($layout->availableLocales, []),
                'availableLocales' => $layout->availableLocales,
            ],
        );
    }

    /**
     * @param array<int, array<string, mixed>> $rows
     *
     * @return \Netgen\Layouts\Persistence\Values\Block\Block[]
     */
    private function mapBlocks(array $rows, Block $parentBlock): array
    {
        $blockIds = $this->getIds($rows);
        $parameters = $this->gateway->loadBlockParameters($blockIds);
        $translations = $this->gateway->loadBlockTranslations($blockIds);

        return array_map(
            fn (array $row): Block => $this->mapBlock(
                $row,
                $parentBlock,
                $parameters[(int) $row['id']] ?? [],
                $translations[(int) $row['id']] ?? [],
            ),
            $rows,
        );
    }

    /**
     * @param array<string, mixed> $row
     * @param array<string, string|null> $parameters
     * @param array<string, array<string, string>> $translations
     */
    private function mapBlock(array $row, Block $parentBlock, array $parameters, array $translations): Block
    {
        $blockId = (int) $row['id'];

        [$identifier, $viewType, $itemViewType] = $this->identifierMap->getBlockDefinition(
            (string) $row['definition_identifier'],
            (string) $row['view_type'],
            (string) ($row['item_view_type'] ?? ''),
        );

        $definition = $this->definitions->getBlockDefinition($identifier);
        $mainLocale = $parentBlock->mainLocale;

        $settings = $this->blockSettings->getBlockSettings($row, $parameters);
        unset($parameters[BlockSettings::PARAMETER]);

        $blockParameters = [$mainLocale => $this->normalizeParameters($row, $definition, $parameters)];
        $translatedLocales = array_map([$this->localeMapper, 'getLocale'], array_map('strval', array_keys($translations)));

        // A block which is not translatable is shown in the main language everywhere
        foreach ($settings['translatable'] ? $translations : [] as $languageCode => $translatedParameters) {
            $locale = $this->localeMapper->getLocale($languageCode);
            if ($locale === $mainLocale) {
                continue;
            }

            // A parameter without a translation, or with an empty one, is shown in the main language
            $translatedParameters = array_filter($translatedParameters, static fn (string $value): bool => $value !== '');
            $blockParameters[$locale] = ($definition !== null ?
                $this->parameterNormalizer->normalizeStored($definition, $translatedParameters) :
                $translatedParameters) + $blockParameters[$mainLocale];
        }

        // Every block is shown in all languages of the layout
        foreach ($parentBlock->availableLocales as $locale) {
            $blockParameters[$locale] ??= $blockParameters[$mainLocale];
        }

        ksort($blockParameters);

        $availableLocales = array_map('strval', array_keys($blockParameters));

        $uuid = mb_strtolower((string) ($row['uuid'] ?? ''));
        $uuid = Uuid::isValid($uuid) ? $uuid : UuidFactory::create(UuidFactory::TYPE_BLOCK, $blockId);

        // It does not matter if a block which is not translatable is translated
        $alwaysAvailable = $settings['always_available'] || !$settings['translatable'];

        $this->blockSettings->remember(
            $uuid,
            $parentBlock->status,
            ['config' => $settings['config'], 'locales' => $alwaysAvailable ? null : [$mainLocale, ...$translatedLocales]],
        );

        return Block::fromArray(
            [
                'id' => $blockId,
                'uuid' => $uuid,
                'layoutId' => $parentBlock->layoutId,
                'layoutUuid' => $parentBlock->layoutUuid,
                'depth' => $parentBlock->depth + 1,
                'path' => $parentBlock->path . $blockId . '/',
                'parentId' => $parentBlock->id,
                'parentUuid' => $parentBlock->uuid,
                'placeholder' => (string) $row['placeholder'],
                'position' => (int) $row['position'],
                'definitionIdentifier' => $identifier,
                'viewType' => $viewType,
                'itemViewType' => $itemViewType,
                'name' => (string) $row['name'],
                'isTranslatable' => $settings['translatable'] && count($availableLocales) > 1,
                'mainLocale' => $mainLocale,
                'isAlwaysAvailable' => $alwaysAvailable,
                'status' => $parentBlock->status,
                'config' => $settings['config'],
                'parameters' => $blockParameters,
                'availableLocales' => $availableLocales,
            ],
        );
    }

    /**
     * Returns the values of the parameters in the main language, as the platform sees them.
     *
     * @param array<string, mixed> $row
     * @param array<string, string|null> $parameters
     *
     * @return array<string, mixed>
     */
    private function normalizeParameters(array $row, ?BlockDefinitionInterface $definition, array $parameters): array
    {
        if (str_starts_with((string) $row['definition_identifier'], 'exp_component_') && is_numeric($parameters['content'] ?? null)) {
            $parameters['content'] = (string) $this->referenceResolver->resolveComponentContentId((int) $parameters['content']);
        }

        return $definition !== null ? $this->parameterNormalizer->normalize($definition, $parameters) : $parameters;
    }

    /**
     * Stores the configuration and the availability of the block, if they are changed.
     *
     * @param array<string, mixed> $row
     */
    private function updateSettings(array $row, Block $storedBlock, BlockUpdateStruct $blockUpdateStruct): void
    {
        $parameters = $this->gateway->loadBlockParameters([$storedBlock->id])[$storedBlock->id] ?? [];
        $storedSettings = $this->blockSettings->getBlockSettings($row, $parameters);
        $settings = $storedSettings;

        $definition = $this->definitions->getBlockDefinition($storedBlock->definitionIdentifier);
        $configDefinitions = $definition !== null ? $definition->configDefinitions : [];

        foreach ($blockUpdateStruct->config ?? [] as $configKey => $values) {
            $storedValues = is_array($settings['config'][$configKey] ?? null) ? $settings['config'][$configKey] : [];
            $defaultValues = isset($configDefinitions[$configKey]) ? $this->parameterNormalizer->normalize($configDefinitions[$configKey], []) : [];

            // The platform sends all values, only those which differ from what is read without them are of interest
            foreach ($values as $name => $value) {
                if (!$this->parameterDenormalizer->isSame($value, $storedValues[$name] ?? $defaultValues[$name] ?? null)) {
                    $settings['config'][$configKey] = $values + $storedValues;

                    break;
                }
            }
        }

        $alwaysAvailable = $blockUpdateStruct->isAlwaysAvailable ?? $storedBlock->isAlwaysAvailable;
        if ($alwaysAvailable !== $storedBlock->isAlwaysAvailable) {
            $settings['always_available'] = $alwaysAvailable;
        }

        $isTranslatable = $blockUpdateStruct->isTranslatable ?? $storedBlock->isTranslatable;
        if ($isTranslatable !== $storedBlock->isTranslatable) {
            $settings['translatable'] = $isTranslatable;
        }

        if ($settings === $storedSettings) {
            return;
        }

        $itemRows = $this->gateway->loadBlockItems($storedBlock->id);
        $itemSettings = $this->blockSettings->getItemSettings($itemRows, $parameters);

        $this->getLayoutWriter()->updateBlockSettings(
            $row,
            $this->blockSettings->getBlockColumns($settings),
            $this->blockSettings->getMissingItemColumns($itemRows, $itemSettings),
            $this->blockSettings->createCopy($settings, $itemRows, $itemSettings),
        );
    }

    /**
     * Returns the values of the columns which place a block in the target block.
     *
     * @return array<string, mixed>
     */
    private function getPlace(Block $targetBlock, string $placeholder): array
    {
        if ($targetBlock->id > 0) {
            $row = $this->loadWritableRow($targetBlock);

            return [
                'layout_id' => (int) $row['layout_id'],
                'zone_id' => (int) $row['zone_id'],
                'parent_id' => (int) $row['id'],
                'placeholder' => $placeholder,
            ];
        }

        $zoneRow = $this->gateway->loadZone(-$targetBlock->id);
        $layoutRow = $zoneRow !== null ? $this->layoutLoader->loadLayoutData((int) $zoneRow['layout_id'], $targetBlock->status) : null;
        if ($zoneRow === null || $layoutRow === null || (int) $zoneRow['status'] !== Gateway::STATUS_DRAFT) {
            throw ReadOnlyStorageException::cannotStore('blocks can only be added to the draft');
        }

        if ($this->layoutLoader->loadLinkedZone($zoneRow) !== null) {
            throw ReadOnlyStorageException::cannotStore('the zone shows the blocks of a shared layout and cannot have blocks of its own');
        }

        foreach ($this->layoutLoader->loadZoneGroups($layoutRow) as $zoneRows) {
            if (count($zoneRows) > 1 && in_array((int) $zoneRow['id'], $this->getIds($zoneRows), true)) {
                throw ReadOnlyStorageException::cannotStore(
                    sprintf('the layout type "%s" does not exist here, and several of its zones are shown as one', $layoutRow['layout_type']),
                );
            }
        }

        return [
            'layout_id' => (int) $zoneRow['layout_id'],
            'zone_id' => (int) $zoneRow['id'],
            'parent_id' => 0,
            'placeholder' => '',
        ];
    }

    /**
     * Puts the block, which is already in the target block, at the position, or at the end if there is none.
     */
    private function putInOrder(Block $targetBlock, string $placeholder, int $blockId, ?int $position): void
    {
        $blockRows = [];
        $otherRows = [];
        foreach ($this->loadSiblingRows($targetBlock, $placeholder) as $row) {
            if ((int) $row['id'] === $blockId) {
                $blockRows[] = $row;
            } else {
                $otherRows[] = $row;
            }
        }

        if ($position !== null && $position < 0) {
            throw new BadStateException('position', 'Position cannot be negative.');
        }

        if ($position !== null && $position > count($otherRows)) {
            throw new BadStateException('position', 'Position is out of range.');
        }

        array_splice($otherRows, $position ?? count($otherRows), 0, $blockRows);
        $this->getLayoutWriter()->orderBlocks($otherRows);
    }

    /**
     * Numbers the blocks which are left at the place where the block was.
     *
     * @param array<string, mixed> $row Row of the block before it was moved or deleted
     */
    private function closeGap(Block $block, array $row): void
    {
        $parentBlock = $this->loadBlock((int) $block->parentId, $block->status);

        // A zone can show the blocks of other zones too, which keep their positions
        $this->getLayoutWriter()->orderBlocks(
            array_filter(
                $this->loadSiblingRows($parentBlock, (string) $block->placeholder),
                static fn (array $siblingRow): bool => (int) $siblingRow['zone_id'] === (int) $row['zone_id'],
            ),
        );
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function loadSiblingRows(Block $parentBlock, string $placeholder): array
    {
        return array_values(
            array_filter(
                $parentBlock->id < 0 ? $this->loadTopLevelRows($parentBlock) : $this->loadChildRows($parentBlock),
                static fn (array $row): bool => $row['placeholder'] === $placeholder,
            ),
        );
    }

    /**
     * Returns the values to store for a new block. Only those are left out which are read in the same way without
     * being stored.
     *
     * @param array<string, mixed> $row
     * @param array<string, mixed> $values
     *
     * @return array<string, string>
     */
    private function getParametersToCreate(array $row, BlockDefinitionInterface $definition, array $values): array
    {
        $defaultValues = $this->normalizeParameters($row, $definition, []);

        $valuesToStore = [];
        foreach ($values as $name => $value) {
            if ($value === null || is_array($value) ? !$this->parameterDenormalizer->isSame($value, $defaultValues[$name] ?? null) : true) {
                $valuesToStore[$name] = $value;
            }
        }

        $parameters = $this->parameterDenormalizer->denormalize($definition, $valuesToStore);
        $this->refuseOtherValues($this->normalizeParameters($row, $definition, $parameters), $values);

        return $parameters;
    }

    /**
     * Stores the changed parameters of the block in a language which is not the main one of the layout.
     *
     * @param array<string, mixed> $row
     * @param array<string, mixed> $changedValues
     */
    private function storeTranslation(array $row, Block $storedBlock, string $locale, BlockDefinitionInterface $definition, array $changedValues): void
    {
        $languageCode = $this->localeMapper->getLanguageCode($locale);
        if ($languageCode === null || !$this->gateway->hasBlockTranslations()) {
            throw ReadOnlyStorageException::cannotStore(sprintf('blocks cannot be translated to "%s" there', $locale));
        }

        if (!$storedBlock->isTranslatable) {
            throw ReadOnlyStorageException::cannotStore('the block is set to show the main language everywhere there');
        }

        foreach (array_keys($changedValues) as $name) {
            if (
                !$this->parameterDenormalizer->isTranslatable($definition, $name)
                || !$this->identifierMap->isTranslatableInExponential((string) $row['definition_identifier'], $name)
            ) {
                throw ReadOnlyStorageException::cannotStore(sprintf('"%s" is the same in all languages there', $name));
            }
        }

        $translations = $this->parameterDenormalizer->denormalize($definition, $changedValues);

        // Exponential shows the main language if the translation is empty
        $newValues = $this->parameterNormalizer->normalizeStored($definition, array_filter($translations, static fn (string $value): bool => $value !== ''));
        $this->refuseOtherValues($newValues, array_intersect_key($changedValues, $newValues));

        $this->getLayoutWriter()->updateBlockTranslations($row, $languageCode, $translations);
    }

    /**
     * What is about to be stored has to be read as what was asked for.
     *
     * @param array<string, mixed> $newValues
     * @param array<string, mixed> $values
     */
    private function refuseOtherValues(array $newValues, array $values): void
    {
        foreach ($values as $name => $value) {
            if (!$this->parameterDenormalizer->isSame($newValues[$name] ?? null, $value)) {
                throw ReadOnlyStorageException::cannotStore(sprintf('the value of "%s" cannot be stored without changing it', $name));
            }
        }
    }

    /**
     * @param array<string, mixed> $row
     */
    private function refuseViewType(array $row, string $identifier, string $viewType, string $itemViewType): void
    {
        $storedAs = $this->identifierMap->getBlockDefinition(
            (string) $row['definition_identifier'],
            (string) $row['view_type'],
            (string) $row['item_view_type'],
        );

        if ($storedAs !== [$identifier, $viewType, $itemViewType]) {
            throw ReadOnlyStorageException::cannotStore(sprintf('the block "%s" cannot have the view type "%s" there', $row['definition_identifier'], $viewType));
        }
    }

    /**
     * @param array<string, array<string, mixed>> $config
     */
    private function refuseConfig(?BlockDefinitionInterface $definition, array $config): void
    {
        foreach ($config as $configKey => $values) {
            $configDefinition = $definition !== null ? $definition->configDefinitions[$configKey] ?? null : null;
            $defaultValues = $configDefinition !== null ? $this->parameterNormalizer->normalize($configDefinition, []) : [];

            foreach ($values as $name => $value) {
                if (!$this->parameterDenormalizer->isSame($value, $defaultValues[$name] ?? null)) {
                    throw ReadOnlyStorageException::cannotStore(sprintf('blocks do not have the "%s" configuration there', $configKey));
                }
            }
        }
    }

    /**
     * Returns the row of the block if the block belongs to a draft.
     *
     * Blocks of a linked zone can be shown together with the blocks of the draft, but they belong to the published
     * shared layout and must never be changed from another layout.
     *
     * @return array<string, mixed>
     */
    private function loadWritableRow(Block $block): array
    {
        $row = $block->id > 0 && $block->status === Status::Draft ?
            $this->gateway->loadBlock($block->id, Gateway::STATUS_DRAFT) :
            null;

        if ($row === null || (int) $row['layout_id'] !== $block->layoutId) {
            throw ReadOnlyStorageException::cannotStore('only blocks which belong to the draft can be changed');
        }

        return $row;
    }

    /**
     * @param array<int, array<string, mixed>> $rows
     *
     * @return int[]
     */
    private function getIds(array $rows): array
    {
        return array_map(static fn (array $row): int => (int) $row['id'], $rows);
    }

    /**
     * The layout writer is missing only if the container was compiled by a version which could not write yet, as it is
     * while the cache is cleared after an update.
     */
    private function getLayoutWriter(): LayoutWriter
    {
        if ($this->layoutWriter === null) {
            throw ReadOnlyStorageException::cannotStore('the application was updated and its cache is not cleared yet');
        }

        return $this->layoutWriter;
    }
}
