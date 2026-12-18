<?php
/**
 * File containing the expCodeOverrideWizard class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The "New override" wizard: for a source template (/node/view/full.tpl), conditions (class_identifier=article ...),
 * a rule name and a target chosen per action (a siteaccess, an extension, or an extension's siteaccess settings),
 * it writes the new template file (a copy of the file that wins for the source now) into the target's design and the
 * override.ini block through expIniEditor (with its backup), then clears the override caches. plan() shows both
 * without writing.
 */
class expCodeOverrideWizard
{
    /** Condition keys the override system knows */
    const KEYS = array( 'class', 'class_identifier', 'class_group', 'node', 'parent_node', 'object', 'section', 'section_identifier',
                        'depth', 'url_alias', 'viewmode', 'remote_id', 'node_remote_id', 'parent_class_identifier', 'parent_class_id',
                        'parent_node_remote_id', 'parent_object_remote_id', 'state', 'state_identifier', 'navigation_part_identifier' );

    /** @var expCodeWorkspace */
    protected $workspace;

    public function __construct( expCodeWorkspace $workspace )
    {
        $this->workspace = $workspace;
    }

    /**
     * The targets: siteaccess:<sa> for each siteaccess, extension:<ext> for each active extension with a design folder.
     *
     * @return array[] spec, label
     */
    public static function targets()
    {
        $out = array();
        foreach ( expCodeOverrides::siteAccesses() as $sa )
            $out[] = array( 'spec' => 'siteaccess:' . $sa, 'label' => 'settings/siteaccess/' . $sa );
        foreach ( (array)eZExtension::activeExtensions() as $ext )
            if ( is_dir( eZSys::rootDir() . '/extension/' . $ext . '/design' ) )
                $out[] = array( 'spec' => 'extension:' . $ext, 'label' => 'extension/' . $ext . '/settings' );
        return $out;
    }

    /**
     * Checks the request and works out the file, the design and the INI block.
     *
     * @param array $r source, conditions (key => value), name, target, design (optional), file (optional, relative to
     *                 override/templates), siteAccess (whose rules and design are meant)
     * @return array
     * @throws expCodeException 400
     */
    public function prepare( array $r )
    {
        $source = '/' . ltrim( isset( $r['source'] ) ? (string)$r['source'] : '', '/' );
        if ( !preg_match( '#^/[a-z0-9_/\-]+\.tpl$#i', $source ) )
            throw new expCodeException( 400, 'The source template is not valid.' );
        $name = isset( $r['name'] ) ? (string)$r['name'] : '';
        if ( !preg_match( '/^[A-Za-z][A-Za-z0-9_]{1,60}$/', $name ) )
            throw new expCodeException( 400, 'The rule name must be letters, digits and underscores.' );
        $conditions = array();
        foreach ( isset( $r['conditions'] ) && is_array( $r['conditions'] ) ? $r['conditions'] : array() as $k => $v )
        {
            if ( !in_array( $k, self::KEYS, true ) || !preg_match( '/^[A-Za-z0-9_\-\/.]{1,120}$/', (string)$v ) )
                throw new expCodeException( 400, 'The condition %key is not valid.', array( 'key' => (string)$k ) );
            $conditions[$k] = (string)$v;
        }
        $target = isset( $r['target'] ) ? (string)$r['target'] : '';
        $valid = array_column( self::targets(), 'spec' );
        if ( !in_array( $target, $valid, true ) )
            throw new expCodeException( 400, 'The target is not valid.' );
        $siteAccess = strpos( $target, 'siteaccess:' ) === 0 ? substr( $target, 11 ) : ( isset( $r['siteAccess'] ) ? (string)$r['siteAccess'] : '' );
        if ( $siteAccess === '' || !in_array( $siteAccess, expCodeOverrides::siteAccesses(), true ) )
            throw new expCodeException( 400, 'Choose the siteaccess the rule is for.' );
        $design = isset( $r['design'] ) && preg_match( '/^[a-z0-9_]+$/i', (string)$r['design'] ) ? (string)$r['design']
                : (string)eZSiteAccess::getIni( $siteAccess, 'site.ini' )->variable( 'DesignSettings', 'SiteDesign' );
        // the default file: a node view mode's folder (full/<name>.tpl, line/<name>.tpl), else the source's folder
        if ( isset( $r['file'] ) && $r['file'] !== '' )
            $file = trim( (string)$r['file'], '/' );
        else if ( preg_match( '#^/node/view/([a-z0-9_]+)\.tpl$#i', $source, $vm ) )
            $file = $vm[1] . '/' . $name . '.tpl';
        else
            $file = ltrim( trim( dirname( ltrim( $source, '/' ) ), '/.' ) . '/' . $name . '.tpl', '/' );
        if ( !preg_match( '#^[a-z0-9_\-]+(/[a-z0-9_\-]+)*\.tpl$#i', $file ) )
            throw new expCodeException( 400, 'The file name is not valid.' );
        $base = strpos( $target, 'extension:' ) === 0 ? 'extension/' . substr( $target, 10 ) . '/design/' . $design : 'design/' . $design;
        $path = $base . '/override/templates/' . $file;
        $overrides = new expCodeOverrides( $siteAccess );
        $chain = $overrides->chain( $source );
        $from = $chain && $chain['base'] ? preg_replace( '#^\./#', '', $chain['base'] ) : null;
        $lines = array( 'Source=' . ltrim( $source, '/' ), 'MatchFile=' . $file, 'Subdir=templates' );
        foreach ( $conditions as $k => $v )
            $lines[] = 'Match[' . $k . ']=' . $v;
        return array( 'source' => $source, 'name' => $name, 'conditions' => $conditions, 'target' => $target, 'siteAccess' => $siteAccess,
                      'design' => $design, 'file' => $file, 'path' => $path, 'from' => $from, 'block' => $lines,
                      'iniScope' => $target, 'existing' => $chain ? array_column( $chain['rules'], 'name' ) : array() );
    }

