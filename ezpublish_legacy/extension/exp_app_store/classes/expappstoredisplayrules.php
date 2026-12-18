<?php
/**
 * File containing the expAppStoreDisplayRules class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * Which apps the App Store shows: appstore.ini [DisplayRules]. Every list the store shows of apps it does not
 * already have installed (Discover, Categories, Downloads, Search, an app's page, the featured row and the curated
 * entries) passes through filter(), whatever source it came from, so a registry or Packagist can never put an
 * arbitrary package in front of a visitor. Library and Updates list what this site already has: they are never
 * filtered, they only carry the status (a deprecated app with its "replaced by" note).
 *
 * The rules, in the order decide() checks them (the first one that hides an app is the reason given):
 *
 *   exclude-package    ExcludePackages[]: these names never show
 *   default-installed  DefaultInstalledPackages[], plus what this installation has as a Composer requirement of
 *                      KernelPackages[] (the kernel, the php-floor) when HideKernelRequirements=enabled. Applied
 *                      here when ExclusionMode=separate; with ExclusionMode=combined it acts only through the
 *                      allow list (below). A component package (ComponentPatterns[]) installed by default is
 *                      hidden in either mode.
 *   exclude-pattern    ExcludePatterns[]: a glob (zetacomponents/*) or a regular expression (#^se7enxweb/ezc#)
 *                      on vendor/name
 *   exclude-type       ExcludeTypes[]: these Composer types never show
 *   type               the Composer type must be exponential-extension (ezpublish-legacy-extension too when
 *                      AllowLegacyType=enabled, exponential-client-app too while AllowClientApps=enabled)
 *   status             the official status must be one of AllowedStatuses[] (supported, approved); deprecated
 *                      never shows here
 *   approval           RequireApproval=enabled: the name must be on ApprovedPackages[] (combined mode: and not be
 *                      installed by default)
 *
 * The official status of a package, first one found: PackageStatus[<name>] (the store's own list), the
 * package's metadata (composer.json extra.exponential.status, read by the sources), what this site has installed
 * (ezinfo.php 'Official status', extension.xml <status>, composer.json extra.exponential.status), and last
 * ApprovedImpliesStatus for a package on ApprovedPackages[] that states none.
 */
class expAppStoreDisplayRules
{
    /** The official statuses (lower case) and the label of each */
    const STATUSES = array( 'supported' => 'Supported', 'approved' => 'Approved', 'community' => 'Community Project', 'deprecated' => 'Deprecated' );

    /** The rules in the order they are checked */
    const RULES = array( 'exclude-package', 'default-installed', 'exclude-pattern', 'exclude-type', 'platform-bundle', 'type', 'status', 'approval' );

    /** @var string|null the installation root whose composer.json and composer.lock are read (the tests set it) */
    public static $root = null;

    /** @var array|null the default-installed names of this request */
    protected static $defaults = null;

    /** @var array|null name => installed library row (the tests set it; else the catalogue's) */
    public static $installed = null;

    /** @var string[] patterns that are not valid regular expressions, for the panel */
    public static $patternErrors = array();

    /** Forgets what was read in this request (a persistent worker, the tests) */
    public static function reset()
    {
        self::$defaults = null;
        self::$patternErrors = array();
    }

    protected static function setting( $name, $default = null )
    {
        return expAppStore::setting( 'DisplayRules', $name, $default );
    }

    protected static function flag( $name, $default )
    {
        return (string)self::setting( $name, $default ) === 'enabled';
    }

    /** A list setting as lower-case, trimmed, non-empty strings */
    protected static function names( $name )
    {
        $list = array();
        foreach ( (array)self::setting( $name, array() ) as $value )
        {
            $value = strtolower( trim( (string)$value ) );
            if ( $value !== '' )
            {
                $list[] = $value;
            }
        }
        return array_values( array_unique( $list ) );
    }

