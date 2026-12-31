<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\DependencyInjection\ConfigurationNode;

use Netgen\Bundle\LayoutsBundle\DependencyInjection\ConfigurationNodeInterface;
use Netgen\Layouts\Persistence\Storage\StorageSelector;
use Symfony\Component\Config\Definition\Builder\EnumNodeDefinition;
use Symfony\Component\Config\Definition\Builder\TreeBuilder;

final class StorageNode implements ConfigurationNodeInterface
{
    /**
     * @return \Symfony\Component\Config\Definition\Builder\EnumNodeDefinition<\Symfony\Component\Config\Definition\Builder\TreeBuilder<'enum'>>
     */
    public function getConfigurationNode(): EnumNodeDefinition
    {
        $treeBuilder = new TreeBuilder('storage', 'enum');
        $node = $treeBuilder->getRootNode();

        $node
            ->info('Tables which hold the layouts. "platform" are the tables of this package, "exponential" are the tables of Exponential Layouts, which are only read. "auto" reads the tables of Exponential Layouts only if the platform has no layouts of its own.')
            ->values([StorageSelector::STORAGE_AUTO, StorageSelector::STORAGE_EXPONENTIAL, StorageSelector::STORAGE_PLATFORM])
            ->defaultValue(StorageSelector::STORAGE_AUTO);

        return $node;
    }
}
