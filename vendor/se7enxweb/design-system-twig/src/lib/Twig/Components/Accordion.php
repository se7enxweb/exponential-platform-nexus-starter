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

#[AsTwigComponent('ibexa:accordion')]
final class Accordion extends AbstractComponent
{
    #[ExposeInTemplate('initially_expanded')]
    public bool $initiallyExpanded;

    #[ExposeInTemplate('expander_type')]
    public string $expanderType;

    #[ExposeInTemplate('expander_has_icon')]
    public bool $expanderHasIcon;

    #[ExposeInTemplate('expander_has_label')]
    public bool $expanderHasLabel;

    /** The template uses the translated text if there is none. */
    #[ExposeInTemplate('expander_expand_label')]
    public string $expanderExpandLabel;

    #[ExposeInTemplate('expander_collapse_label')]
    public string $expanderCollapseLabel;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('initiallyExpanded')->default(false)->allowedTypes('bool');
        $resolver->define('expanderType')->default('caret')->allowedTypes('string')->allowedValues(...Expander::TYPES);
        $resolver->define('expanderHasIcon')->default(true)->allowedTypes('bool');
        $resolver->define('expanderHasLabel')->default(true)->allowedTypes('bool');
        $resolver->define('expanderExpandLabel')->default('')->allowedTypes('string');
        $resolver->define('expanderCollapseLabel')->default('')->allowedTypes('string');
    }
}
