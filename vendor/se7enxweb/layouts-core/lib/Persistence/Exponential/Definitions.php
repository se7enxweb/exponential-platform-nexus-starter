<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use Netgen\Layouts\Block\BlockDefinitionInterface;
use Netgen\Layouts\Collection\QueryType\QueryTypeInterface;
use Netgen\Layouts\Layout\Type\LayoutTypeInterface;
use Psr\Container\ContainerInterface;

/**
 * Gives access to the definitions registered in the application.
 *
 * The registries are loaded from the service locator when they are first needed, as some of the definitions
 * need the services which use the persistence handlers.
 *
 * @internal
 */
final class Definitions
{
    /**
     * @param \Psr\Container\ContainerInterface $registries Has "layout_type", "block_definition", "query_type",
     *                                                      "target_type" and "condition_type" registries
     */
    public function __construct(
        private ContainerInterface $registries,
    ) {}

    public function getLayoutType(string $identifier): ?LayoutTypeInterface
    {
        /** @var \Netgen\Layouts\Layout\Registry\LayoutTypeRegistry $registry */
        $registry = $this->registries->get('layout_type');

        return $registry->hasLayoutType($identifier) ? $registry->getLayoutType($identifier) : null;
    }

    public function getBlockDefinition(string $identifier): ?BlockDefinitionInterface
    {
        /** @var \Netgen\Layouts\Block\Registry\BlockDefinitionRegistry $registry */
        $registry = $this->registries->get('block_definition');

        return $registry->hasBlockDefinition($identifier) ? $registry->getBlockDefinition($identifier) : null;
    }

    public function getQueryType(string $type): ?QueryTypeInterface
    {
        /** @var \Netgen\Layouts\Collection\Registry\QueryTypeRegistry $registry */
        $registry = $this->registries->get('query_type');

        return $registry->hasQueryType($type) ? $registry->getQueryType($type) : null;
    }

    public function hasTargetType(string $type): bool
    {
        /** @var \Netgen\Layouts\Layout\Resolver\Registry\TargetTypeRegistry $registry */
        $registry = $this->registries->get('target_type');

        return $registry->hasTargetType($type);
    }

    public function hasConditionType(string $type): bool
    {
        /** @var \Netgen\Layouts\Layout\Resolver\Registry\ConditionTypeRegistry $registry */
        $registry = $this->registries->get('condition_type');

        return $registry->hasConditionType($type);
    }
}
