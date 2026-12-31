<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components\Checkbox;

use Ibexa\DesignSystemTwig\Twig\Components\AbstractListField;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;

#[AsTwigComponent('ibexa:checkbox:list_field')]
final class ListField extends AbstractListField
{
    /** @var array<string> */
    public array $value;

    protected function isChecked(string $value): bool
    {
        return in_array($value, $this->value, true);
    }

    /**
     * A browser would ask for every single checkbox of a required list, so only the label shows that state.
     */
    protected function getItemProperties(array $item): array
    {
        return ['required' => false] + parent::getItemProperties($item);
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver->define('value')->default([])->allowedTypes('string[]');
    }
}
