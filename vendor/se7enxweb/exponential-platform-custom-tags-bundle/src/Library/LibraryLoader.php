<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Library;

use Symfony\Component\Yaml\Yaml;

/**
 * Reads the library yaml files: one file per family, `tags:` mapping tag id => definition.
 */
final class LibraryLoader
{
    /**
     * @param string[] $paths files or directories (every *.yaml in a directory, sorted)
     * @return Library
     */
    public static function load( array $paths )
    {
        $definitions = array();
        foreach ( self::files( $paths ) as $file )
        {
            $data = Yaml::parse( (string)file_get_contents( $file ) );
            if ( !is_array( $data ) || !isset( $data['tags'] ) || !is_array( $data['tags'] ) )
            {
                throw new \InvalidArgumentException( "$file: expected a 'tags:' mapping" );
            }
            foreach ( $data['tags'] as $id => $entry )
            {
                try
                {
                    $definitions[] = new Definition( $id, is_array( $entry ) ? $entry : array() );
                }
                catch ( \InvalidArgumentException $e )
                {
                    throw new \InvalidArgumentException( $file . ': ' . $e->getMessage(), 0, $e );
                }
            }
        }
        return new Library( $definitions );
    }

    /**
     * @param string[] $paths
     * @return string[]
     */
    public static function files( array $paths )
    {
        $files = array();
        foreach ( $paths as $path )
        {
            if ( is_dir( $path ) )
            {
                $found = glob( rtrim( $path, '/' ) . '/*.yaml' );
                sort( $found );
                foreach ( $found as $file )
                {
                    $files[] = $file;
                }
            }
            elseif ( is_file( $path ) )
            {
                $files[] = $path;
            }
        }
        return array_values( array_unique( $files ) );
    }
}
