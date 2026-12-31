<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;

#[AsTwigComponent('ibexa:label')]
final class Label extends AbstractComponent
{
    public bool $required;

    public bool $error;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('required')->default(false)->allowedTypes('bool');
        $resolver->define('error')->default(false)->allowedTypes('bool');
    }
}
