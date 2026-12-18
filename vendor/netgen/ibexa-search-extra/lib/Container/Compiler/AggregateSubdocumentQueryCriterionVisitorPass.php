<?php

declare(strict_types=1);

namespace Netgen\IbexaSearchExtra\Container\Compiler;

use Symfony\Component\DependencyInjection\Compiler\CompilerPassInterface;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Definition;
use Symfony\Component\DependencyInjection\Reference;
use function array_keys;
use function array_map;

/**
 * This compiler pass will register subdocument Criterion visitors.
 *
 * @see \Ibexa\Solr\Query\Common\CriterionVisitor\Aggregate
 */
final class AggregateSubdocumentQueryCriterionVisitorPass implements CompilerPassInterface
{
    private const AggregateVisitorId = 'netgen.ibexa_search_extra.solr.query.content.criterion_visitor.subdocument_query.aggregate';
    private const VisitorTag = 'netgen.ibexa_search_extra.solr.query.content.criterion_visitor.subdocument_query';

    public function process(ContainerBuilder $container): void
    {
        if (!$container->hasDefinition(self::AggregateVisitorId)) {
            return;
        }

        $aggregateDefinition = $container->getDefinition(self::AggregateVisitorId);
        $mapperIds = $container->findTaggedServiceIds(self::VisitorTag);

        $this->registerMappers($aggregateDefinition, $mapperIds);
    }

    /**
     * Visitors are injected as a plain array through the constructor: older
     * ibexa/solr versions take "array $visitors = []" and provide addVisitor(),
     * newer ones take "iterable $visitors" and have no addVisitor().
     */
    private function registerMappers(Definition $definition, array $visitorIds): void
    {
        $definition->setArgument(
            0,
            array_map(
                static fn (string $id): Reference => new Reference($id),
                array_keys($visitorIds),
            ),
        );
    }
}
