<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Manifest;

/**
 * The manifest the Exponential kernel exports from its custom tag registry (./console exp:customtag:export).
 *
 * It is data for tooling only: the draft generator and the parity check read it. Nothing reads it at runtime,
 * and the Platform library never reads the kernel's content.ini.
 */
final class Manifest
{
    const SCHEMA = 'exponential-custom-tags-manifest/1';

    /** @var array */
    private $data;

    /**
     * @param array $data
     */
    public function __construct( array $data )
    {
        if ( !isset( $data['schema'] ) || $data['schema'] !== self::SCHEMA )
        {
            throw new \InvalidArgumentException( 'Not a custom tag manifest (expected schema ' . self::SCHEMA . ')' );
        }
        if ( !isset( $data['tags'] ) || !is_array( $data['tags'] ) )
        {
            throw new \InvalidArgumentException( "The manifest has no 'tags'" );
        }
        $this->data = $data;
    }

    /**
     * @param string $file
     * @return self
     */
    public static function fromFile( $file )
    {
        $text = @file_get_contents( $file );
        if ( $text === false )
        {
            throw new \InvalidArgumentException( "The manifest $file could not be read" );
        }
        $data = json_decode( $text, true );
        if ( !is_array( $data ) )
        {
            throw new \InvalidArgumentException( "The manifest $file is not JSON" );
        }
        return new self( $data );
    }

    /** @return string */
    public function kernelVersion()
    {
        return isset( $this->data['kernel_version'] ) ? (string)$this->data['kernel_version'] : '';
    }

    /** @return array[] tag id => definition (manifest form) */
    public function tags()
    {
        $tags = $this->data['tags'];
        ksort( $tags );
        return $tags;
    }

    /**
     * Translated labels, when the manifest carries them.
     *
     * @return array locale => tag id => array( label, description, attributes => name => label, choices => name => value => label )
     */
    public function labels()
    {
        return isset( $this->data['labels'] ) && is_array( $this->data['labels'] ) ? $this->data['labels'] : array();
    }
}
