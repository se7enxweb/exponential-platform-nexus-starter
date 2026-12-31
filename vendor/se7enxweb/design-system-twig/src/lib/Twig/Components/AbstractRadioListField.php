<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Symfony\Component\OptionsResolver\OptionsResolver;

/**
 * A list of which one item can be chosen.
 */
abstract class AbstractRadioListField extends AbstractListField
{
    public ?string $value;

    protected function isChecked(string $value): bool
    {
        return $value === $this->value;
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver->define('value')->default(null)->allowedTypes('null', 'string');
    }
}