    /**
     * What apply() would write: the new file and the INI diff; refusals as problems.
     *
     * @param array $r
     * @param expCodeAccess $access
     * @return array prepared + diff, iniPath, problems[]
     */
    public function plan( array $r, expCodeAccess $access )
    {
        $p = $this->prepare( $r );
        $problems = array();
        if ( is_file( $this->workspace->root() . '/' . $p['path'] ) )
            $problems[] = 'The file ' . $p['path'] . ' exists already.';
        if ( in_array( $p['name'], $p['existing'], true ) )
            $problems[] = 'A rule ' . $p['name'] . ' exists already for this siteaccess.';
        if ( !$access->allows( 'publish', $p['path'] ) )
            $problems[] = 'You may not publish ' . $p['path'] . '.';
        $editor = new expIniEditor( expIniEditor::scope( $p['iniScope'] ), 'override.ini' );
        if ( !$access->allows( 'publish', $editor->relativePath() ) )
            $problems[] = 'You may not change ' . $editor->relativePath() . ' (it needs the whole installation scope).';
        if ( $editor->get( $p['name'], 'Source' ) !== null )
            $problems[] = 'The block [' . $p['name'] . '] exists already in ' . $editor->relativePath() . '.';
        $editor->insertBlockLines( $p['name'], $p['block'] );
        $p['iniPath'] = $editor->relativePath();
        $p['diff'] = $editor->diff();
        $p['problems'] = $problems;
        return $p;
    }

    /**
     * Writes the file and the rule.
     *
     * @param array $r
     * @param expCodeAccess $access
     * @return array the plan with output lines
     * @throws expCodeException 409 when the plan has problems
     */
    public function apply( array $r, expCodeAccess $access )
    {
        $p = $this->plan( $r, $access );
        if ( $p['problems'] )
            throw new expCodeException( 409, 'The override was not created: %problems', array( 'problems' => implode( ' ', $p['problems'] ) ) );
        $root = $this->workspace->root();
        $content = $p['from'] && is_file( $root . '/' . $p['from'] ) ? (string)file_get_contents( $root . '/' . $p['from'] )
                 : "{* " . $p['source'] . ' for ' . json_encode( $p['conditions'] ) . " *}\n";
        $abs = $this->workspace->absolute( $p['path'] );
        if ( !is_dir( dirname( $abs ) ) && !eZDir::mkdir( dirname( $abs ), false, true ) )
            throw new expCodeException( 500, 'The folder of the new template cannot be created.' );
        if ( @file_put_contents( $abs, $content, LOCK_EX ) === false )
            throw new expCodeException( 500, 'The file could not be written.' );
        $output = array( 'written: ' . $p['path'] . ( $p['from'] ? ' (a copy of ' . $p['from'] . ')' : '' ) );
        try
        {
            $editor = new expIniEditor( expIniEditor::scope( $p['iniScope'] ), 'override.ini' );
            $editor->insertBlockLines( $p['name'], $p['block'] );
            $result = $editor->save( array( 'backup' => true ) );
            $output[] = 'rule [' . $p['name'] . '] written to ' . $editor->relativePath();
        }
        catch ( Exception $e )
        {
            @unlink( $abs );
            throw new expCodeException( 500, 'The rule could not be written: %error', array( 'error' => $e->getMessage() ) );
        }
        $ids = array();
        foreach ( (array)eZCache::fetchList() as $entry )
            if ( in_array( $entry['id'], array( 'template-override', 'ini', 'global_ini', 'template', 'content' ), true ) )
                $ids[] = $entry['id'];
        if ( $ids )
            eZCache::clearByID( $ids );
        eZTemplateDesignResource::clearInMemoryOverrideArray();
        $output[] = 'caches: cleared ' . implode( ', ', $ids );
        if ( class_exists( 'expAuditHook' ) )
            expAuditHook::emit( 'system.template.change', array( 'object' => array( 'type' => 'override', 'id' => $p['name'] ), 'verb' => 'create',
                'after' => array( 'file' => $p['path'], 'ini' => $p['iniPath'], 'source' => $p['source'] ), 'source' => 'exp_code' ) );
        $p['output'] = $output;
        return $p;
    }
}
