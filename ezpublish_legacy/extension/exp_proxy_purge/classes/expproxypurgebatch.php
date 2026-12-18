<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version), see LICENSE
 * @package exp_proxy_purge
 */

/**
 * What one request (or one cron run) has to purge: purge tags, absolute URLs, URL prefixes and the
 * "everything" flag. Every item is kept once, whatever how often it was added, so a publish that
 * clears the same node through several events still sends one purge for it.
 */
class expProxyPurgeBatch
{
    /** @var array tag => true */
    private $tags = array();
    /** @var array url => true */
    private $urls = array();
    /** @var array prefix => true */
    private $prefixes = array();
    /** @var bool */
    private $all = false;

    /** A tag as the kernel writes them: lower-case letters and dashes, then digits (l59975, pl2, ez-all). */
    public static function isValidTag( $tag )
    {
        return is_string( $tag ) && preg_match( '/^[a-z][a-z-]*\d*$/', $tag ) === 1 && strlen( $tag ) <= 64;
    }

    /** An absolute http(s) URL without blanks or control characters. */
    public static function isValidUrl( $url )
    {
        return is_string( $url ) && preg_match( '#^https?://[^\s/?\#]+(/[^\s]*)?$#i', $url ) === 1;
    }

    public function addTag( $tag )
    {
        if ( self::isValidTag( $tag ) )
            $this->tags[$tag] = true;
        return $this;
    }

    public function addTags( array $tags )
    {
        foreach ( $tags as $tag )
            $this->addTag( $tag );
        return $this;
    }

    public function addUrl( $url )
    {
        if ( self::isValidUrl( $url ) )
            $this->urls[$url] = true;
        return $this;
    }

    public function addPrefix( $prefix )
    {
        if ( self::isValidUrl( $prefix ) )
            $this->prefixes[$prefix] = true;
        return $this;
    }

    public function setAll( $all = true )
    {
        $this->all = (bool)$all;
        return $this;
    }

    public function merge( expProxyPurgeBatch $other )
    {
        $this->addTags( $other->tags() );
        foreach ( $other->urls() as $url )
            $this->addUrl( $url );
        foreach ( $other->prefixes() as $prefix )
            $this->addPrefix( $prefix );
        if ( $other->isAll() )
            $this->all = true;
        return $this;
    }

    public function tags() { return array_keys( $this->tags ); }
    public function urls() { return array_keys( $this->urls ); }
    public function prefixes() { return array_keys( $this->prefixes ); }
    public function isAll() { return $this->all; }

    public function isEmpty()
    {
        return !$this->all && !$this->tags && !$this->urls && !$this->prefixes;
    }

    /** Number of items, the measure QueueThreshold is compared with. */
    public function count()
    {
        return count( $this->tags ) + count( $this->urls ) + count( $this->prefixes ) + ( $this->all ? 1 : 0 );
    }

    public function toArray()
    {
        return array( 'all' => $this->all, 'tags' => $this->tags(), 'urls' => $this->urls(), 'prefixes' => $this->prefixes() );
    }

    public static function fromArray( array $data )
    {
        $batch = new self();
        $batch->setAll( !empty( $data['all'] ) );
        $batch->addTags( isset( $data['tags'] ) ? (array)$data['tags'] : array() );
        foreach ( isset( $data['urls'] ) ? (array)$data['urls'] : array() as $url )
            $batch->addUrl( $url );
        foreach ( isset( $data['prefixes'] ) ? (array)$data['prefixes'] : array() as $prefix )
            $batch->addPrefix( $prefix );
        return $batch;
    }

    /** One line for the log: "all", or counts and the first items. */
    public function summary()
    {
        if ( $this->all )
            return 'all';
        $parts = array();
        foreach ( array( 'tags' => $this->tags(), 'urls' => $this->urls(), 'prefixes' => $this->prefixes() ) as $name => $items )
        {
            if ( $items )
                $parts[] = $name . '=' . count( $items ) . ' [' . implode( ' ', array_slice( $items, 0, 5 ) ) . ( count( $items ) > 5 ? ' ...' : '' ) . ']';
        }
        return $parts ? implode( ' ', $parts ) : 'empty';
    }
}
