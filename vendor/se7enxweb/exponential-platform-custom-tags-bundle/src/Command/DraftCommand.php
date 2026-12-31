<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Command;

use Exponential\Platform\CustomTags\Draft\DraftGenerator;
use Exponential\Platform\CustomTags\Library\Library;
use Exponential\Platform\CustomTags\Manifest\Manifest;
use Exponential\Platform\CustomTags\Parity\Exceptions;
use Exponential\Platform\CustomTags\Translation\XliffCatalogue;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;

/**
 * exponential:custom-tags:draft --manifest=<kernel manifest.json> [--output=<dir>]
 *
 * Writes draft library entries for kernel tags the Platform library does not have yet. Drafts only: review them,
 * then move them into the library.
 */
final class DraftCommand extends Command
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
        parent::__construct( 'exponential:custom-tags:draft' );
    }

    protected function configure(): void
    {
        $this->setDescription( 'Write draft Platform library entries for kernel custom tags the library does not have yet' )
             ->addOption( 'manifest', null, InputOption::VALUE_REQUIRED, 'the manifest written by ./console exp:customtag:export in Exponential' )
             ->addOption( 'output', null, InputOption::VALUE_REQUIRED, 'the review directory', 'var/custom-tags-drafts' )
             ->addOption( 'exceptions', null, InputOption::VALUE_REQUIRED, 'the parity exceptions file', '' )
             ->addOption( 'locales', null, InputOption::VALUE_REQUIRED, 'bundle locale = manifest locale pairs, comma separated (de=ger-DE); default: the shipped languages', '' );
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
        if ( $exceptionsFile === '' )
        {
            $exceptionsFile = $this->bundleDir . '/Resources/config/parity-exceptions.yaml';
        }
        try
        {
            $manifest = Manifest::fromFile( $manifestFile );
            $locales = array();
            foreach ( array_filter( array_map( 'trim', explode( ',', (string)$input->getOption( 'locales' ) ) ), 'strlen' ) as $pair )
            {
                $parts = explode( '=', $pair, 2 );
                if ( count( $parts ) === 2 )
                {
                    $locales[$parts[0]] = $parts[1];
                }
            }
            if ( !$locales )
            {
                $shipped = XliffCatalogue::fromDirectory( $this->prefix, $this->bundleDir . '/Resources/translations' )->locales();
                $locales = DraftGenerator::localeMap( $shipped, array_keys( $manifest->labels() ) );
            }
            $scripts = array_map( 'basename', glob( $this->bundleDir . '/Resources/public/js/*.js' ) ?: array() );
            $stylesheets = self::familyStylesheets( $this->bundleDir );
            $generator = new DraftGenerator( $manifest, $this->library, Exceptions::fromFile( $exceptionsFile ), $this->prefix, $scripts, $locales, $stylesheets );
            $files = $generator->files();
        }
        catch ( \InvalidArgumentException $e )
        {
            $output->writeln( 'FAIL ' . $e->getMessage() );
            return 1;
        }
        $directory = rtrim( (string)$input->getOption( 'output' ), '/' );
        foreach ( $files as $path => $contents )
        {
            $target = $directory . '/' . $path;
            if ( !is_dir( dirname( $target ) ) && !mkdir( dirname( $target ), 0775, true ) && !is_dir( dirname( $target ) ) )
            {
                $output->writeln( 'FAIL ' . dirname( $target ) . ' could not be created' );
                return 1;
            }
            if ( file_put_contents( $target, $contents ) === false )
            {
                $output->writeln( "FAIL $target could not be written" );
                return 1;
            }
            $output->writeln( "draft $target" );
        }
        $output->writeln( 'PASS ' . count( $generator->pending() ) . ' tag(s) drafted, ' . count( $files ) . " file(s) in $directory" );
        return 0;
    }

    /**
     * @param string $bundleDir the bundle's src directory
     * @return string[] the family stylesheets the bundle ships (Resources/public/css, without the shared customtags.css)
     */
    public static function familyStylesheets( $bundleDir )
    {
        return array_values( array_diff( array_map( 'basename', glob( $bundleDir . '/Resources/public/css/*.css' ) ?: array() ), array( 'customtags.css' ) ) );
    }
}
