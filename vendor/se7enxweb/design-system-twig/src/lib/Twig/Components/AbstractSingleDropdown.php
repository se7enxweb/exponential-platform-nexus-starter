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
 * A dropdown of which one item can be chosen.
 */
abstract class AbstractSingleDropdown extends AbstractDropdown
{
    public string $value;

    /**
     * An empty value stands for the first item, like in a select element.
     */
    public function getSelectedItems(): array
    {
        foreach ($this->getFlatItems() as $item) {
            if ($this->value === '' || $item['id'] === $this->value) {
                return [$item];
            }
        }

        return [];
    }

    #[ExposeInTemplate('selected_label')]
    public function getSelectedLabel(): string
    {
        return $this->getSelectedItems()[0]['label'] ?? '';
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver->define('value')->default('')->allowedTypes('string');
    }
}
