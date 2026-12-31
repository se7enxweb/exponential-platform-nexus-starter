<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\ExposeInTemplate;

/**
 * A field with several choices.
 *
 * @phpstan-type TListItem array{
 *     id: string,
 *     label: string,
 *     value: string,
 *     disabled: bool,
 *     attributes: array<string, mixed>,
 *     label_attributes: array<string, mixed>,
 *     inputWrapperClassName: string,
 *     labelClassName: string,
 *     tileClass: string
 * }
 */
abstract class AbstractListField extends AbstractField
{
    public string $direction;

    /** @var list<TListItem> */
    public array $items;

    /** Connects the label with the group of inputs. */
    #[ExposeInTemplate('label_id')]
    public readonly string $labelId;

    public function __construct()
    {
        $this->labelId = 'ids-list-field-' . bin2hex(random_bytes(4));
    }

    abstract protected function isChecked(string $value): bool;

    /**
     * Gives the label and the properties of the component for each item.
     *
     * @return list<array{label: string, properties: array<string, mixed>}>
     */
    #[ExposeInTemplate('list_items')]
    public function getListItems(): array
    {
        return array_map(
            fn (array $item): array => ['label' => $item['label'], 'properties' => $this->getItemProperties($item)],
            $this->items
        );
    }

    #[ExposeInTemplate('label_properties')]
    public function getLabelProperties(): array
    {
        return ['id' => $this->labelId] + parent::getLabelProperties();
    }

    /**
     * @param TListItem $item
     *
     * @return array<string, mixed>
     */
    protected function getItemProperties(array $item): array
    {
        return [
            'id' => $item['id'],
            'name' => $this->name,
            'value' => $item['value'],
            'checked' => $this->isChecked($item['value']),
            'disabled' => $item['disabled'],
            'required' => $this->required,
            'inputWrapperClassName' => $item['inputWrapperClassName'],
            'labelClassName' => $item['labelClassName'],
            'inputAttributes' => $item['attributes'],
            'labelAttributes' => $item['label_attributes'],
        ];
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver
            ->define('direction')
            ->default('vertical')
            ->allowedTypes('string')
            ->allowedValues('vertical', 'horizontal');

        $itemResolver = self::createItemResolver();
        $resolver->define('items')->default([])->allowedTypes('array[]')->normalize(
            static function (mixed $options, array $items) use ($itemResolver): array {
                /** @var array<array<mixed>> $items */
                return array_map($itemResolver->resolve(...), array_values($items));
            }
        );
    }

    /**
     * An item may bring its own "name" and "required", but those of the list are used.
     */
    private static function createItemResolver(): OptionsResolver
    {
        $resolver = new OptionsResolver();
        $resolver->setDefined(['name', 'required']);
        $resolver->define('id')->required()->allowedTypes('string')->allowedValues(self::isNotBlank(...));
        $resolver->define('label')->required()->allowedTypes('string');
        $resolver->define('value')->required()->allowedTypes('string');
        $resolver->define('disabled')->default(false)->allowedTypes('bool');

        foreach (['attributes', 'label_attributes'] as $name) {
            $resolver->define($name)->default([])->allowedTypes('array');
        }

        foreach (['inputWrapperClassName', 'labelClassName', 'tileClass'] as $name) {
            $resolver->define($name)->default('')->allowedTypes('string');
        }

        return $resolver;
    }
}
