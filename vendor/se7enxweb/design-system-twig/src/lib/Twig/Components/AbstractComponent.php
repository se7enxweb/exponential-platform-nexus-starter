<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\PreMount;

/**
 * Checks the properties a template passes to a component and fills in the defaults.
 *
 * Everything the component does not define stays untouched and becomes an HTML attribute.
 */
abstract class AbstractComponent
{
    /** @var array<class-string<self>, OptionsResolver> */
    private static array $resolvers = [];

    /**
     * Defines the properties of the component. The definition is made once for all instances of the class.
     */
    abstract protected function defineProperties(OptionsResolver $resolver): void;

    /**
     * @param array<string, mixed> $data
     *
     * @return array<string, mixed>
     */
    #[PreMount]
    final public function resolveProperties(array $data): array
    {
        /** @var array<string, mixed> $properties */
        $properties = $this->getResolver()->resolve($data);

        return $properties + $data;
    }

    /**
     * Gives the text a reader sees in a piece of HTML.
     */
    final public function toPlainText(string|\Stringable $html): string
    {
        return trim(html_entity_decode(strip_tags((string)$html), ENT_QUOTES | ENT_HTML5));
    }

    final protected static function isNotBlank(?string $value): bool
    {
        return $value === null || trim($value) !== '';
    }

    private function getResolver(): OptionsResolver
    {
        if (!isset(self::$resolvers[static::class])) {
            $resolver = new OptionsResolver();
            $resolver->setIgnoreUndefined();
            $this->defineProperties($resolver);
            self::$resolvers[static::class] = $resolver;
        }

        return self::$resolvers[static::class];
    }
}
