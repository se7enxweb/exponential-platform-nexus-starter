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
 * A field with a single input.
 */
abstract class AbstractInputField extends AbstractField
{
    public string $id;

    public ?string $value;

    /** @var array<string, mixed> */
    public array $input;

    /**
     * @return array<string, mixed>
     */
    #[ExposeInTemplate('input_properties')]
    public function getInputProperties(): array
    {
        $value = $this->value === null ? [] : ['value' => $this->value];

        return ['id' => $this->id, 'name' => $this->name, 'required' => $this->required] + $value + $this->input;
    }

    #[ExposeInTemplate('label_properties')]
    public function getLabelProperties(): array
    {
        return ['for' => $this->id] + parent::getLabelProperties();
    }

    #[ExposeInTemplate('helper_text_properties')]
    public function getHelperTextProperties(): array
    {
        return parent::getHelperTextProperties() + ['id' => $this->id . '-helper-text'];
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver->define('value')->default(null)->allowedTypes('null', 'string');

        self::defineExtra($resolver, 'input', 'id', 'name', 'required', 'value');
    }
}
