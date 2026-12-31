<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Core\Service\Exponential;

use Netgen\Layouts\Block\Registry\BlockDefinitionRegistry;
use Netgen\Layouts\Layout\Registry\LayoutTypeRegistry;

/**
 * The services use the same definitions as the storage of Exponential.
 */
trait RegistriesTrait
{
    protected function createBlockDefinitionRegistry(): BlockDefinitionRegistry
    {
        $registry = $this->registries->get('block_definition');
        self::assertInstanceOf(BlockDefinitionRegistry::class, $registry);

        return $registry;
    }

    protected function createLayoutTypeRegistry(): LayoutTypeRegistry
    {
        $registry = $this->registries->get('layout_type');
        self::assertInstanceOf(LayoutTypeRegistry::class, $registry);

        return $registry;
    }
}
