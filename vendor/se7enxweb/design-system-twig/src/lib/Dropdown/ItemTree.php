<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Dropdown;

use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;

/**
 * The checked items and groups of a dropdown.
 *
 * @phpstan-type TItem array{id: string, label: string}
 * @phpstan-type TGroup array{id: string, label: string, items: list<array<string, mixed>>}
 */
final class ItemTree
{
    /** @var list<TItem|TGroup> */
    private readonly array $entries;

    /** @var list<TItem> */
    private array $flatItems = [];

    /** @var array<string, true> */
    private array $itemIds = [];

    /** @var array<string, true> */
    private array $groupIds = [];

    /**
     * @param array<mixed> $entries
     *
     * @throws \Symfony\Component\OptionsResolver\Exception\InvalidOptionsException
     */
    public function __construct(array $entries)
    {
        $this->entries = $this->readEntries($entries, 'items');
    }

    /**
     * @return list<TItem|TGroup>
     */
    public function getEntries(): array
    {
        return $this->entries;
    }

    /**
     * @return list<TItem>
     */
    public function getFlatItems(): array
    {
        return $this->flatItems;
    }

    /**
     * Gives the options of a select element, which knows only one level of groups.
     *
     * @return list<TItem|array{label: string, items: list<TItem>}>
     */
    public function getSourceEntries(): array
    {
        return array_map(
            static fn (array $entry): array => isset($entry['items'])
                ? ['label' => $entry['label'], 'items' => self::flatten($entry['items'])]
                : $entry,
            $this->entries
        );
    }

    /**
     * @param list<array<string, mixed>> $entries
     *
     * @return list<TItem>
     */
    private static function flatten(array $entries): array
    {
        $items = [];

        foreach ($entries as $entry) {
            /** @var TItem|TGroup $entry */
            array_push($items, ...(isset($entry['items']) ? self::flatten($entry['items']) : [$entry]));
        }

        return $items;
    }

    /**
     * @param array<mixed> $entries
     *
     * @return list<TItem|TGroup>
     */
    private function readEntries(array $entries, string $path): array
    {
        $result = [];

        foreach (array_values($entries) as $index => $entry) {
            $entryPath = sprintf('%s[%d]', $path, $index);

            if (!is_array($entry)) {
                throw new InvalidOptionsException(sprintf(
                    'The dropdown entry "%s" must be an array, "%s" given.',
                    $entryPath,
                    get_debug_type($entry)
                ));
            }

            $label = $this->readText($entry, 'label', $entryPath, false);

            if (!array_key_exists('items', $entry)) {
                $result[] = $this->flatItems[] = [
                    'id' => $this->readUniqueId($entry, $entryPath, $this->itemIds),
                    'label' => $label,
                ];

                continue;
            }

            if (!is_array($entry['items'])) {
                throw new InvalidOptionsException(sprintf('The "items" of the dropdown entry "%s" must be an array.', $entryPath));
            }

            $items = $this->readEntries($entry['items'], $entryPath . '.items');
            $id = isset($entry['id']) ? $this->readUniqueId($entry, $entryPath, $this->groupIds) : $entryPath;

            if ($items !== []) {
                $result[] = ['id' => $id, 'label' => $label, 'items' => $items];
            }
        }

        return $result;
    }

    /**
     * @param array<mixed> $entry
     * @param array<string, true> $knownIds
     */
    private function readUniqueId(array $entry, string $path, array &$knownIds): string
    {
        $id = $this->readText($entry, 'id', $path, true);

        if (isset($knownIds[$id])) {
            throw new InvalidOptionsException(sprintf('The id "%s" of the dropdown entry "%s" is used twice.', $id, $path));
        }

        $knownIds[$id] = true;

        return $id;
    }

    /**
     * @param array<mixed> $entry
     */
    private function readText(array $entry, string $key, string $path, bool $isIntegerAllowed): string
    {
        $value = $entry[$key] ?? null;

        if (is_string($value) || ($isIntegerAllowed && is_int($value))) {
            return (string)$value;
        }

        throw new InvalidOptionsException(sprintf(
            'The dropdown entry "%s" needs a "%s" of type %s, "%s" given.',
            $path,
            $key,
            $isIntegerAllowed ? 'string or int' : 'string',
            get_debug_type($value)
        ));
    }
}
