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

#[AsTwigComponent('ibexa:button')]
final class Button extends AbstractButton
{
    #[ExposeInTemplate('html_type')]
    public string $htmlType;

    public string $icon_position;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver->define('htmlType')->default('button')->allowedTypes('string')->allowedValues('button', 'submit', 'reset');
        $resolver->define('icon_position')->default('start')->allowedTypes('string')->allowedValues('start', 'end');
    }
}
