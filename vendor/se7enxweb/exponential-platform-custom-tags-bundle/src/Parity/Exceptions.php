<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Parity;

use Symfony\Component\Yaml\Yaml;

/**
 * The tags that differ between the kernel and the Platform library on purpose, each with a reason
 * (parity-exceptions.yaml: `exceptions: { <tag id>: <reason> }`).
 */
final class Exceptions
{
    /**
     * @param string $file
     * @return string[] tag id => reason
     */
    public static function fromFile( $file )
    {
        if ( !is_file( $file ) )
        {
            return array();
        }
        $data = Yaml::parse( (string)file_get_contents( $file ) );
        $out = array();
        foreach ( isset( $data['exceptions'] ) && is_array( $data['exceptions'] ) ? $data['exceptions'] : array() as $id => $reason )
        {
            $reason = trim( (string)$reason );
            if ( $reason === '' )
            {
                throw new \InvalidArgumentException( "$file: the exception for '$id' needs a reason" );
            }
            $out[(string)$id] = $reason;
        }
        ksort( $out );
        return $out;
    }
}
