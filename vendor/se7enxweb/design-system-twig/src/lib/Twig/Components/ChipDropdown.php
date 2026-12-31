<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;

/**
 * A small dropdown for toolbars. It has a search field only if not all items are visible at once.
 */
#[AsTwigComponent('ibexa:chip_dropdown')]
final class ChipDropdown extends AbstractSingleDropdown
{
    public string $label;

    public string $icon;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver->define('label')->default('')->allowedTypes('string');
        $resolver->define('icon')->default('')->allowedTypes('string');
    }
}
