<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags\Library;

/**
 * The Platform custom tag library: every definition, the aliases, and which tags a site offers.
 */
final class Library
{
    const MODE_DEFAULT = 'default';
    const MODE_ALL = 'all';
    const MODE_NONE = 'none';

    /** @var Definition[] by id */
    private $definitions = array();
    /** @var string[] alias => id */
    private $aliases = array();

    /**
     * @param Definition[] $definitions
     */
    public function __construct( array $definitions )
    {
        foreach ( $definitions as $definition )
        {
            $id = $definition->id();
            if ( isset( $this->definitions[$id] ) || isset( $this->aliases[$id] ) )
            {
                throw new \InvalidArgumentException( "Tag id '$id' is defined twice" );
            }
            $this->definitions[$id] = $definition;
        }
        foreach ( $this->definitions as $id => $definition )
        {
            foreach ( $definition->aliases() as $alias )
            {
                if ( isset( $this->definitions[$alias] ) || isset( $this->aliases[$alias] ) )
                {
                    throw new \InvalidArgumentException( "Alias '$alias' of tag '$id' is already a tag id or an alias" );
                }
                $this->aliases[$alias] = $id;
            }
        }
        ksort( $this->definitions );
        ksort( $this->aliases );
    }

    /** @return Definition[] by id */
    public function definitions()
    {
        return $this->definitions;
    }

    /** @return string[] alias => id */
    public function aliases()
    {
        return $this->aliases;
    }

    /**
     * A tag by id or alias (exact, case-sensitive: stored content keeps the name it was written with).
     *
     * @param string $name
     * @return Definition|null
     */
    public function resolve( $name )
    {
        if ( isset( $this->definitions[$name] ) )
        {
            return $this->definitions[$name];
        }
        if ( isset( $this->aliases[$name] ) )
        {
            return $this->definitions[$this->aliases[$name]];
        }
        return null;
    }

    /**
     * The tags a site offers in the editor: the curated default set, all, or none, then the enabled list added
     * and the disabled list taken away. Rendering never depends on this: stored tags always render.
     *
     * @param string $mode default, all or none
     * @param string[] $enabled
     * @param string[] $disabled
     * @return string[] tag ids, sorted
     */
    public function offered( $mode = self::MODE_DEFAULT, array $enabled = array(), array $disabled = array() )
    {
        $out = array();
        foreach ( $this->definitions as $id => $definition )
        {
            if ( $mode === self::MODE_ALL || ( $mode === self::MODE_DEFAULT && $definition->inDefaultSet() ) )
            {
                $out[$id] = true;
            }
        }
        foreach ( $enabled as $name )
        {
            $definition = $this->resolve( $name );
            if ( $definition )
            {
                $out[$definition->id()] = true;
            }
        }
        foreach ( $disabled as $name )
        {
            $definition = $this->resolve( $name );
            if ( $definition )
            {
                unset( $out[$definition->id()] );
            }
        }
        $ids = array_keys( $out );
        sort( $ids );
        return $ids;
    }
}
