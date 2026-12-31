<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Storage;

use Netgen\Layouts\Persistence\Handler\BlockHandlerInterface;
use Netgen\Layouts\Persistence\Values\Block\Block;
use Netgen\Layouts\Persistence\Values\Block\BlockCreateStruct;
use Netgen\Layouts\Persistence\Values\Block\BlockTranslationUpdateStruct;
use Netgen\Layouts\Persistence\Values\Block\BlockUpdateStruct;
use Netgen\Layouts\Persistence\Values\Layout\Layout;
use Netgen\Layouts\Persistence\Values\Status;
use Symfony\Component\Uid\Uuid;

/**
 * Passes every call to the handler of the tables which hold the blocks of the site.
 */
final class BlockHandler implements BlockHandlerInterface
{
    public function __construct(
        private BlockHandlerInterface $platformHandler,
        private BlockHandlerInterface $exponentialHandler,
        private StorageSelector $storageSelector,
    ) {}

    public function loadBlock(int|string|Uuid $blockId, Status $status): Block
    {
        return $this->handler()->loadBlock($blockId, $status);
    }

    public function blockExists(int|string|Uuid $blockId, Status $status): bool
    {
        return $this->handler()->blockExists($blockId, $status);
    }

    public function loadLayoutBlocks(Layout $layout): array
    {
        return $this->handler()->loadLayoutBlocks($layout);
    }

    public function loadChildBlocks(Block $block, ?string $placeholder = null): array
    {
        return $this->handler()->loadChildBlocks($block, $placeholder);
    }

    public function createBlock(BlockCreateStruct $blockCreateStruct, Layout $layout, ?Block $targetBlock = null, ?string $placeholder = null): Block
    {
        return $this->handler()->createBlock($blockCreateStruct, $layout, $targetBlock, $placeholder);
    }

    public function createBlockTranslation(Block $block, string $locale, string $sourceLocale): Block
    {
        return $this->handler()->createBlockTranslation($block, $locale, $sourceLocale);
    }

    public function updateBlock(Block $block, BlockUpdateStruct $blockUpdateStruct): Block
    {
        return $this->handler()->updateBlock($block, $blockUpdateStruct);
    }

    public function updateBlockTranslation(Block $block, string $locale, BlockTranslationUpdateStruct $translationUpdateStruct): Block
    {
        return $this->handler()->updateBlockTranslation($block, $locale, $translationUpdateStruct);
    }

    public function setMainTranslation(Block $block, string $mainLocale): Block
    {
        return $this->handler()->setMainTranslation($block, $mainLocale);
    }

    public function copyBlock(Block $block, Block $targetBlock, string $placeholder, ?int $position = null): Block
    {
        return $this->handler()->copyBlock($block, $targetBlock, $placeholder, $position);
    }

    public function moveBlock(Block $block, Block $targetBlock, string $placeholder, int $position): Block
    {
        return $this->handler()->moveBlock($block, $targetBlock, $placeholder, $position);
    }

    public function moveBlockToPosition(Block $block, int $position): Block
    {
        return $this->handler()->moveBlockToPosition($block, $position);
    }

    public function createBlockStatus(Block $block, Status $newStatus): Block
    {
        return $this->handler()->createBlockStatus($block, $newStatus);
    }

    public function restoreBlock(Block $block, Status $fromStatus): Block
    {
        return $this->handler()->restoreBlock($block, $fromStatus);
    }

    public function deleteBlock(Block $block): void
    {
        $this->handler()->deleteBlock($block);
    }

    public function deleteBlockTranslation(Block $block, string $locale): Block
    {
        return $this->handler()->deleteBlockTranslation($block, $locale);
    }

    public function deleteLayoutBlocks(int $layoutId, ?Status $status = null): void
    {
        $this->handler()->deleteLayoutBlocks($layoutId, $status);
    }

    public function deleteBlocks(array $blockIds, ?Status $status = null): void
    {
        $this->handler()->deleteBlocks($blockIds, $status);
    }

    private function handler(): BlockHandlerInterface
    {
        return $this->storageSelector->useExponential() ? $this->exponentialHandler : $this->platformHandler;
    }
}
