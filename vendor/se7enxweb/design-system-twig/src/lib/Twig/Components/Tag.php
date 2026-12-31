<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;

#[AsTwigComponent('ibexa:tag')]
final class Tag extends AbstractComponent
{
    private const array GHOST_TYPES = ['success-ghost', 'error-ghost', 'neutral-ghost'];

    private const array TYPES = [
        'primary',
        'primary-alt',
        'info',
        'success',
        'warning',
        'error',
        'neutral',
        'icon-tag',
        ...self::GHOST_TYPES,
    ];

    public string $type;

    public string $size;

    public string $icon;

    public bool $isDark;

    public string $customTextColor;

    public string $customBackgroundColor;

    public string $customBorderColor;

    public function isGhost(): bool
    {
        return in_array($this->type, self::GHOST_TYPES, true);
    }

    public function hasCustomColors(): bool
    {
        return $this->customTextColor !== '' && $this->customBackgroundColor !== '';
    }

    public function getCustomStyle(): string
    {
        return sprintf(
            '--ids-tag-custom-text-color: %s; --ids-tag-custom-bg-color: %s; --ids-tag-custom-border-color: %s;',
            $this->customTextColor,
            $this->customBackgroundColor,
            $this->customBorderColor !== '' ? $this->customBorderColor : $this->customTextColor
        );
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('type')->default('primary')->allowedTypes('string')->allowedValues(...self::TYPES);
        $resolver->define('size')->default('medium')->allowedTypes('string')->allowedValues('medium', 'small');
        $resolver->define('icon')->default('')->allowedTypes('string');
        $resolver->define('isDark')->default(false)->allowedTypes('bool');

        foreach (['customTextColor', 'customBackgroundColor', 'customBorderColor'] as $color) {
            $resolver
                ->define($color)
                ->default('')
                ->allowedTypes('string')
                ->allowedValues(static fn (string $value): bool => strpbrk($value, ';{}') === false);
        }
    }
}
