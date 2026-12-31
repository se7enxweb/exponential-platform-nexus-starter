<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components\Tabs;

use Ibexa\DesignSystemTwig\Twig\Components\AbstractComponent;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Symfony\UX\TwigComponent\Attribute\ExposeInTemplate;

#[AsTwigComponent('ibexa:tabs:tab')]
final class Tab extends AbstractComponent
{
    public string|\Stringable $label;

    public string $href;

    #[ExposeInTemplate('panel_id')]
    public string $panelId;

    #[ExposeInTemplate('item_class')]
    public string $itemClass;

    #[ExposeInTemplate('is_selected')]
    public bool $isSelected;

    #[ExposeInTemplate('has_error')]
    public bool $hasError;

    #[ExposeInTemplate('is_disabled')]
    public bool $isDisabled;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('label')->default('')->allowedTypes('string', \Stringable::class);
        $resolver->define('href')->default('')->allowedTypes('string');
        $resolver->define('panelId')->default('')->allowedTypes('string');
        $resolver->define('itemClass')->default('')->allowedTypes('string');
        $resolver->define('isSelected')->default(false)->allowedTypes('bool');
        $resolver->define('hasError')->default(false)->allowedTypes('bool');
        $resolver->define('isDisabled')->default(false)->allowedTypes('bool');
    }
}
