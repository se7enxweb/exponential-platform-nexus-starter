<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineSchema\DependencyInjection;

use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSettings;
use Symfony\Component\Config\Definition\Builder\ArrayNodeDefinition;
use Symfony\Component\Config\Definition\Builder\TreeBuilder;
use Symfony\Component\Config\Definition\ConfigurationInterface;

/**
 * Symfony's extension configuration definition for ibexa_doctrine_schema extension.
 */
class Configuration implements ConfigurationInterface
{
    public function getConfigTreeBuilder(): TreeBuilder
    {
        $treeBuilder = new TreeBuilder(DoctrineSchemaExtension::EXTENSION_NAME);

        $rootNode = $treeBuilder->getRootNode();
        $rootNode
            ->children()
                ->arrayNode('tables')
                    ->children()
                        ->arrayNode('options')
                            ->scalarPrototype()
                            ->end()
                        ->end()
                    ->end()
                ->end()
                ->arrayNode('connection')
                    ->addDefaultsIfNotSet()
                    ->children()
                        ->booleanNode('reconnect')
                            ->info('Open a lost connection again and repeat the read that failed, outside transactions. What was set on the old connection is lost.')
                            ->defaultFalse()
                        ->end()
                        ->integerNode('deadlock_retries')
                            ->info('How often a single statement is sent again after a deadlock, outside transactions. 0: never.')
                            ->min(0)
                            ->defaultValue(0)
                        ->end()
                        ->integerNode('deadlock_retry_wait')
                            ->info('Milliseconds between two tries.')
                            ->min(0)
                            ->defaultValue(50)
                        ->end()
                        ->integerNode('slow_query_threshold')
                            ->info('Log statements that take this many milliseconds or more, without their values. 0 logs none.')
                            ->min(0)
                            ->defaultValue(0)
                        ->end()
                    ->end()
                ->end()
                ->append($this->getSqliteNode())
            ->end()
        ;

        return $treeBuilder;
    }

    /**
     * The defaults equal those of Exponential's own SQLite driver.
     */
    private function getSqliteNode(): ArrayNodeDefinition
    {
        $node = (new TreeBuilder('sqlite'))->getRootNode();
        $node
            ->addDefaultsIfNotSet()
            ->children()
                ->booleanNode('enabled')
                    ->info('false: SQLite files get Doctrine\'s own driver. The environment variable EXP_SQLITE_DRIVER=off does the same.')
                    ->defaultTrue()
                ->end()
                ->enumNode('wal')
                    ->info('auto: change a database on a local disk to WAL mode; on: on any disk; off: never change the mode')
                    ->values([SqliteSettings::WAL_AUTO, SqliteSettings::WAL_ON, SqliteSettings::WAL_OFF])
                    ->defaultValue(SqliteSettings::WAL_AUTO)
                ->end()
                ->scalarNode('lock_directory')
                    ->info('Absolute path of the directory for the lock files; empty: next to the database. With Exponential on the same database, the directory its SQLiteLockDirectory names.')
                    ->defaultValue('')
                ->end()
                ->booleanNode('foreign_keys')
                    ->info('true: SQLite checks the foreign keys of the tables. Look for rows without a counterpart first, see the README.')
                    ->defaultFalse()
                ->end()
                ->integerNode('transaction_wait')
                    ->info('Seconds the start of a transaction waits for other writers, in a web request')
                    ->defaultValue(25)
                ->end()
                ->integerNode('cli_transaction_wait')
                    ->info('The same on the command line')
                    ->defaultValue(300)
                ->end()
                ->integerNode('statement_wait')
                    ->info('Milliseconds a single statement waits for a lock, in a web request')
                    ->defaultValue(5000)
                ->end()
                ->integerNode('cli_statement_wait')
                    ->info('The same on the command line')
                    ->defaultValue(30000)
                ->end()
            ->end();

        return $node;
    }
}
