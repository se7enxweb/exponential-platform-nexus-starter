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
 * A form control together with its label and its helper text.
 */
abstract class AbstractField extends AbstractComponent
{
    public string $name;

    public bool $required;

    /** @var array<string, mixed> */
    public array $labelExtra;

    /** @var array<string, mixed> */
    public array $helperTextExtra;

    /**
     * @return array<string, mixed>
     */
    #[ExposeInTemplate('label_properties')]
    public function getLabelProperties(): array
    {
        return ['required' => $this->required] + $this->labelExtra;
    }

    /**
     * @return array<string, mixed>
     */
    #[ExposeInTemplate('helper_text_properties')]
    public function getHelperTextProperties(): array
    {
        return $this->helperTextExtra;
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('name')->required()->allowedTypes('string')->allowedValues(self::isNotBlank(...));
        $resolver->define('required')->default(false)->allowedTypes('bool');
        $resolver->define('helperTextExtra')->default([])->allowedTypes('array');

        self::defineExtra($resolver, 'labelExtra', 'for', 'required');
    }

    /**
     * Defines properties for an inner component. What the field sets itself is refused.
     */
    final protected static function defineExtra(OptionsResolver $resolver, string $name, string ...$refusedKeys): void
    {
        $resolver
            ->define($name)
            ->default([])
            ->allowedTypes('array')
            ->allowedValues(static fn (array $extra): bool => array_intersect($refusedKeys, array_keys($extra)) === [])
            ->info(sprintf('"%s" belong to the field itself.', implode('", "', $refusedKeys)));
    }
}
