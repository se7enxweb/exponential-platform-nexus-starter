<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components\UI;

use Ibexa\DesignSystemTwig\Twig\Components\AbstractComponent;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;

#[AsTwigComponent('ibexa:ui:clear_button')]
final class ClearButton extends AbstractComponent
{
    public bool $disabled;

    public bool $send_form_after_clearing;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('disabled')->default(false)->allowedTypes('bool');
        $resolver->define('send_form_after_clearing')->default(false)->allowedTypes('bool');
    }
}