    /** A pattern list as written (a regular expression keeps its case and flags), trimmed, non-empty */
    protected static function patterns( $name )
    {
        $list = array();
        foreach ( (array)self::setting( $name, array() ) as $value )
        {
            $value = trim( (string)$value );
            if ( $value !== '' )
            {
                $list[] = $value;
            }
        }
        return array_values( array_unique( $list ) );
    }

    /** Whether the rules are on at all ([DisplayRules] Enabled, default enabled) */
    public static function enabled()
    {
        return self::flag( 'Enabled', 'enabled' );
    }

    public static function requireApproval()
    {
        return self::flag( 'RequireApproval', 'enabled' );
    }

    /** separate or combined */
    public static function exclusionMode()
    {
        return (string)self::setting( 'ExclusionMode', 'separate' ) === 'combined' ? 'combined' : 'separate';
    }

    public static function approved()
    {
        return self::names( 'ApprovedPackages' );
    }

    /** The Composer types the type gate lets through */
    public static function allowedTypes()
    {
        $types = array( 'exponential-extension' );
        if ( self::flag( 'AllowLegacyType', 'disabled' ) )
        {
            $types[] = 'ezpublish-legacy-extension';
        }
        // apps for phones, desktops and the browser (the source type apps): listed, never installed
        if ( self::flag( 'AllowClientApps', 'enabled' ) )
        {
            $types[] = 'exponential-client-app';
        }
        return $types;
    }

    public static function allowedStatuses()
    {
        $statuses = array_values( array_intersect( self::names( 'AllowedStatuses' ), array( 'supported', 'approved' ) ) );
        $statuses = $statuses ? $statuses : array( 'supported', 'approved' );
        // an Official Community Project is published but never shown in the stores, unless ShowCommunity=enabled (for
        // later, case by case)
        if ( self::flag( 'ShowCommunity', 'disabled' ) )
        {
            $statuses[] = 'community';
        }
        return $statuses;
    }

    /**
     * The packages this installation has by default: DefaultInstalledPackages[], and with
     * HideKernelRequirements=enabled every Composer requirement of the KernelPackages[] (the kernel's own
     * composer.json when this installation is the kernel, and the kernel and php-floor entries of composer.lock).
     *
     * @return array name => where it comes from ('list' or the package that requires it)
     */
    public static function defaultInstalled()
    {
        if ( self::$defaults !== null )
        {
            return self::$defaults;
        }
        $defaults = array();
        foreach ( self::names( 'DefaultInstalledPackages' ) as $name )
        {
            $defaults[$name] = 'list';
        }
        if ( self::flag( 'HideKernelRequirements', 'enabled' ) )
        {
            foreach ( self::kernelRequirements() as $name => $by )
            {
                if ( !isset( $defaults[$name] ) )
                {
                    $defaults[$name] = $by;
                }
            }
        }
        return self::$defaults = $defaults;
    }

    /**
     * name => the kernel package that requires it, from this installation's composer.json and composer.lock.
     */
    public static function kernelRequirements()
    {
        $kernel = self::names( 'KernelPackages' );
        if ( !$kernel )
        {
            return array();
        }
        $root = self::$root !== null ? rtrim( self::$root, '/' ) : expAppStore::root();
        $found = array();
        $add = function ( $by, $require ) use ( &$found )
        {
            foreach ( array_keys( is_array( $require ) ? $require : array() ) as $name )
            {
                $name = strtolower( (string)$name );
                if ( strpos( $name, '/' ) !== false && !isset( $found[$name] ) )
                {
                    $found[$name] = $by;
                }
            }
        };
        // the kernel packages this installation has are installed by default themselves, and so is what they require
        $present = array();
        $json = expAppStore::readJson( $root . '/composer.json' );
        if ( $json && isset( $json['name'] ) && in_array( strtolower( (string)$json['name'] ), $kernel, true ) )
        {
            $present[] = strtolower( (string)$json['name'] );
            $add( strtolower( (string)$json['name'] ), isset( $json['require'] ) ? $json['require'] : array() );
        }
        $lock = expAppStore::readJson( $root . '/composer.lock' );
        foreach ( array( 'packages', 'packages-dev' ) as $section )
        {
            foreach ( $lock && isset( $lock[$section] ) && is_array( $lock[$section] ) ? $lock[$section] : array() as $package )
            {
                $name = isset( $package['name'] ) ? strtolower( (string)$package['name'] ) : '';
                if ( in_array( $name, $kernel, true ) )
                {
                    $present[] = $name;
                    $add( $name, isset( $package['require'] ) ? $package['require'] : array() );
                }
            }
        }
        foreach ( $present as $name )
        {
            if ( !isset( $found[$name] ) )
            {
                $found[$name] = $name;
            }
        }
        return $found;
    }

