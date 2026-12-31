<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\DependencyInjection\ConfigurationNode;

use Netgen\Bundle\LayoutsBundle\DependencyInjection\ConfigurationNodeInterface;
use Symfony\Component\Config\Definition\Builder\NodeDefinition;
use Symfony\Component\Config\Definition\Builder\TreeBuilder;

final class ExponentialChangeCheckUrlsNode implements ConfigurationNodeInterface
{
    public function getConfigurationNode(): NodeDefinition
    {
        $treeBuilder = new TreeBuilder('exponential_change_check_urls');
        $node = $treeBuilder->getRootNode();

        $node
            ->info('Addresses "explayouts/check_changes" of the servers of Exponential, one for each server. They are called after a layout was published in the tables of Exponential Layouts, so that Exponential clears its caches at once. Optional: without them, every server finds the change within seconds of its next request.')
            ->example(['https://www.example.com/explayouts/check_changes'])
            ->scalarPrototype()
                ->cannotBeEmpty()
            ->end();

        return $node;
    }
}
