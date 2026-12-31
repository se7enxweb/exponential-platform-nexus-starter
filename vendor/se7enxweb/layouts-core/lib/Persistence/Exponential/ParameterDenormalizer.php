<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Parameters\ParameterDefinition;
use Netgen\Layouts\Parameters\ParameterDefinitionCollectionInterface;
use Netgen\Layouts\Parameters\ParameterType;
use Netgen\Layouts\Parameters\Value\LinkType;

use function array_key_exists;
use function count;
use function in_array;
use function is_array;
use function is_bool;
use function is_scalar;
use function mb_trim;
use function preg_replace;
use function sprintf;

/**
 * Converts the parameter values of the platform to the strings which Exponential Layouts stores for blocks. It is the
 * reverse of ParameterNormalizer, for those parameter types which have the same meaning in both.
 *
 * @internal
 */
final class ParameterDenormalizer
{
    /**
     * Identifiers of parameter types whose value is stored as it is.
     */
    private const array SCALAR_TYPES = [
        'choice',
        'email',
        'html',
        'ibexa_content',
        'ibexa_location',
        'identifier',
        'integer',
        'number',
        'range',
        'text',
        'text_line',
        'url',
    ];

    public function __construct(
        private ParameterNormalizer $parameterNormalizer,
    ) {}

    /**
     * Returns if the value differs from the stored one.
     *
     * The forms send the values of all parameters, and some of the types return a value which differs from the stored
     * one even if nobody touched it (e.g. cleaned up HTML). Such value is not a change.
     */
    public function isChanged(ParameterDefinitionCollectionInterface $definitions, string $name, mixed $value, mixed $storedValue): bool
    {
        if ($this->isSame($value, $storedValue)) {
            return false;
        }

        $definition = $this->parameterNormalizer->flatten($definitions)[$name] ?? null;
        if ($definition === null) {
            return true;
        }

        if ($this->isBoolean($definition)) {
            return (bool) $value !== (bool) $storedValue;
        }

        $type = $definition->type;

        return !$this->isSame($value, $type->toHash($definition, $type->fromHash($definition, $storedValue)));
    }

    /**
     * Returns if Exponential does not make a difference between the values, as it stores all of them as strings.
     */
    public function isSame(mixed $value1, mixed $value2): bool
    {
        if ($this->isEmpty($value1) || $this->isEmpty($value2)) {
            return $this->isEmpty($value1) && $this->isEmpty($value2);
        }

        if (is_array($value1) && is_array($value2)) {
            foreach ($value1 as $key => $value) {
                if (!array_key_exists($key, $value2) || !$this->isSame($value, $value2[$key])) {
                    return false;
                }
            }

            return count($value1) === count($value2);
        }

        if (is_bool($value1) || is_bool($value2)) {
            return $value1 === $value2;
        }

        return is_scalar($value1) && is_scalar($value2) && (string) $value1 === (string) $value2;
    }

    public function isTranslatable(ParameterDefinitionCollectionInterface $definitions, string $name): bool
    {
        $definition = $this->parameterNormalizer->flatten($definitions)[$name] ?? null;

        return $definition !== null && $definition->isTranslatable;
    }

    /**
     * Returns the values to store by the name under which they are stored.
     *
     * @param array<string, mixed> $values
     *
     * @throws \Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException If any of the values cannot be stored
     *
     * @return array<string, string>
     */
    public function denormalize(ParameterDefinitionCollectionInterface $definitions, array $values): array
    {
        $flatDefinitions = $this->parameterNormalizer->flatten($definitions);

        $parameters = [];
        foreach ($values as $name => $value) {
            if (!isset($flatDefinitions[$name])) {
                throw ReadOnlyStorageException::cannotStore(sprintf('the block does not have the "%s" parameter', $name));
            }

            $parameters += $this->denormalizeValue($flatDefinitions[$name], $value);
        }

        return $parameters;
    }

    /**
     * @return array<string, string>
     */
    private function denormalizeValue(ParameterDefinition $definition, mixed $value): array
    {
        $name = $definition->name;
        $type = $definition->type;

        if ($this->isBoolean($definition)) {
            return [$name => (bool) $value ? '1' : '0'];
        }

        if ($type instanceof ParameterType\LinkType && ($value === null || is_array($value))) {
            return $this->denormalizeLink($name, $value ?? []);
        }

        if (in_array($type::getIdentifier(), self::SCALAR_TYPES, true) && ($value === null || (is_scalar($value) && !is_bool($value)))) {
            return [$name => (string) $value];
        }

        throw ReadOnlyStorageException::cannotStore(
            sprintf('"%s" is a parameter of the "%s" type or has a list of values, which cannot be changed here yet', $name, $type::getIdentifier()),
        );
    }

    /**
     * Exponential stores the parts of the link in parameters whose names start with the name of the link.
     *
     * @param array<string, mixed> $link
     *
     * @return array<string, string>
     */
    private function denormalizeLink(string $name, array $link): array
    {
        $type = (string) ($link['link_type'] ?? '');
        $address = mb_trim((string) ($link['link'] ?? ''));

        if ($type === LinkType::Internal->value) {
            // The ID in "ibexa-location" is the one of the installation where the layout was made
            $address = (string) preg_replace('#^ibexa-?location://#i', 'ezlocation://', $address);
        } elseif ($type === LinkType::RelativeUrl->value) {
            $type = LinkType::Internal->value;
        }

        return [
            $name => $address,
            $name . ':link_type' => $address !== '' ? $type : '',
            $name . ':link_suffix' => (string) ($link['link_suffix'] ?? ''),
            $name . ':new_window' => (bool) ($link['new_window'] ?? false) ? '1' : '0',
        ];
    }

    private function isBoolean(ParameterDefinition $definition): bool
    {
        $type = $definition->type;

        return $type instanceof ParameterType\BooleanType || $type instanceof ParameterType\Compound\BooleanType;
    }

    private function isEmpty(mixed $value): bool
    {
        if (is_array($value)) {
            // A link without the address
            return $value === [] || (isset($value['link_type'], $value['link']) && $this->isEmpty($value['link']));
        }

        return $value === null || (is_scalar($value) && !is_bool($value) && mb_trim((string) $value) === '');
    }
}
