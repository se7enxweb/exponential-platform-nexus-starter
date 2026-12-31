<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components\AltRadio;

use Ibexa\DesignSystemTwig\Twig\Components\AbstractRadioListField;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;

#[AsTwigComponent('ibexa:alt_radio:list_field')]
final class ListField extends AbstractRadioListField
{
    /**
     * A tile contains its label, so there is nothing that could get the settings for a separate label.
     */
    protected function getItemProperties(array $item): array
    {
        return [
            'id' => $item['id'],
            'name' => $this->name,
            'value' => $item['value'],
            'label' => $item['label'],
            'checked' => $this->isChecked($item['value']),
            'disabled' => $item['disabled'],
            'required' => $this->required,
            'tileClass' => $item['tileClass'],
        ] + $item['attributes'];
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver->setDefault('direction', 'horizontal');
    }
}
