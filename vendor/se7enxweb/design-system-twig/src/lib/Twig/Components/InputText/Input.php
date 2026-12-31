<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components\InputText;

use Ibexa\DesignSystemTwig\Twig\Components\AbstractComponent;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Twig\Markup;

#[AsTwigComponent('ibexa:input_text:input')]
final class Input extends AbstractComponent
{
    private const array TYPES = ['text', 'password', 'email', 'number', 'tel', 'search', 'url'];

    public string $type;

    public string $size;

    public bool $disabled;

    public bool $error;

    public bool $required;

    public string $root_class;

    public bool $has_search_action;

    public string $search_button_type;

    public bool $send_form_after_clearing;

    /** HTML, printed as it is. */
    public string|Markup|null $actions_after;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('type')->default('text')->allowedTypes('string')->allowedValues(...self::TYPES);
        $resolver->define('size')->default('medium')->allowedTypes('string')->allowedValues('medium', 'small');
        $resolver->define('root_class')->default('')->allowedTypes('string');
        $resolver->define('search_button_type')->default('submit')->allowedTypes('string')->allowedValues('submit', 'button', 'reset');
        $resolver->define('actions_after')->default(null)->allowedTypes('null', 'string', Markup::class);

        foreach (['disabled', 'error', 'required', 'has_search_action', 'send_form_after_clearing'] as $state) {
            $resolver->define($state)->default(false)->allowedTypes('bool');
        }
    }
}
