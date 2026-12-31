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
 * A dropdown of which any number of items can be chosen.
 */
abstract class AbstractMultiDropdown extends AbstractDropdown
{
    /** @var list<string> */
    public array $value;

    #[ExposeInTemplate('selected_items')]
    public function getSelectedItems(): array
    {
        return array_values(array_filter(
            $this->getFlatItems(),
            fn (array $item): bool => in_array($item['id'], $this->value, true)
        ));
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver
            ->define('value')
            ->default([])
            ->allowedTypes('array')
            ->allowedValues(static fn (array $ids): bool => array_all(
                $ids,
                static fn (mixed $id): bool => is_string($id) || is_int($id)
            ))
            ->normalize(
                static function (mixed $options, array $ids): array {
                    /** @var array<int|string> $ids */
                    return array_map(strval(...), array_values($ids));
                }
            );
    }
}
