<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components\AltRadio;

use Ibexa\DesignSystemTwig\Twig\Components\AbstractChoiceInput;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Symfony\UX\TwigComponent\Attribute\ExposeInTemplate;

/**
 * A radio button that looks like a tile.
 */
#[AsTwigComponent('ibexa:alt_radio:input')]
final class Input extends AbstractChoiceInput
{
    public string $label;

    #[ExposeInTemplate('tile_class')]
    public string $tileClass;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver->define('label')->required()->allowedTypes('string');
        $resolver->define('tileClass')->default('')->allowedTypes('string');
    }
}