    /**
     * Whether $name matches one of $patterns: a glob (* ? [..]) or a regular expression written between two equal
     * delimiters (/../, #..#, ~..~, with flags). Invalid expressions never match and are listed in $patternErrors.
     *
     * @return string the pattern that matched, '' for none
     */
    public static function matchPattern( $name, array $patterns )
    {
        foreach ( $patterns as $pattern )
        {
            $pattern = trim( (string)$pattern );
            if ( $pattern === '' )
            {
                continue;
            }
            if ( preg_match( '/^([\/#~]).+\1[imsxuU]*$/s', $pattern ) )
            {
                $result = @preg_match( $pattern, $name );
                if ( $result === false )
                {
                    self::$patternErrors[$pattern] = $pattern;
                    continue;
                }
                if ( $result === 1 )
                {
                    return $pattern;
                }
                continue;
            }
            if ( fnmatch( strtolower( $pattern ), $name ) )
            {
                return $pattern;
            }
        }
        return '';
    }

    /** Lower case, one of STATUSES, '' for anything else */
    public static function normaliseStatus( $status )
    {
        $status = strtolower( trim( preg_replace( '/\s+/', ' ', (string)$status ) ) );
        // the fourth status (owner, 2026-12-03): Official Community Project, written 'community' in composer.json and
        // 'Community Project' in ezinfo.php
        if ( in_array( $status, array( 'community project', 'official community project', 'community-project' ), true ) )
        {
            $status = 'community';
        }
        return isset( self::STATUSES[$status] ) ? $status : '';
    }

    /**
     * The official status and replacement stated by an extension directory: ezinfo.php 'Official status' and
     * 'Replaced by', extension.xml <status> and <replaced_by>, composer.json extra.exponential.status and
     * replaced-by (the first one that states it).
     *
     * @return array hash status, replaced_by
     */
    public static function extensionStatus( $path )
    {
        $result = array( 'status' => '', 'replaced_by' => '' );
        $path = rtrim( (string)$path, '/' );
        if ( $path === '' || !is_dir( $path ) )
        {
            return $result;
        }
        if ( is_file( $path . '/ezinfo.php' ) )
        {
            $text = (string)file_get_contents( $path . '/ezinfo.php' );
            if ( preg_match( '#[\'"]Official status[\'"]\s*=>\s*[\'"]([^\'"]+)[\'"]#', $text, $m ) )
            {
                $result['status'] = self::normaliseStatus( $m[1] );
            }
            if ( preg_match( '#[\'"]Replaced by[\'"]\s*=>\s*[\'"]([^\'"]*)[\'"]#', $text, $m ) )
            {
                $result['replaced_by'] = trim( $m[1] );
            }
        }
        if ( is_file( $path . '/extension.xml' ) )
        {
            $text = (string)file_get_contents( $path . '/extension.xml' );
            if ( $result['status'] === '' && preg_match( '#<status>\s*([^<]+?)\s*</status>#', $text, $m ) )
            {
                $result['status'] = self::normaliseStatus( $m[1] );
            }
            if ( $result['replaced_by'] === '' && preg_match( '#<replaced_by>\s*([^<]+?)\s*</replaced_by>#', $text, $m ) )
            {
                $result['replaced_by'] = $m[1];
            }
        }
        if ( is_file( $path . '/composer.json' ) )
        {
            $json = json_decode( (string)file_get_contents( $path . '/composer.json' ), true );
            $meta = self::metadataStatus( is_array( $json ) && isset( $json['extra'] ) && is_array( $json['extra'] ) ? $json['extra'] : array() );
            $result['status'] = $result['status'] !== '' ? $result['status'] : $meta['status'];
            $result['replaced_by'] = $result['replaced_by'] !== '' ? $result['replaced_by'] : $meta['replaced_by'];
        }
        return $result;
    }

