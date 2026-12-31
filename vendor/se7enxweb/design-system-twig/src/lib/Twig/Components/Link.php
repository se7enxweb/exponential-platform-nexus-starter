<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;

#[AsTwigComponent('ibexa:link')]
final class Link extends AbstractButton
{
    public string $href;

    public string $variant;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver->define('href')->required()->allowedTypes('string');
        $resolver->define('variant')->default('text')->allowedTypes('string')->allowedValues('text', 'button');
        $resolver->setDefault('type', 'tertiary');
    }
}
