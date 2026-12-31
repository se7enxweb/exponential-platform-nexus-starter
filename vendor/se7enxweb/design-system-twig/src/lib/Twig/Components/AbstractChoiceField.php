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
 * An input that is either on or off, with its label behind it.
 */
abstract class AbstractChoiceField extends AbstractChoiceInput
{
    public string $id;

    #[ExposeInTemplate('input_wrapper_class')]
    public string $inputWrapperClassName;

    #[ExposeInTemplate('label_class')]
    public string $labelClassName;

    /** @var array<string, mixed> */
    #[ExposeInTemplate('input_attributes')]
    public array $inputAttributes;

    /** @var array<string, mixed> */
    #[ExposeInTemplate('label_attributes')]
    public array $labelAttributes;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver->define('id')->required()->allowedTypes('string')->allowedValues(self::isNotBlank(...));
        $resolver->define('inputWrapperClassName')->default('')->allowedTypes('string');
        $resolver->define('labelClassName')->default('')->allowedTypes('string');
        $resolver->define('inputAttributes')->default([])->allowedTypes('array');
        $resolver->define('labelAttributes')->default([])->allowedTypes('array');
    }
}
