<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;

#[AsTwigComponent('ibexa:helper_text')]
final class HelperText extends AbstractComponent
{
    public string $type;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('type')->default('default')->allowedTypes('string')->allowedValues('default', 'error');
    }
}
