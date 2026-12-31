<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use Netgen\Layouts\Parameters\ParameterDefinition;
use Netgen\Layouts\Parameters\ParameterDefinitionCollectionInterface;
use Netgen\Layouts\Parameters\ParameterType;
use Netgen\Layouts\Parameters\Value\LinkType;

use function array_key_exists;
use function array_map;
use function in_array;
use function is_array;
use function is_bool;
use function is_callable;
use function is_numeric;
use function is_scalar;
use function is_string;
use function json_decode;
use function mb_ltrim;
use function mb_trim;
use function str_starts_with;

/**
 * Converts the parameter values stored by Exponential Layouts, which are strings in blocks, to the values which the
 * parameter types of the platform store.
 *
 * @internal
 */
final class ParameterNormalizer
{
    /**
     * Parameter types whose value is an ID or a list of values, by the identifier of the type, as they are not
     * a part of this package.
     */
    private const array ID_TYPES = ['ibexa_content', 'ibexa_location', 'integer', 'range'];

    public function __construct(
        private ReferenceResolver $referenceResolver,
    ) {}

    /**
     * Returns the values of all defined parameters. Parameters without a stored value get their default value.
     *
     * @param array<string, mixed> $values
     *
     * @return array<string, mixed>
     */
    public function normalize(ParameterDefinitionCollectionInterface $definitions, array $values): array
    {
        $normalizedValues = $this->normalizeStored($definitions, $values);

        foreach ($this->flatten($definitions) as $name => $definition) {
            if (!array_key_exists($name, $normalizedValues)) {
                $normalizedValues[$name] = $definition->type->toHash($definition, $definition->defaultValue);
            }
        }

        return $normalizedValues;
    }

    /**
     * Returns only those of the defined parameters which have a stored value.
     *
     * @param array<string, mixed> $values
     *
     * @return array<string, mixed>
     */
    public function normalizeStored(ParameterDefinitionCollectionInterface $definitions, array $values): array
    {
        $normalizedValues = [];

        foreach ($this->flatten($definitions) as $name => $definition) {
            if (array_key_exists($name, $values)) {
                $normalizedValues[$name] = $this->normalizeValue($definition, $values[$name], $values);
            }
        }

        return $normalizedValues;
    }

    /**
     * Returns the definitions of all parameters by their name, with those of nested parameters.
     *
     * @return array<string, \Netgen\Layouts\Parameters\ParameterDefinition>
     */
    public function flatten(ParameterDefinitionCollectionInterface $definitions): array
    {
        $flattened = [];

        foreach ($definitions->parameterDefinitions as $definition) {
            $flattened[$definition->name] = $definition;

            if ($definition->isCompound) {
                $flattened += $this->flatten($definition);
            }
        }

        return $flattened;
    }

    /**
     * @param array<string, mixed> $values
     */
    private function normalizeValue(ParameterDefinition $definition, mixed $value, array $values): mixed
    {
        $type = $definition->type;

        if ($type instanceof ParameterType\BooleanType || $type instanceof ParameterType\Compound\BooleanType) {
            return is_scalar($value) && !in_array($value, ['', '0', 'false'], true) && (bool) $value;
        }

        if ($type instanceof ParameterType\LinkType) {
            return $this->normalizeLink($value, $values, $definition->name);
        }

        if ($type instanceof ParameterType\ChoiceType) {
            return $this->normalizeChoice($definition, $value);
        }

        if (is_string($value) && mb_trim($value) === '') {
            return null;
        }

        if ($type instanceof ParameterType\ItemLinkType) {
            $locationId = is_scalar($value) ? $this->referenceResolver->resolveLocationLink(mb_trim((string) $value)) : null;

            return $locationId !== null ? ($locationId > 0 ? 'ibexa-location://' . $locationId : null) : $value;
        }

        if ($type instanceof ParameterType\NumberType) {
            return is_numeric($value) ? $value + 0 : null;
        }

        if (in_array($type::getIdentifier(), self::ID_TYPES, true)) {
            return is_numeric($value) ? (int) $value : null;
        }

        if ($type instanceof ParameterType\DateTimeType || $definition->hasOption('multiple')) {
            return $this->decodeList($value);
        }

        return $value;
    }

    private function normalizeChoice(ParameterDefinition $definition, mixed $value): mixed
    {
        if ($definition->getOption('multiple') === true) {
            $value = $this->decodeList($value);
        }

        $options = $definition->getOption('options');
        if (!is_array($options) || is_callable($options)) {
            return $value === '' ? null : $value;
        }

        // The options keep their type, as the templates compare them strictly
        $normalize = static function ($item) use ($options) {
            foreach ($options as $option) {
                if (is_scalar($item) && is_scalar($option) && !is_bool($option) && (string) $option === (string) $item) {
                    return $option;
                }
            }

            return $item === '' ? null : $item;
        };

        if (is_array($value)) {
            return array_map($normalize, $value);
        }

        $value = $normalize($value);

        // The templates of the platform expect one of the options, e.g. to find the template for the number of columns
        return $definition->isRequired && !in_array($value, $options, true) ?
            $definition->type->toHash($definition, $definition->defaultValue) :
            $value;
    }

    /**
     * @return mixed[]|null
     */
    private function decodeList(mixed $value): ?array
    {
        if (is_array($value) || $value === null || $value === '') {
            return is_array($value) ? $value : null;
        }

        $decodedValue = is_string($value) ? json_decode($value, true) : null;

        return is_array($decodedValue) ? $decodedValue : [$value];
    }

    /**
     * The link is either an array in JSON format or only the address, with other parts of the link in parameters
     * whose names start with the name of the link.
     *
     * @param array<string, mixed> $values
     *
     * @return array<string, mixed>|null
     */
    private function normalizeLink(mixed $value, array $values, string $name): ?array
    {
        $link = is_array($value) ? $value : json_decode((string) $value, true);
        if (!is_array($link)) {
            $link = ['link' => $value];
        }

        $address = mb_trim((string) ($link['link'] ?? ''));
        if ($address === '') {
            return null;
        }

        $type = (string) ($values[$name . ':link_type'] ?? '');
        $type = $type !== '' ? $type : (string) ($link['link_type'] ?? '');
        $suffix = (string) ($values[$name . ':link_suffix'] ?? '');
        $suffix = $suffix !== '' ? $suffix : (string) ($link['link_suffix'] ?? '');

        $locationId = in_array($type, ['', LinkType::Internal->value], true) ?
            $this->referenceResolver->resolveLocationLink($address) :
            null;

        if ($locationId !== null) {
            if ($locationId === 0) {
                return null;
            }

            $type = LinkType::Internal->value;
            $address = 'ibexa-location://' . $locationId;
        } elseif ($type === LinkType::Internal->value) {
            // An internal link in Exponential is an address relative to the site
            $type = LinkType::RelativeUrl->value;
            $address = '/' . mb_ltrim($address, '/');
        } elseif ($type === '') {
            $type = str_starts_with($address, '/') ? LinkType::RelativeUrl->value : LinkType::Url->value;
        }

        return [
            'link_type' => $type,
            'link' => $address,
            'link_suffix' => $suffix,
            'new_window' => (string) ($values[$name . ':new_window'] ?? '') === '1' || (bool) ($link['new_window'] ?? false),
        ];
    }
}
