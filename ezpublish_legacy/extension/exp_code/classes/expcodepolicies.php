<?php
/**
 * File containing the expCodePolicies class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The Designer role of Exponential Code: visual/read, visual/edit and visual/publish limited to design files
 * (Scope=design), nothing else of the visual module. Administrators (*\/*) already have every function; editors get
 * nothing. plan() lists what is missing, apply() adds it (./console exp:addcodepolicies, a dry run unless --apply).
 */
class expCodePolicies
{
    const ROLE_NAME = 'Designer';

    /** @return array[] module, function, limitations */
    public static function designerPolicies()
    {
        return array(
            array( 'module' => 'visual', 'function' => 'read', 'limitations' => array( 'Scope' => array( 'design' ) ) ),
            array( 'module' => 'visual', 'function' => 'edit', 'limitations' => array( 'Scope' => array( 'design' ) ) ),
            array( 'module' => 'visual', 'function' => 'publish', 'limitations' => array( 'Scope' => array( 'design' ) ) ),
        );
    }

    /**
     * What is missing: the role itself and each policy it lacks.
     *
     * @param string $roleName
     * @return array( 'role' => bool (exists), 'add' => array[] )
     */
    public static function plan( $roleName = self::ROLE_NAME )
    {
        $role = eZRole::fetchByName( $roleName );
        $have = array();
        if ( $role )
        {
            foreach ( (array)$role->policyList() as $policy )
                $have[] = $policy->attribute( 'module_name' ) . '/' . $policy->attribute( 'function_name' );
        }
        $add = array();
        foreach ( self::designerPolicies() as $p )
            if ( !in_array( $p['module'] . '/' . $p['function'], $have, true ) && !in_array( $p['module'] . '/*', $have, true ) && !in_array( '*/*', $have, true ) )
                $add[] = $p;
        return array( 'role' => (bool)$role, 'add' => $add );
    }

    /**
     * Creates the role when missing and adds the missing policies.
     *
     * @param string $roleName
     * @return string[] what was done
     */
    public static function apply( $roleName = self::ROLE_NAME )
    {
        $done = array();
        $plan = self::plan( $roleName );
        $role = eZRole::fetchByName( $roleName );
        if ( !$role )
        {
            $role = eZRole::create( $roleName );
            $role->store();
            $done[] = "created the role $roleName";
        }
        foreach ( $plan['add'] as $p )
        {
            $role->appendPolicy( $p['module'], $p['function'], $p['limitations'] );
            $done[] = "added {$p['module']}/{$p['function']} (Scope " . implode( ', ', $p['limitations']['Scope'] ) . ')';
        }
        eZRole::expireCache();
        return $done;
    }
}