    /**
     * The status and replacement a composer.json "extra" states: extra.exponential.status and
     * extra.exponential.replaced-by (replaced_by is read as well).
     *
     * @return array hash status, replaced_by
     */
    public static function metadataStatus( array $extra )
    {
        $exp = isset( $extra['exponential'] ) && is_array( $extra['exponential'] ) ? $extra['exponential'] : array();
        $replaced = '';
        foreach ( array( 'replaced-by', 'replaced_by' ) as $key )
        {
            if ( isset( $exp[$key] ) && is_string( $exp[$key] ) && trim( $exp[$key] ) !== '' )
            {
                $replaced = trim( $exp[$key] );
                break;
            }
        }
        return array( 'status' => isset( $exp['status'] ) && is_string( $exp['status'] ) ? self::normaliseStatus( $exp['status'] ) : '',
                      'replaced_by' => $replaced );
    }

    /** name => installed row, for the status this site's copy states */
    protected static function installedRows()
    {
        if ( self::$installed !== null )
        {
            return self::$installed;
        }
        return class_exists( 'eZSys' ) && class_exists( 'expAppStoreCatalog' ) ? expAppStoreCatalog::installed() : array();
    }

    /**
     * The official status of an app: hash status ('' when nobody states one), replaced_by, from (store, metadata,
     * installed, approved-list, none).
     */
    public static function status( array $app )
    {
        $name = isset( $app['name'] ) ? strtolower( (string)$app['name'] ) : '';
        $listed = array_change_key_case( (array)self::setting( 'PackageStatus', array() ), CASE_LOWER );
        $replacements = array_change_key_case( (array)self::setting( 'ReplacedBy', array() ), CASE_LOWER );
        $replaced = isset( $replacements[$name] ) ? trim( (string)$replacements[$name] ) : '';
        $metaReplaced = isset( $app['replaced_by'] ) ? trim( (string)$app['replaced_by'] ) : '';

        if ( isset( $listed[$name] ) && self::normaliseStatus( $listed[$name] ) !== '' )
        {
            return array( 'status' => self::normaliseStatus( $listed[$name] ), 'replaced_by' => $replaced !== '' ? $replaced : $metaReplaced, 'from' => 'store' );
        }
        if ( isset( $app['status'] ) && self::normaliseStatus( $app['status'] ) !== '' )
        {
            return array( 'status' => self::normaliseStatus( $app['status'] ), 'replaced_by' => $replaced !== '' ? $replaced : $metaReplaced, 'from' => 'metadata' );
        }
        $installed = self::installedRows();
        if ( $name !== '' && isset( $installed[$name] ) )
        {
            $row = $installed[$name];
            $local = isset( $row['status'] ) ? array( 'status' => (string)$row['status'], 'replaced_by' => isset( $row['replaced_by'] ) ? (string)$row['replaced_by'] : '' )
                : ( !empty( $row['extension'] ) && class_exists( 'eZExtension' )
                    ? self::extensionStatus( eZExtension::baseDirectory() . '/' . $row['extension'] ) : array( 'status' => '', 'replaced_by' => '' ) );
            if ( self::normaliseStatus( $local['status'] ) !== '' )
            {
                return array( 'status' => self::normaliseStatus( $local['status'] ), 'replaced_by' => $replaced !== '' ? $replaced : $local['replaced_by'], 'from' => 'installed' );
            }
        }
        $implied = self::normaliseStatus( self::setting( 'ApprovedImpliesStatus', 'approved' ) );
        if ( $implied !== '' && $implied !== 'deprecated' && in_array( $name, self::approved(), true ) )
        {
            return array( 'status' => $implied, 'replaced_by' => $replaced, 'from' => 'approved-list' );
        }
        return array( 'status' => '', 'replaced_by' => $replaced, 'from' => 'none' );
    }

