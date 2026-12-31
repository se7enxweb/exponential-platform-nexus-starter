<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\ExposeInTemplate;

/**
 * An input that is either on or off.
 */
abstract class AbstractChoiceInput extends AbstractComponent
{
    public ?string $name;

    public ?string $value;

    public bool $checked;

    public bool $disabled;

    public bool $error;

    public bool $required;

    public string $size;

    #[ExposeInTemplate('input_class')]
    public string $inputClass;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('name')->default(null)->allowedTypes('null', 'string')->allowedValues(self::isNotBlank(...));
        $resolver->define('value')->default(null)->allowedTypes('null', 'string');
        $resolver->define('size')->default('medium')->allowedTypes('string')->allowedValues('medium', 'small');
        $resolver->define('inputClass')->default('')->allowedTypes('string');

        foreach (['checked', 'disabled', 'error', 'required'] as $state) {
            $resolver->define($state)->default(false)->allowedTypes('bool');
        }
    }
}
