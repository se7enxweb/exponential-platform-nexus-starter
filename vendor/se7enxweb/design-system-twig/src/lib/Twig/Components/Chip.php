<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Symfony\UX\TwigComponent\Attribute\ExposeInTemplate;

#[AsTwigComponent('ibexa:chip')]
final class Chip extends AbstractComponent
{
    public bool $error;

    public bool $disabled;

    #[ExposeInTemplate('is_deletable')]
    public bool $isDeletable;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('error')->default(false)->allowedTypes('bool');
        $resolver->define('disabled')->default(false)->allowedTypes('bool');
        $resolver->define('isDeletable')->default(true)->allowedTypes('bool');
    }
}