    /**
     * The decision for one app on the store's lists: hash shown, rule (the rule that hides it, '' when shown),
     * reason, status, status_label, replaced_by, status_from, checks (one per rule: rule, result pass|hide|skip,
     * text), in the order of RULES.
     */
    public static function decide( array $app )
    {
        $name = isset( $app['name'] ) ? strtolower( (string)$app['name'] ) : '';
        $type = isset( $app['type'] ) ? strtolower( (string)$app['type'] ) : '';
        $status = self::status( $app );
        $decision = array( 'name' => $name, 'shown' => true, 'rule' => '', 'reason' => '', 'status' => $status['status'],
                           'status_label' => $status['status'] !== '' ? self::STATUSES[$status['status']] : '',
                           'replaced_by' => $status['replaced_by'], 'status_from' => $status['from'], 'checks' => array() );
        $check = function ( $rule, $result, $text ) use ( &$decision )
        {
            $decision['checks'][] = array( 'rule' => $rule, 'result' => $result, 'text' => $text );
            if ( $result === 'hide' && $decision['shown'] )
            {
                $decision['shown'] = false;
                $decision['rule'] = $rule;
                $decision['reason'] = $text;
            }
        };
        if ( !self::enabled() )
        {
            foreach ( self::RULES as $rule )
            {
                $check( $rule, 'skip', 'Display rules are off ([DisplayRules] Enabled=disabled)' );
            }
            return $decision;
        }

        $check( 'exclude-package', in_array( $name, self::names( 'ExcludePackages' ), true ) ? 'hide' : 'pass',
                in_array( $name, self::names( 'ExcludePackages' ), true ) ? 'Listed in ExcludePackages[]' : 'Not in ExcludePackages[]' );

        $defaults = self::defaultInstalled();
        $isDefault = $name !== '' && isset( $defaults[$name] );
        $component = self::matchPattern( $name, self::patterns( 'ComponentPatterns' ) );
        $by = $isDefault ? ( $defaults[$name] === 'list' ? 'DefaultInstalledPackages[]' : 'a requirement of ' . $defaults[$name] ) : '';
        if ( $isDefault && ( self::exclusionMode() === 'separate' || $component !== '' ) )
        {
            $check( 'default-installed', 'hide', 'Installed by default (' . $by . ')' . ( $component !== '' ? ', a component package (' . $component . ')' : '' ) );
        }
        elseif ( $isDefault )
        {
            $check( 'default-installed', 'pass', 'Installed by default (' . $by . '); ExclusionMode=combined applies it through the allow list' );
        }
        else
        {
            $check( 'default-installed', 'pass', 'Not installed by default' );
        }

        $pattern = self::matchPattern( $name, self::patterns( 'ExcludePatterns' ) );
        $check( 'exclude-pattern', $pattern !== '' ? 'hide' : 'pass', $pattern !== '' ? 'Matches ExcludePatterns[] ' . $pattern : 'Matches no ExcludePatterns[]' );

        $excludedType = $type !== '' && in_array( $type, self::names( 'ExcludeTypes' ), true );
        $check( 'exclude-type', $excludedType ? 'hide' : 'pass', $excludedType ? 'Its type ' . $type . ' is in ExcludeTypes[]' : 'Its type is not in ExcludeTypes[]' );

        // eZ Platform, Ibexa and Exponential Platform bundles (Symfony bundles of exponential-platform, legacy, nexus,
        // plain): not offered in the
        // App Store at this time (owner, 2026-12-03); ShowPlatformBundles=enabled lets them through to the gates below
        if ( self::flag( 'ShowPlatformBundles', 'disabled' ) )
        {
            $check( 'platform-bundle', 'skip', 'ShowPlatformBundles=enabled' );
        }
        else
        {
            $bundleType = $type !== '' && in_array( $type, self::names( 'PlatformBundleTypes' ), true );
            $bundleName = self::matchPattern( $name, self::patterns( 'PlatformBundlePatterns' ) );
            $check( 'platform-bundle', $bundleType || $bundleName !== '' ? 'hide' : 'pass', $bundleType || $bundleName !== ''
                ? 'eZ Platform and Exponential Platform bundles: not offered at this time (' . ( $bundleType ? 'type ' . $type : $bundleName ) . ')'
                : 'Not a platform bundle' );
        }

        $allowed = self::allowedTypes();
        $check( 'type', in_array( $type, $allowed, true ) ? 'pass' : 'hide',
                in_array( $type, $allowed, true ) ? 'Type ' . $type
                    : ( $type === '' ? 'No Composer type is known' : 'Type ' . $type . ' is not ' . implode( ' or ', $allowed ) ) );

        if ( $status['status'] === 'deprecated' )
        {
            $check( 'status', 'hide', 'Deprecated' . ( $status['replaced_by'] !== '' ? ', replaced by ' . $status['replaced_by'] : '' ) );
        }
        elseif ( $status['status'] === '' )
        {
            $check( 'status', 'hide', 'No official status is stated' );
        }
        else
        {
            $ok = in_array( $status['status'], self::allowedStatuses(), true );
            $check( 'status', $ok ? 'pass' : 'hide', self::STATUSES[$status['status']] . ' (' . $status['from'] . ')'
                . ( $ok ? '' : ( $status['status'] === 'community' ? ': never shown while ShowCommunity=disabled' : ' is not in AllowedStatuses[]' ) ) );
        }

        if ( self::requireApproval() )
        {
            $onList = in_array( $name, self::approved(), true );
            if ( !$onList )
            {
                $check( 'approval', 'hide', 'Not on ApprovedPackages[]' );
            }
            elseif ( $isDefault && self::exclusionMode() === 'combined' )
            {
                $check( 'approval', 'hide', 'On ApprovedPackages[], but installed by default (ExclusionMode=combined)' );
            }
            else
            {
                $check( 'approval', 'pass', 'On ApprovedPackages[]' );
            }
        }
        else
        {
            $check( 'approval', 'skip', 'RequireApproval=disabled' );
        }
        return $decision;
    }

