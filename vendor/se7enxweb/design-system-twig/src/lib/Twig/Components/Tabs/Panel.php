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

#[AsTwigComponent('ibexa:tabs:panel')]
final class Panel extends AbstractComponent
{
    public string $id;

    #[ExposeInTemplate('labelled_by')]
    public string $labelledBy;

    #[ExposeInTemplate('is_selected')]
    public bool $isSelected;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('id')->required()->allowedTypes('string')->allowedValues(self::isNotBlank(...));
        $resolver->define('labelledBy')->default('')->allowedTypes('string');
        $resolver->define('isSelected')->default(false)->allowedTypes('bool');
    }
}
