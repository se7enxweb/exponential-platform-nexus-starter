<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Ibexa\DesignSystemTwig\Dropdown\ItemTree;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\ExposeInTemplate;
use Twig\Markup;

/**
 * A list of items that opens below a widget. A select element holds the choice.
 *
 * @phpstan-import-type TItem from ItemTree
 * @phpstan-import-type TGroup from ItemTree
 */
abstract class AbstractDropdown extends AbstractComponent
{
    public string $name;

    public bool $disabled;

    public bool $error;

    public string $size;

    /** The template uses the translated text if there is none. */
    public ?string $placeholder;

    #[ExposeInTemplate('max_visible_items')]
    public int $maxVisibleItems;

    /** HTML that takes the place of the built-in select element. */
    public string|Markup|null $source;

    /** @var array<string, mixed> */
    #[ExposeInTemplate('source_attributes')]
    public array $sourceAttributes;

    #[ExposeInTemplate('group_id_prefix')]
    public readonly string $groupIdPrefix;

    private ItemTree $itemTree;

    public function __construct()
    {
        $this->groupIdPrefix = 'ids-dropdown-' . bin2hex(random_bytes(4));
    }

    /**
     * Gives the selected items in the order of the list.
     *
     * @return list<TItem>
     */
    abstract public function getSelectedItems(): array;

    public function setItems(ItemTree $items): void
    {
        $this->itemTree = $items;
    }

    /**
     * @return list<TItem|TGroup>
     */
    #[ExposeInTemplate('items')]
    public function getEntries(): array
    {
        return $this->itemTree->getEntries();
    }

    /**
     * @return list<TItem>
     */
    #[ExposeInTemplate('flat_items')]
    public function getFlatItems(): array
    {
        return $this->itemTree->getFlatItems();
    }

    /**
     * @return list<TItem|array{label: string, items: list<TItem>}>
     */
    #[ExposeInTemplate('source_entries')]
    public function getSourceEntries(): array
    {
        return $this->itemTree->getSourceEntries();
    }

    /**
     * @return list<string>
     */
    #[ExposeInTemplate('selected_ids')]
    public function getSelectedIds(): array
    {
        return array_column($this->getSelectedItems(), 'id');
    }

    #[ExposeInTemplate('is_empty')]
    public function isEmpty(): bool
    {
        return $this->getSelectedItems() === [];
    }

    #[ExposeInTemplate('is_search_visible')]
    public function isSearchVisible(): bool
    {
        return count($this->getFlatItems()) > $this->maxVisibleItems;
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('name')->required()->allowedTypes('string');
        $resolver->define('items')->default([])->allowedTypes('array')->normalize(
            static fn (mixed $options, array $items): ItemTree => new ItemTree($items)
        );
        $resolver->define('disabled')->default(false)->allowedTypes('bool');
        $resolver->define('error')->default(false)->allowedTypes('bool');
        $resolver->define('size')->default('medium')->allowedTypes('string')->allowedValues('medium', 'small');
        $resolver->define('placeholder')->default(null)->allowedTypes('null', 'string');
        $resolver->define('maxVisibleItems')->default(10)->allowedTypes('int');
        $resolver->define('source')->default(null)->allowedTypes('null', 'string', Markup::class);
        $resolver->define('sourceAttributes')->default([])->allowedTypes('array');
    }
}