    /**
     * Whether an installed app (a Library or Updates row, annotated) is left out there: a deprecated package is shown
     * nowhere while the rules are on, not even to a site that has it. Every other installed package stays, approved
     * or not.
     */
    public static function hiddenAsDeprecated( array $row )
    {
        return self::enabled() && isset( $row['status'] ) && $row['status'] === 'deprecated';
    }

    public static function isShown( array $app )
    {
        $decision = self::decide( $app );
        return $decision['shown'];
    }

    /**
     * The apps of a list that the rules let through, each with its status, status_label and replaced_by; keys
     * are kept.
     */
    public static function filter( array $apps )
    {
        $shown = array();
        foreach ( $apps as $key => $app )
        {
            if ( !is_array( $app ) )
            {
                continue;
            }
            $decision = self::decide( $app );
            if ( $decision['shown'] )
            {
                $shown[$key] = self::annotate( $app, $decision );
            }
        }
        return $shown;
    }

    /** $app with status, status_label and replaced_by set (from $decision, or decided now) */
    public static function annotate( array $app, $decision = null )
    {
        if ( $decision === null )
        {
            $decision = self::decide( $app );
        }
        $app['status'] = $decision['status'];
        $app['status_label'] = $decision['status_label'];
        $app['replaced_by'] = $decision['replaced_by'];
        return $app;
    }

