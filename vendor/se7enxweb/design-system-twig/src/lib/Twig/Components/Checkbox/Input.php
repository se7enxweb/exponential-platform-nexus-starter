<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components\Checkbox;

use Ibexa\DesignSystemTwig\Twig\Components\AbstractChoiceInput;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;

#[AsTwigComponent('ibexa:checkbox:input')]
final class Input extends AbstractChoiceInput
{
    public bool $indeterminate;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver->define('indeterminate')->default(false)->allowedTypes('bool');
    }
}
