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
 * A button that opens a list of filters and shows how many of them are chosen.
 */
#[AsTwigComponent('ibexa:filter_dropdown')]
final class FilterDropdown extends AbstractMultiDropdown
{
    public const string TYPE_DEFAULT = 'default';

    public const string TYPE_DASHBOARD = 'dashboard';

    public const string TYPE_MORE_FILTERS = 'more-filters';

    public const string TYPE_MORE_FILTERS_SMALL = 'more-filters-small';

    public const string SUMMARY_NONE = 'none';

    public const string SUMMARY_COUNT = 'count';

    public const string SUMMARY_LABEL = 'label';

    public string $label;

    public string $type;

    public bool $hasSearch;

    /**
     * Tells what the button shows about the choice.
     */
    #[ExposeInTemplate('summary')]
    public function getSummary(): string
    {
        return match (true) {
            $this->isEmpty() => self::SUMMARY_NONE,
            $this->type === self::TYPE_DASHBOARD && count($this->getSelectedItems()) === 1 => self::SUMMARY_LABEL,
            default => self::SUMMARY_COUNT,
        };
    }

    #[ExposeInTemplate('is_search_visible')]
    public function isSearchVisible(): bool
    {
        return $this->hasSearch;
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        parent::defineProperties($resolver);

        $resolver->define('label')->required()->allowedTypes('string');
        $resolver->define('hasSearch')->default(true)->allowedTypes('bool');
        $resolver->define('type')->default(self::TYPE_DEFAULT)->allowedTypes('string')->allowedValues(
            self::TYPE_DEFAULT,
            self::TYPE_DASHBOARD,
            self::TYPE_MORE_FILTERS,
            self::TYPE_MORE_FILTERS_SMALL
        );
        $resolver->setAllowedValues('disabled', false);
    }
}
