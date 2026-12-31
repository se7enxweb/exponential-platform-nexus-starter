<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;

#[AsTwigComponent('ibexa:choice_input_label')]
final class ChoiceInputLabel extends AbstractComponent
{
    public string $for;

    public string $content;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('for')->required()->allowedTypes('string')->allowedValues(self::isNotBlank(...));
        $resolver->define('content')->default('')->allowedTypes('string');
    }
}
