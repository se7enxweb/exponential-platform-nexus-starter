<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;
use Symfony\Component\OptionsResolver\Options;
use Symfony\Component\OptionsResolver\OptionsResolver;

/**
 * What a button and a link that looks like a button have in common.
 */
abstract class AbstractButton extends AbstractComponent
{
    private const array TYPES = ['primary', 'secondary', 'tertiary', 'secondary-alt', 'tertiary-alt'];

    private const array SIZES = ['medium', 'small', 'none'];

    public string $type;

    public string $size;

    public bool $disabled;

    public string $label;

    public string $icon;

    public string $icon_url;

    /** Accepted because templates pass it; the icon is always small. */
    public ?string $icon_size;

    /** Accepted because templates pass it; the content decides whether there is only an icon. */
    public bool|string|null $icon_only;

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('type')->default('primary')->allowedTypes('string')->allowedValues(...self::TYPES);
        $resolver->define('size')->default('medium')->allowedTypes('string')->allowedValues(...self::SIZES);
        $resolver->define('disabled')->default(false)->allowedTypes('bool');
        $resolver->define('label')->default('')->allowedTypes('string');
        $resolver->define('icon')->default('')->allowedTypes('string')->normalize(
            static function (Options $options, string $icon): string {
                if ($icon !== '' && $options['icon_url'] !== '') {
                    throw new InvalidOptionsException('The options "icon" and "icon_url" cannot be used together.');
                }

                return $icon;
            }
        );
        $resolver->define('icon_url')->default('')->allowedTypes('string');
        $resolver->define('icon_size')->default(null)->allowedTypes('null', 'string');
        $resolver->define('icon_only')->default(null)->allowedTypes('null', 'bool', 'string');
    }
}
