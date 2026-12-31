<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Command;

use Exponential\Platform\CustomTags\Library\Library;
use Exponential\Platform\CustomTags\Manifest\Manifest;
use Exponential\Platform\CustomTags\Parity\Exceptions;
use Exponential\Platform\CustomTags\Parity\ParityChecker;
use Exponential\Platform\CustomTags\Translation\XliffCatalogue;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;

/**
 * exponential:custom-tags:parity --manifest=<kernel manifest.json>
 *
 * PASS/FAIL per tag; exit code 1 when any tag differs without an exception.
 */
final class ParityCommand extends Command
{
    /** @var Library */
    private $library;
    /** @var string */
    private $prefix;
    /** @var string */
    private $bundleDir;

    /**
     * @param Library $library
     * @param string $prefix
     * @param string $bundleDir
     */
    public function __construct( Library $library, $prefix, $bundleDir )
    {
        $this->library = $library;
        $this->prefix = (string)$prefix;
        $this->bundleDir = (string)$bundleDir;
        parent::__construct( 'exponential:custom-tags:parity' );
    }

    protected function configure(): void
    {
        $this->setDescription( 'Compare the Platform custom tag library with the manifest of the Exponential kernel library' )
             ->addOption( 'manifest', null, InputOption::VALUE_REQUIRED, 'the manifest written by ./console exp:customtag:export in Exponential' )
             ->addOption( 'exceptions', null, InputOption::VALUE_REQUIRED, 'the parity exceptions file', '' )
             ->addOption( 'translations', null, InputOption::VALUE_REQUIRED, 'the directory of custom_tags.<locale>.xliff files', '' )
             ->addOption( 'no-labels', null, InputOption::VALUE_NONE, 'skip the label check' );
    }

    protected function execute( InputInterface $input, OutputInterface $output ): int
    {
        $manifestFile = (string)$input->getOption( 'manifest' );
        if ( $manifestFile === '' )
        {
            $output->writeln( 'FAIL --manifest is required' );
            return 2;
        }
        $exceptionsFile = (string)$input->getOption( 'exceptions' );
        $translations = (string)$input->getOption( 'translations' );
        try
        {
            $catalogue = $input->getOption( 'no-labels' ) ? null
                : XliffCatalogue::fromDirectory( $this->prefix, $translations !== '' ? $translations : $this->bundleDir . '/Resources/translations' );
            $checker = new ParityChecker( Manifest::fromFile( $manifestFile ), $this->library,
                                          Exceptions::fromFile( $exceptionsFile !== '' ? $exceptionsFile : $this->bundleDir . '/Resources/config/parity-exceptions.yaml' ),
                                          $catalogue, $this->bundleDir . '/Resources/public' );
            $results = $checker->check();
        }
        catch ( \InvalidArgumentException $e )
        {
            $output->writeln( 'FAIL ' . $e->getMessage() );
            return 1;
        }
        $counts = array( 'PASS' => 0, 'FAIL' => 0, 'SKIP' => 0 );
        foreach ( $results as $result )
        {
            $counts[$result['status']]++;
            $output->writeln( $result['status'] . ' ' . $result['tag'] . ': ' . $result['message'] );
        }
        $ok = ParityChecker::passed( $results );
        $output->writeln( ( $ok ? 'PASS' : 'FAIL' ) . " parity: {$counts['PASS']} matching, {$counts['FAIL']} different, {$counts['SKIP']} exceptions" );
        return $ok ? 0 : 1;
    }
}
