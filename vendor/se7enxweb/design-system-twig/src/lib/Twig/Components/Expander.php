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

#[AsTwigComponent('ibexa:expander')]
final class Expander extends AbstractComponent
{
    public const array TYPES = ['caret', 'chevron'];

    public string $type;

    #[ExposeInTemplate('is_expanded')]
    public bool $isExpanded;

    #[ExposeInTemplate('expand_label')]
    public string $expandLabel;

    #[ExposeInTemplate('collapse_label')]
    public string $collapseLabel;

    #[ExposeInTemplate('has_icon')]
    public bool $hasIcon;

    #[ExposeInTemplate('has_label')]
    public bool $hasLabel;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('type')->required()->allowedTypes('string')->allowedValues(...self::TYPES);
        $resolver->define('isExpanded')->default(false)->allowedTypes('bool');
        $resolver->define('expandLabel')->default('')->allowedTypes('string');
        $resolver->define('collapseLabel')->default('')->allowedTypes('string');
        $resolver->define('hasIcon')->default(true)->allowedTypes('bool');
        $resolver->define('hasLabel')->default(true)->allowedTypes('bool');
    }
}
