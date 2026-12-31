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

/**
 * A round mark with a number or a very short text. It becomes wider if the content does not fit into the circle.
 */
#[AsTwigComponent('ibexa:badge')]
final class Badge extends AbstractComponent
{
    /** The first number that does not fit, for each size. */
    private const array STRETCHED_FROM_NUMBER = ['medium' => 100, 'small' => 10];

    /** The first length of a text that does not fit, for each size. */
    private const array STRETCHED_FROM_LENGTH = ['medium' => 3, 'small' => 2];

    public string|int $value;

    public string $variant;

    public string $size;

    #[ExposeInTemplate('max_value')]
    public int $maxValue;

    #[ExposeInTemplate('formatted_value')]
    public function getFormattedValue(): string
    {
        return $this->variant === 'number' && (int)$this->value > $this->maxValue
            ? $this->maxValue . '+'
            : (string)$this->value;
    }

    #[ExposeInTemplate('is_stretched')]
    public function isStretched(): bool
    {
        return $this->variant === 'number'
            ? (int)$this->value >= self::STRETCHED_FROM_NUMBER[$this->size]
            : mb_strlen((string)$this->value) >= self::STRETCHED_FROM_LENGTH[$this->size];
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('value')->required()->allowedTypes('string', 'int');
        $resolver->define('variant')->default('string')->allowedTypes('string')->allowedValues('string', 'number');
        $resolver->define('size')->default('medium')->allowedTypes('string')->allowedValues('medium', 'small');
        $resolver->define('maxValue')->default(99)->allowedTypes('int');
    }
}
