<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use InvalidArgumentException;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Symfony\UX\TwigComponent\Attribute\ExposeInTemplate;

#[AsTwigComponent('ibexa:overflow_list')]
final class OverflowList extends AbstractComponent
{
    /** @var list<array<string, mixed>> */
    public array $items;

    /** @var list<string> */
    #[ExposeInTemplate('item_template_props')]
    public array $itemTemplateProps;

    /**
     * Gives the item for the pattern the script fills in: every property holds its own name in braces.
     *
     * @return array<string, string>
     */
    public function getItemPattern(): array
    {
        return array_combine(
            $this->itemTemplateProps,
            array_map(static fn (string $name): string => sprintf('{{ %s }}', $name), $this->itemTemplateProps)
        );
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('items')->default([])->allowedTypes('array[]')->normalize(
            static function (mixed $options, array $items): array {
                /** @var array<array<mixed>> $items */
                foreach ($items as $item) {
                    self::checkNames(array_keys($item));
                }

                return array_values($items);
            }
        );
        $resolver->define('itemTemplateProps')->default([])->allowedTypes('string[]')->normalize(
            static function (mixed $options, array $names): array {
                /** @var array<string> $names */
                self::checkNames($names);

                return array_values($names);
            }
        );
    }

    /**
     * @param array<int|string> $names
     */
    private static function checkNames(array $names): void
    {
        foreach ($names as $name) {
            if (preg_match('/^[a-z_]\w*$/iD', (string)$name) !== 1) {
                throw new InvalidArgumentException(sprintf(
                    'The name "%s" of an item property must consist of letters, digits and underscores and must not start with a digit.',
                    $name
                ));
            }
        }
    }
}
