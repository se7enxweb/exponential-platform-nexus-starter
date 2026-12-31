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

#[AsTwigComponent('ibexa:tabs')]
final class Tabs extends AbstractComponent
{
    #[ExposeInTemplate('list_class')]
    public string $listClass;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('listClass')->default('')->allowedTypes('string');
    }
}
