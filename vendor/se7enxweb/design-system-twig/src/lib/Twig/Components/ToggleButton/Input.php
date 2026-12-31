<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components\ToggleButton;

use Ibexa\DesignSystemTwig\Twig\Components\AbstractChoiceInput;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Uid\Uuid;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Symfony\UX\TwigComponent\Attribute\ExposeInTemplate;

#[AsTwigComponent('ibexa:toggle_button:input')]
final class Input extends AbstractChoiceInput
{
    public string $id;

    /** The template uses the translated text if there is none. */
    #[ExposeInTemplate('on_label')]
    public ?string $onLabel;

    #[ExposeInTemplate('off_label')]
    public ?string $offLabel;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver->define('id')->default(null)->allowedTypes('null', 'string')->normalize(
            static fn (mixed $options, ?string $id): string => $id ?? (string)Uuid::v4()
        );
        $resolver->define('onLabel')->default(null)->allowedTypes('null', 'string');
        $resolver->define('offLabel')->default(null)->allowedTypes('null', 'string');
    }
}
