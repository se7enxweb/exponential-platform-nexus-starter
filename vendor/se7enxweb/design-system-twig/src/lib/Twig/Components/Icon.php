<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\OptionsResolver\Exception\MissingOptionsException;
use Symfony\Component\OptionsResolver\Options;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;

#[AsTwigComponent('ibexa:icon')]
final class Icon extends AbstractComponent
{
    private const array SIZES = [
        'tiny',
        'tiny-small',
        'small',
        'small-medium',
        'medium',
        'medium-large',
        'large',
        'extra-large',
        'large-huge',
        'huge',
    ];

    public ?string $name;

    public ?string $path;

    public string $size;

    public function __construct(
        #[Autowire(param: 'ibexa.design_system_twig.icon_sprite')]
        private readonly string $sprite
    ) {
    }

    public function getAddress(): string
    {
        return $this->path ?? sprintf('%s#%s', $this->sprite, $this->name);
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('name')->default(null)->allowedTypes('null', 'string');
        $resolver->define('size')->default('medium')->allowedTypes('string')->allowedValues(...self::SIZES);
        $resolver->define('path')->default(null)->allowedTypes('null', 'string')->normalize(
            static function (Options $options, ?string $path): ?string {
                if (trim((string)$path) !== '') {
                    return $path;
                }

                if (!is_string($options['name']) || trim($options['name']) === '') {
                    throw new MissingOptionsException('An icon needs a "name" or a "path".');
                }

                return null;
            }
        );
    }
}
