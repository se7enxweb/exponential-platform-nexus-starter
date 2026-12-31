<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Parity;

use Exponential\Platform\CustomTags\Library\Library;
use Exponential\Platform\CustomTags\Library\TypeMap;
use Exponential\Platform\CustomTags\Manifest\Manifest;
use Exponential\Platform\CustomTags\Translation\XliffCatalogue;

/**
 * Compares the kernel's manifest with the Platform library: same tag ids and aliases, same inline flag, same
 * attribute names, compatible types, same select options, same required flags, every label present in every
 * shipped language, and every script and family stylesheet of the kernel tag linked by the Platform tag and shipped
 * in the bundle (Resources/public). A tag may differ on purpose when the exceptions list names it with a reason.
 *
 * The kernel runs the same rules (exp:customtag:parity), so CI on either side reports the same differences.
 */
final class ParityChecker
{
    /** @var Manifest */
    private $manifest;
    /** @var Library */
    private $library;
    /** @var string[] tag id => reason */
    private $exceptions;
    /** @var XliffCatalogue|null */
    private $catalogue;
    /** @var string|null the bundle's Resources/public directory */
    private $publicDir;

    /**
     * @param Manifest $manifest
     * @param Library $library
     * @param string[] $exceptions tag id => reason
     * @param XliffCatalogue|null $catalogue the library's translations, null to skip the label check
     * @param string|null $publicDir the bundle's Resources/public, null to skip the check that the files are shipped
     */
    public function __construct( Manifest $manifest, Library $library, array $exceptions = array(), ?XliffCatalogue $catalogue = null, $publicDir = null )
    {
        $this->publicDir = $publicDir === null ? null : rtrim( (string)$publicDir, '/' );
        $this->manifest = $manifest;
        $this->library = $library;
        $this->exceptions = $exceptions;
        $this->catalogue = $catalogue;
    }

    /**
     * @return array list of array( 'status' => PASS|FAIL|SKIP, 'tag' => id, 'message' => text )
     */
    public function check()
    {
        $results = array();
        $kernelTags = $this->manifest->tags();
        $platformTags = $this->library->definitions();
        $ids = array_unique( array_merge( array_keys( $kernelTags ), array_keys( $platformTags ) ) );
        sort( $ids );
        foreach ( $ids as $id )
        {
            if ( isset( $this->exceptions[$id] ) )
            {
                $results[] = array( 'status' => 'SKIP', 'tag' => $id, 'message' => 'exception: ' . $this->exceptions[$id] );
                continue;
            }
            if ( !isset( $platformTags[$id] ) )
            {
                $results[] = array( 'status' => 'FAIL', 'tag' => $id, 'message' => 'in the kernel library, missing in the Platform library' );
                continue;
            }
            if ( !isset( $kernelTags[$id] ) )
            {
                $results[] = array( 'status' => 'FAIL', 'tag' => $id, 'message' => 'in the Platform library, missing in the kernel library' );
                continue;
            }
            $problems = $this->compare( $kernelTags[$id], $platformTags[$id]->toArray() );
            if ( $this->catalogue )
            {
                foreach ( $this->catalogue->missingKeys( $platformTags[$id] ) as $locale => $keys )
                {
                    $problems[] = "labels missing in $locale: " . implode( ', ', $keys );
                }
            }
            $results[] = $problems
                ? array( 'status' => 'FAIL', 'tag' => $id, 'message' => implode( '; ', $problems ) )
                : array( 'status' => 'PASS', 'tag' => $id, 'message' => 'matches' );
        }
        return $results;
    }

    /**
     * @param array $results from check()
     * @return bool
     */
    public static function passed( array $results )
    {
        foreach ( $results as $result )
        {
            if ( $result['status'] === 'FAIL' )
            {
                return false;
            }
        }
        return true;
    }

    /**
     * @param array $kernel manifest form
     * @param array $platform Definition::toArray()
     * @return string[]
     */
    private function compare( array $kernel, array $platform )
    {
        $problems = array();
        if ( !empty( $kernel['trusted'] ) )
        {
            $problems[] = 'trusted in the kernel: raw HTML cannot be offered on Platform (list it as an exception)';
        }
        if ( (bool)( isset( $kernel['inline'] ) ? $kernel['inline'] : false ) !== $platform['inline'] )
        {
            $problems[] = 'inline differs';
        }
        $kernelAliases = isset( $kernel['aliases'] ) ? (array)$kernel['aliases'] : array();
        sort( $kernelAliases );
        $platformAliases = $platform['aliases'];
        sort( $platformAliases );
        if ( $kernelAliases !== $platformAliases )
        {
            $problems[] = 'aliases differ (kernel: ' . implode( ',', $kernelAliases ) . '; Platform: ' . implode( ',', $platformAliases ) . ')';
        }
        foreach ( array( 'javascript' => 'js', 'stylesheets' => 'css' ) as $key => $directory )
        {
            $kernelFiles = array_unique( array_map( 'basename', isset( $kernel[$key] ) ? (array)$kernel[$key] : array() ) );
            $platformFiles = isset( $platform[$key] ) ? (array)$platform[$key] : array();
            $what = $key === 'javascript' ? 'script' : 'stylesheet';
            foreach ( $kernelFiles as $file )
            {
                if ( !in_array( $file, $platformFiles, true ) )
                {
                    $problems[] = "kernel $what $file missing in the Platform library";
                }
                elseif ( $this->publicDir !== null && !is_file( $this->publicDir . '/' . $directory . '/' . $file ) )
                {
                    $problems[] = "kernel $what $file not shipped in Resources/public/$directory (run exponential:custom-tags:sync)";
                }
            }
        }
        $kernelAttributes = isset( $kernel['attributes'] ) ? (array)$kernel['attributes'] : array();
        $platformAttributes = $platform['attributes'];
        foreach ( array_diff( array_keys( $kernelAttributes ), array_keys( $platformAttributes ) ) as $name )
        {
            $problems[] = "attribute '$name' missing on Platform";
        }
        foreach ( array_diff( array_keys( $platformAttributes ), array_keys( $kernelAttributes ) ) as $name )
        {
            $problems[] = "attribute '$name' missing in the kernel";
        }
        foreach ( array_intersect_key( $kernelAttributes, $platformAttributes ) as $name => $spec )
        {
            $kernelType = isset( $spec['type'] ) ? (string)$spec['type'] : 'text';
            $platformType = $platformAttributes[$name]['type'];
            if ( !TypeMap::compatible( $kernelType, $platformType ) )
            {
                $problems[] = "attribute '$name' type differs (kernel $kernelType, Platform $platformType)";
            }
            if ( (bool)( isset( $spec['required'] ) ? $spec['required'] : false ) !== $platformAttributes[$name]['required'] )
            {
                $problems[] = "attribute '$name' required differs";
            }
            $kernelOptions = isset( $spec['options'] ) ? array_values( (array)$spec['options'] ) : array();
            if ( $kernelOptions !== $platformAttributes[$name]['options'] )
            {
                $problems[] = "attribute '$name' options differ";
            }
        }
        return $problems;
    }
}
