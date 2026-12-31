<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Command;

use Exponential\Platform\CustomTags\Library\Library;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;

/**
 * exponential:custom-tags:list [--json]: every library tag with family, inline flag, aliases and attributes.
 */
final class ListCommand extends Command
{
    /** @var Library */
    private $library;

    public function __construct( Library $library )
    {
        $this->library = $library;
        parent::__construct( 'exponential:custom-tags:list' );
    }

    protected function configure(): void
    {
        $this->setDescription( 'List the tags of the Platform custom tag library' )
             ->addOption( 'json', null, InputOption::VALUE_NONE, 'print the definitions as JSON (manifest form)' );
    }

    protected function execute( InputInterface $input, OutputInterface $output ): int
    {
        if ( $input->getOption( 'json' ) )
        {
            $tags = array();
            foreach ( $this->library->definitions() as $id => $definition )
            {
                $tags[$id] = $definition->toArray();
            }
            $output->writeln( (string)json_encode( array( 'tags' => $tags ), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) );
            return 0;
        }
        foreach ( $this->library->definitions() as $id => $definition )
        {
            $output->writeln( sprintf( '%-32s %-10s %-6s %s%s', $id, $definition->family(), $definition->isInline() ? 'inline' : 'block',
                                       implode( ',', array_keys( $definition->attributes() ) ),
                                       $definition->aliases() ? ' (aliases: ' . implode( ',', $definition->aliases() ) . ')' : '' ) );
        }
        $output->writeln( count( $this->library->definitions() ) . ' tag(s), ' . count( $this->library->aliases() ) . ' alias(es)' );
        return 0;
    }
}
