<?php
/**
 * The difference between two layout specs (expLayoutsCoreSpecFormat): what a change would do to a layout, for a
 * person or an agent to read before anything is written. No database.
 *
 *   $diff = expLayoutsCoreSpecDiff::diff( $before, $after );
 *   $diff['changed']   false when both specs hold the same
 *   $diff['layout']    list of { field, from, to } (identifier, name, type, shared)
 *   $diff['zones']     zone => { status (added, removed, changed, unchanged), link { from, to } (when it changes),
 *                      blocks: list of { op (keep, add, remove, change), from (index before), to (index after),
 *                      type, name, changes: list of { field, from, to } } }
 *   $diff['summary']   { added, removed, changed, kept, zones_changed }
 *   $diff['lines']     the same as short lines of text ("main: + title \"Spring\"")
 *
 * Blocks are matched in order (the longest common sequence of equal blocks); a block removed and a block of the same
 * type added at the same place count as one changed block, with the fields that differ. A zone the after spec does
 * not list is unchanged (a spec leaves the zones it does not list as they are), unless $zonesListed is false.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreSpecDiff
{
    /** The most blocks of one zone compared block by block; longer lists are compared as a whole. */
    const MAX_BLOCKS = 500;

    /**
     * @param array|object|null $before the spec as it is (null: a new layout)
     * @param array|object $after the spec as it would be
     * @param bool $partial true: a zone that $after does not list keeps what it holds (applySpec); false: $after is
     *                      the whole layout and a zone it does not list is removed (publish, compare two layouts)
     * @return array
     */
    public static function diff( $before, $after, $partial = true )
    {
        $before = self::toArray( self::deep( $before ) );
        $after = self::toArray( self::deep( $after ) );
        $result = array( 'changed' => false, 'layout' => array(), 'zones' => array(),
                         'summary' => array( 'added' => 0, 'removed' => 0, 'changed' => 0, 'kept' => 0, 'zones_changed' => 0 ),
                         'lines' => array() );

        $beforeLayout = isset( $before['layout'] ) ? self::toArray( $before['layout'] ) : array();
        $afterLayout = isset( $after['layout'] ) ? self::toArray( $after['layout'] ) : array();
        foreach ( array( 'identifier', 'name', 'type', 'shared' ) as $field )
        {
            if ( !array_key_exists( $field, $afterLayout ) )
                continue;
            $from = array_key_exists( $field, $beforeLayout ) ? $beforeLayout[$field] : null;
            $to = $afterLayout[$field];
            if ( $field === 'shared' )
            {
                $from = (bool)$from;
                $to = (bool)$to;
            }
            if ( $from !== $to )
            {
                $result['layout'][] = array( 'field' => $field, 'from' => $from, 'to' => $to );
                $result['lines'][] = 'layout ' . $field . ': ' . self::show( $from ) . ' -> ' . self::show( $to );
            }
        }

        $beforeZones = isset( $before['zones'] ) ? self::toArray( $before['zones'] ) : array();
        $afterZones = isset( $after['zones'] ) ? self::toArray( $after['zones'] ) : array();
        $names = array_keys( $afterZones );
        foreach ( array_keys( $beforeZones ) as $name )
            if ( !in_array( $name, $names, true ) )
                $names[] = $name;

        foreach ( $names as $name )
        {
            $name = (string)$name;
            $inBefore = array_key_exists( $name, $beforeZones );
            $inAfter = array_key_exists( $name, $afterZones );
            if ( !$inAfter && $partial )
                continue;
            $zoneBefore = $inBefore ? self::toArray( $beforeZones[$name] ) : array();
            $zoneAfter = $inAfter ? self::toArray( $afterZones[$name] ) : array();
            $zone = self::zone( $name, $zoneBefore, $zoneAfter, $result );
            $zone['status'] = !$inBefore ? 'added' : ( !$inAfter ? 'removed' : ( $zone['status'] ) );
            if ( $zone['status'] !== 'unchanged' )
                $result['summary']['zones_changed']++;
            $result['zones'][$name] = $zone;
        }

        $result['changed'] = $result['layout'] || $result['summary']['zones_changed'] > 0;
        return $result;
    }

    protected static function zone( $name, array $before, array $after, array &$result )
    {
        $zone = array( 'status' => 'unchanged', 'blocks' => array() );
        $linkBefore = isset( $before['link'] ) ? self::toArray( $before['link'] ) : null;
        $linkAfter = isset( $after['link'] ) ? self::toArray( $after['link'] ) : null;
        if ( self::key( $linkBefore ) !== self::key( $linkAfter ) )
        {
            $zone['link'] = array( 'from' => $linkBefore, 'to' => $linkAfter );
            $zone['status'] = 'changed';
            $result['lines'][] = $name . ': link ' . self::linkText( $linkBefore ) . ' -> ' . self::linkText( $linkAfter );
        }
        $a = isset( $before['blocks'] ) ? array_values( self::toArray( $before['blocks'] ) ) : array();
        $b = isset( $after['blocks'] ) ? array_values( self::toArray( $after['blocks'] ) ) : array();
        foreach ( self::script( $a, $b ) as $step )
        {
            $block = $step['op'] === 'remove' ? $a[$step['from']] : $b[$step['to']];
            $entry = array( 'op' => $step['op'], 'from' => $step['from'], 'to' => $step['to'],
                            'type' => isset( $block['type'] ) ? (string)$block['type'] : '', 'name' => self::label( $block ) );
            if ( $step['op'] === 'change' )
                $entry['changes'] = self::fields( $a[$step['from']], $b[$step['to']] );
            $zone['blocks'][] = $entry;
            switch ( $step['op'] )
            {
                case 'keep':
                    $result['summary']['kept']++;
                    break;
                case 'add':
                    $result['summary']['added']++;
                    $zone['status'] = 'changed';
                    $result['lines'][] = $name . ': + ' . $entry['type'] . ( $entry['name'] !== '' ? ' "' . $entry['name'] . '"' : '' ) . ' at ' . $step['to'];
                    break;
                case 'remove':
                    $result['summary']['removed']++;
                    $zone['status'] = 'changed';
                    $result['lines'][] = $name . ': - ' . $entry['type'] . ( $entry['name'] !== '' ? ' "' . $entry['name'] . '"' : '' ) . ' (was ' . $step['from'] . ')';
                    break;
                case 'change':
                    $result['summary']['changed']++;
                    $zone['status'] = 'changed';
                    $fields = array();
                    foreach ( $entry['changes'] as $change )
                        $fields[] = $change['field'];
                    $result['lines'][] = $name . ': ~ ' . $entry['type'] . ( $entry['name'] !== '' ? ' "' . $entry['name'] . '"' : '' ) . ' at ' . $step['to'] . ' (' . implode( ', ', $fields ) . ')';
                    break;
            }
        }
        return $zone;
    }

    /**
     * The edit script from list $a to list $b: keep, add, remove; a remove followed by an add of the same type
     * becomes change.
     */
    protected static function script( array $a, array $b )
    {
        $keysA = array_map( array( __CLASS__, 'key' ), $a );
        $keysB = array_map( array( __CLASS__, 'key' ), $b );
        $n = count( $a );
        $m = count( $b );
        $raw = array();
        if ( $n > self::MAX_BLOCKS || $m > self::MAX_BLOCKS )
        {
            for ( $i = 0; $i < $n; $i++ )
                $raw[] = array( 'op' => 'remove', 'from' => $i, 'to' => null );
            for ( $j = 0; $j < $m; $j++ )
                $raw[] = array( 'op' => 'add', 'from' => null, 'to' => $j );
        }
        else
        {
            // longest common subsequence, from the end
            $len = array_fill( 0, $n + 1, array_fill( 0, $m + 1, 0 ) );
            for ( $i = $n - 1; $i >= 0; $i-- )
                for ( $j = $m - 1; $j >= 0; $j-- )
                    $len[$i][$j] = $keysA[$i] === $keysB[$j] ? $len[$i + 1][$j + 1] + 1 : max( $len[$i + 1][$j], $len[$i][$j + 1] );
            $i = 0;
            $j = 0;
            while ( $i < $n || $j < $m )
            {
                if ( $i < $n && $j < $m && $keysA[$i] === $keysB[$j] )
                {
                    $raw[] = array( 'op' => 'keep', 'from' => $i++, 'to' => $j++ );
                }
                elseif ( $j < $m && ( $i >= $n || $len[$i][$j + 1] >= $len[$i + 1][$j] ) )
                {
                    $raw[] = array( 'op' => 'add', 'from' => null, 'to' => $j++ );
                }
                else
                {
                    $raw[] = array( 'op' => 'remove', 'from' => $i++, 'to' => null );
                }
            }
        }

        // pair the removes and adds of one run (between two kept blocks) by type, in order: a change
        $out = array();
        $count = count( $raw );
        for ( $k = 0; $k < $count; )
        {
            if ( $raw[$k]['op'] === 'keep' )
            {
                $out[] = $raw[$k++];
                continue;
            }
            $removes = array();
            $adds = array();
            while ( $k < $count && $raw[$k]['op'] !== 'keep' )
            {
                if ( $raw[$k]['op'] === 'remove' )
                    $removes[] = $raw[$k];
                else
                    $adds[] = $raw[$k];
                $k++;
            }
            $usedRemoves = array();
            foreach ( $adds as $add )
            {
                $paired = null;
                foreach ( $removes as $r => $remove )
                {
                    if ( isset( $usedRemoves[$r] ) )
                        continue;
                    if ( self::typeOf( $a[$remove['from']] ) === self::typeOf( $b[$add['to']] ) )
                    {
                        $paired = $r;
                        break;
                    }
                }
                if ( $paired === null )
                {
                    $out[] = $add;
                    continue;
                }
                $usedRemoves[$paired] = true;
                $out[] = array( 'op' => 'change', 'from' => $removes[$paired]['from'], 'to' => $add['to'] );
            }
            foreach ( $removes as $r => $remove )
                if ( !isset( $usedRemoves[$r] ) )
                    $out[] = $remove;
        }
        return $out;
    }

    /**
     * The fields of two blocks of one type that differ: name, view_type, item_view_type, parameters.<name>,
     * collection(s), placeholders.<name>, legacy_parameters.<name>.
     */
    protected static function fields( array $a, array $b )
    {
        $changes = array();
        foreach ( array( 'name', 'view_type', 'item_view_type' ) as $field )
        {
            $from = isset( $a[$field] ) ? (string)$a[$field] : '';
            $to = isset( $b[$field] ) ? (string)$b[$field] : '';
            if ( $from !== $to )
                $changes[] = array( 'field' => $field, 'from' => $from, 'to' => $to );
        }
        foreach ( array( 'parameters', 'legacy_parameters', 'placeholders' ) as $group )
        {
            $from = isset( $a[$group] ) ? self::toArray( $a[$group] ) : array();
            $to = isset( $b[$group] ) ? self::toArray( $b[$group] ) : array();
            $names = array_unique( array_merge( array_keys( $from ), array_keys( $to ) ) );
            sort( $names );
            foreach ( $names as $name )
            {
                $x = array_key_exists( $name, $from ) ? $from[$name] : null;
                $y = array_key_exists( $name, $to ) ? $to[$name] : null;
                if ( self::key( $x ) !== self::key( $y ) )
                    $changes[] = array( 'field' => $group . '.' . $name, 'from' => $group === 'placeholders' ? self::count( $x ) : $x,
                                        'to' => $group === 'placeholders' ? self::count( $y ) : $y );
            }
        }
        foreach ( array( 'display', 'collection', 'collections' ) as $field )
        {
            $from = isset( $a[$field] ) ? $a[$field] : null;
            $to = isset( $b[$field] ) ? $b[$field] : null;
            if ( self::key( $from ) !== self::key( $to ) )
                $changes[] = array( 'field' => $field, 'from' => $from, 'to' => $to );
        }
        return $changes;
    }

    /** "3 blocks" for a placeholder's list */
    protected static function count( $blocks )
    {
        return $blocks === null ? null : count( (array)$blocks ) . ' block(s)';
    }

    protected static function typeOf( $block )
    {
        return is_array( $block ) && isset( $block['type'] ) ? (string)$block['type'] : '';
    }

    protected static function label( $block )
    {
        if ( !is_array( $block ) )
            return '';
        if ( isset( $block['name'] ) && (string)$block['name'] !== '' )
            return self::cut( (string)$block['name'] );
        $parameters = isset( $block['parameters'] ) ? self::toArray( $block['parameters'] ) : array();
        foreach ( array( 'title', 'label', 'text' ) as $field )
            if ( isset( $parameters[$field] ) && is_scalar( $parameters[$field] ) && (string)$parameters[$field] !== '' )
                return self::cut( (string)$parameters[$field] );
        return '';
    }

    protected static function cut( $text )
    {
        $text = trim( preg_replace( '/\s+/', ' ', strip_tags( $text ) ) );
        if ( function_exists( 'mb_strlen' ) && mb_strlen( $text, 'UTF-8' ) > 60 )
            return mb_substr( $text, 0, 57, 'UTF-8' ) . '...';
        return strlen( $text ) > 60 ? substr( $text, 0, 57 ) . '...' : $text;
    }

    protected static function linkText( $link )
    {
        if ( !$link )
            return '(none)';
        return ( isset( $link['layout'] ) ? $link['layout'] : '?' ) . '/' . ( isset( $link['zone'] ) ? $link['zone'] : '?' );
    }

    protected static function show( $value )
    {
        if ( $value === null )
            return '(none)';
        if ( is_bool( $value ) )
            return $value ? 'true' : 'false';
        return '"' . (string)$value . '"';
    }

    /**
     * A comparable key of any value: objects as arrays, keys of objects sorted, scalars kept as they are.
     */
    public static function key( $value )
    {
        return json_encode( self::canonical( $value ), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
    }

    protected static function canonical( $value )
    {
        if ( is_object( $value ) )
            $value = get_object_vars( $value );
        if ( !is_array( $value ) )
            return $value;
        $isList = $value === array() || array_keys( $value ) === range( 0, count( $value ) - 1 );
        $out = array();
        foreach ( $value as $k => $v )
            $out[$k] = self::canonical( $v );
        if ( !$isList )
            ksort( $out );
        return $out;
    }

    /** Objects (decoded JSON) as arrays, all the way down */
    protected static function deep( $value )
    {
        if ( is_object( $value ) )
            $value = get_object_vars( $value );
        if ( is_array( $value ) )
            foreach ( $value as $k => $v )
                $value[$k] = self::deep( $v );
        return $value;
    }

    protected static function toArray( $value )
    {
        if ( is_object( $value ) )
            return get_object_vars( $value );
        return is_array( $value ) ? $value : array();
    }
}