    /**
     * For the Display rules panel: each rule with its setting and how many apps of $apps it hides (the first rule
     * that hides an app counts it), the totals, and the rules' settings as they are.
     */
    public static function report( array $apps )
    {
        $hidden = array_fill_keys( self::RULES, 0 );
        $shown = 0;
        foreach ( $apps as $app )
        {
            if ( !is_array( $app ) )
            {
                continue;
            }
            $decision = self::decide( $app );
            if ( $decision['shown'] )
            {
                $shown++;
            }
            else
            {
                $hidden[$decision['rule']]++;
            }
        }
        $defaults = self::defaultInstalled();
        $list = function ( array $values ) { return $values ? implode( ', ', $values ) : '-'; };
        $rules = array(
            array( 'rule' => 'exclude-package', 'label' => 'Excluded packages', 'setting' => 'ExcludePackages[]', 'value' => $list( self::names( 'ExcludePackages' ) ) ),
            array( 'rule' => 'default-installed', 'label' => 'Installed by default', 'setting' => 'DefaultInstalledPackages[], HideKernelRequirements, ExclusionMode',
                   'value' => count( $defaults ) . ' packages; HideKernelRequirements=' . ( self::flag( 'HideKernelRequirements', 'enabled' ) ? 'enabled' : 'disabled' )
                       . '; ExclusionMode=' . self::exclusionMode() . '; ComponentPatterns: ' . $list( self::patterns( 'ComponentPatterns' ) ) ),
            array( 'rule' => 'exclude-pattern', 'label' => 'Excluded patterns', 'setting' => 'ExcludePatterns[]', 'value' => $list( self::patterns( 'ExcludePatterns' ) ) ),
            array( 'rule' => 'exclude-type', 'label' => 'Excluded types', 'setting' => 'ExcludeTypes[]', 'value' => $list( self::names( 'ExcludeTypes' ) ) ),
            array( 'rule' => 'platform-bundle', 'label' => 'Platform bundles (eZ Platform and Exponential Platform): not offered at this time',
                   'setting' => 'ShowPlatformBundles, PlatformBundleTypes[], PlatformBundlePatterns[]',
                   'value' => self::flag( 'ShowPlatformBundles', 'disabled' ) ? 'ShowPlatformBundles=enabled: offered'
                       : 'types ' . $list( self::names( 'PlatformBundleTypes' ) ) . '; names ' . $list( self::patterns( 'PlatformBundlePatterns' ) ) ),
            array( 'rule' => 'type', 'label' => 'Type gate', 'setting' => 'AllowLegacyType', 'value' => implode( ', ', self::allowedTypes() ) ),
            array( 'rule' => 'status', 'label' => 'Status gate', 'setting' => 'AllowedStatuses[], ShowCommunity, PackageStatus[], ApprovedImpliesStatus',
                   'value' => implode( ', ', self::allowedStatuses() ) ),
            array( 'rule' => 'approval', 'label' => 'Allow list', 'setting' => 'RequireApproval, ApprovedPackages[]',
                   'value' => ( self::requireApproval() ? 'RequireApproval=enabled: ' : 'RequireApproval=disabled; ' ) . $list( self::approved() ) ),
        );
        foreach ( $rules as $key => $rule )
        {
            $rules[$key]['hidden'] = $hidden[$rule['rule']];
        }
        return array( 'enabled' => self::enabled(), 'rules' => $rules, 'total' => $shown + array_sum( $hidden ), 'shown' => $shown,
                      'hidden' => array_sum( $hidden ), 'approved' => self::approved(), 'require_approval' => self::requireApproval(),
                      'mode' => self::exclusionMode(), 'pattern_errors' => array_values( self::$patternErrors ),
                      'key' => self::settingsKey() );
    }

    /** A hash of every [DisplayRules] setting, for cache keys */
    public static function settingsKey()
    {
        $values = array();
        foreach ( array( 'Enabled', 'RequireApproval', 'ApprovedPackages', 'AllowLegacyType', 'AllowedStatuses', 'PackageStatus', 'ReplacedBy',
                         'ApprovedImpliesStatus', 'ShowCommunity', 'ShowPlatformBundles', 'PlatformBundleTypes', 'PlatformBundlePatterns', 'DefaultInstalledPackages', 'HideKernelRequirements', 'KernelPackages', 'ExclusionMode',
                         'ComponentPatterns', 'ExcludePatterns', 'ExcludeTypes', 'ExcludePackages' ) as $name )
        {
            $values[$name] = self::setting( $name, null );
        }
        return sha1( serialize( $values ) );
    }
}
