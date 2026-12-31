<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineSchema\DependencyInjection\Compiler;

use Ibexa\DoctrineSchema\Database\Oracle\OracleMiddleware;
use Ibexa\DoctrineSchema\Database\SqlServer\SqlServerMiddleware;
use Symfony\Component\DependencyInjection\Compiler\CompilerPassInterface;
use Symfony\Component\DependencyInjection\ContainerBuilder;

/**
 * Gives the drivers for Oracle and SQL Server to the connections the platform works on. They change statements and
 * results, so every other connection of a project keeps the driver of Doctrine.
 *
 * Has to run before the pass of DoctrineBundle that reads the tags.
 *
 * @internal
 */
final class PlatformConnectionsPass implements CompilerPassInterface
{
    public const int PRIORITY = 10;

    private const string TAG = 'doctrine.middleware';

    private const array MIDDLEWARES = [
        OracleMiddleware::class => OracleMiddleware::PRIORITY,
        SqlServerMiddleware::class => SqlServerMiddleware::PRIORITY,
    ];

    public function process(ContainerBuilder $container): void
    {
        $connections = $this->getConnections($container);
        foreach (self::MIDDLEWARES as $id => $priority) {
            // without a connection the tag must go: it would mean all of them
            $middleware = $container->getDefinition($id)->clearTag(self::TAG);
            foreach ($connections as $connection) {
                $middleware->addTag(self::TAG, ['connection' => $connection, 'priority' => $priority]);
            }
        }
    }

    /**
     * @return list<string> names of the connections the repositories store and search content with, and of those the
     *         file cluster keeps its list of files with
     */
    private function getConnections(ContainerBuilder $container): array
    {
        $connections = [];
        // The fallbacks are those of the core
        foreach ($this->getParameter($container, 'ibexa.repositories') as $repository) {
            $connections[] = $repository['storage']['connection'] ?? 'default';
            if ($this->canBeLegacySearch($container, $repository['search']['engine'] ?? 'legacy')) {
                $connections[] = $repository['search']['connection']
                    ?? $this->getConnectionName($container, 'database_connection');
            }
        }

        foreach ($this->getParameter($container, 'ibexa.io.metadata_handlers') as $handler) {
            if (isset($handler['connection'])) {
                $connections[] = $this->getConnectionName($container, $handler['connection']);
            }
        }

        return array_values(array_unique($connections));
    }

    /**
     * An engine from an environment variable, as in "%env(SEARCH_ENGINE)%", is not known before the site runs.
     */
    private function canBeLegacySearch(
        ContainerBuilder $container,
        string $engine
    ): bool {
        $variables = [];
        $container->resolveEnvPlaceholders($engine, null, $variables);

        return $engine === 'legacy' || $variables !== [];
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private function getParameter(
        ContainerBuilder $container,
        string $name
    ): array {
        if (!$container->hasParameter($name)) {
            return [];
        }

        /** @var array<string, array<string, mixed>> $value */
        $value = $container->getParameterBag()->resolveValue($container->getParameter($name));

        return $value;
    }

    /**
     * @param string $serviceId e.g. "doctrine.dbal.dfs_connection", or an alias like "database_connection"
     */
    private function getConnectionName(
        ContainerBuilder $container,
        string $serviceId
    ): string {
        while ($container->hasAlias($serviceId)) {
            $serviceId = (string)$container->getAlias($serviceId);
        }

        return preg_replace('/^doctrine\.dbal\.(.+)_connection$/', '$1', $serviceId) ?? $serviceId;
    }
}
