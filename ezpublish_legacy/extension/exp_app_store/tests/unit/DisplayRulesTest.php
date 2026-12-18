<?php
/**
 * The App Store's display rules (expAppStoreDisplayRules, appstore.ini [DisplayRules]): every rule on its own, the
 * order they are checked in, the two exclusion modes, the status sources, the kernel requirements read from an
 * installation's composer.json and composer.lock, and the metadata the sources read. No database, no network.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package tests
 */

class DisplayRulesTest extends PHPUnit\Framework\TestCase
{
    /** @var string a throwaway installation root */
    private $root;

    protected function setUp(): void
    {
        $this->root = sys_get_temp_dir() . '/exp-appstore-rules-' . getmypid() . '-' . mt_rand();
        mkdir( $this->root . '/extension', 0775, true );
        expAppStoreDisplayRules::$root = $this->root;
        expAppStoreDisplayRules::$installed = array();
        expAppStoreDisplayRules::reset();
        $this->rules( array() );
    }

    protected function tearDown(): void
    {
        expAppStore::$settings = null;
        expAppStoreDisplayRules::$root = null;
        expAppStoreDisplayRules::$installed = null;
        expAppStoreDisplayRules::reset();
        $this->wipe( $this->root );
    }

    private function wipe( $dir )
    {
        foreach ( is_dir( $dir ) ? array_diff( scandir( $dir ), array( '.', '..' ) ) : array() as $entry )
        {
            is_dir( $dir . '/' . $entry ) ? $this->wipe( $dir . '/' . $entry ) : unlink( $dir . '/' . $entry );
        }
        if ( is_dir( $dir ) )
        {
            rmdir( $dir );
        }
    }

    /** [DisplayRules] as a test needs it: the shipped defaults, without the shipped lists, plus $more */
    private function rules( array $more )
    {
        expAppStore::$settings = expAppStoreTestSettings( array( 'Cache' => array( 'Directory' => $this->root . '/cache' ), 'DisplayRules' => array_replace( array(
            'Enabled' => 'enabled', 'RequireApproval' => 'enabled', 'ApprovedPackages' => array(), 'AllowLegacyType' => 'disabled',
            'AllowedStatuses' => array( 'supported', 'approved' ), 'PackageStatus' => array(), 'ReplacedBy' => array(),
            'ApprovedImpliesStatus' => 'approved', 'ExclusionMode' => 'separate', 'DefaultInstalledPackages' => array(),
            'HideKernelRequirements' => 'disabled', 'KernelPackages' => array( 'se7enxweb/exponential', 'se7enxweb/exponential-php-floor' ),
            'ComponentPatterns' => array( 'zetacomponents/*', 'se7enxweb/ezc*', 'se7enxweb/expcomponents*' ),
            'ExcludePatterns' => array(), 'ExcludeTypes' => array(), 'ExcludePackages' => array(),
        ), $more ) ) );
        expAppStoreDisplayRules::reset();
    }

    private static function app( $name, $type = 'exponential-extension', $status = '', $replaced = '' )
    {
        return array( 'name' => $name, 'type' => $type, 'status' => $status, 'replaced_by' => $replaced );
    }

    private static function rule( array $app )
    {
        $decision = expAppStoreDisplayRules::decide( $app );
        return $decision['shown'] ? 'shown' : $decision['rule'];
    }

    public function testTheShippedSettingsParse()
    {
        $ini = (string)file_get_contents( dirname( __DIR__, 2 ) . '/settings/appstore.ini.append.php' );
        $this->assertStringContainsString( "[DisplayRules]\n", $ini );
        foreach ( array( 'Enabled=enabled', 'RequireApproval=enabled', 'AllowLegacyType=disabled', 'ExclusionMode=separate',
                         'HideKernelRequirements=enabled', 'ApprovedPackages[]=se7enxweb/ticketsystem' ) as $line )
        {
            $this->assertStringContainsString( "\n" . $line . "\n", $ini, $line );
        }
        $this->assertGreaterThan( 40, substr_count( $ini, "\nDefaultInstalledPackages[]=se7enxweb/" ) );
        // the file is a PHP comment: an asterisk and a slash in a setting would end it
        $this->assertSame( 1, substr_count( $ini, '*' . '/' ) );
    }

    public function testAnApprovedSupportedExtensionIsShown()
    {
        $this->rules( array( 'ApprovedPackages' => array( 'se7enxweb/exp_app_store' ) ) );
        $this->assertSame( 'shown', self::rule( self::app( 'se7enxweb/exp_app_store', 'exponential-extension', 'supported' ) ) );
    }

    public function testTheAllowListIsRequiredByDefault()
    {
        $this->assertSame( 'approval', self::rule( self::app( 'se7enxweb/other', 'exponential-extension', 'supported' ) ) );
        $this->rules( array( 'RequireApproval' => 'disabled' ) );
        $this->assertSame( 'shown', self::rule( self::app( 'se7enxweb/other', 'exponential-extension', 'supported' ) ) );
    }

    public function testNamesAreMatchedWithoutCase()
    {
        $this->rules( array( 'ApprovedPackages' => array( 'SE7ENXWEB/Exp_App_Store' ) ) );
        $this->assertSame( 'shown', self::rule( self::app( 'se7enxweb/exp_app_store', 'exponential-extension', 'supported' ) ) );
    }

    public function testTheTypeGate()
    {
        $this->rules( array( 'RequireApproval' => 'disabled' ) );
        foreach ( array( 'library', 'metapackage', 'project', 'ezpublish-legacy', 'composer-plugin', '' ) as $type )
        {
            $this->assertSame( 'type', self::rule( self::app( 'v/p', $type, 'supported' ) ), $type );
        }
        $this->assertSame( 'type', self::rule( self::app( 'v/p', 'ezpublish-legacy-extension', 'supported' ) ) );
        $this->rules( array( 'RequireApproval' => 'disabled', 'AllowLegacyType' => 'enabled' ) );
        $this->assertSame( 'shown', self::rule( self::app( 'v/p', 'ezpublish-legacy-extension', 'supported' ) ) );
        $this->assertSame( 'shown', self::rule( self::app( 'v/p', 'Exponential-Extension', 'supported' ) ) );
    }

    public function testTheStatusGate()
    {
        $this->rules( array( 'RequireApproval' => 'disabled' ) );
        $this->assertSame( 'shown', self::rule( self::app( 'v/a', 'exponential-extension', 'supported' ) ) );
        $this->assertSame( 'shown', self::rule( self::app( 'v/a', 'exponential-extension', 'Approved' ) ) );
        $this->assertSame( 'status', self::rule( self::app( 'v/a', 'exponential-extension', 'deprecated', 'v/b' ) ) );
        $this->assertSame( 'status', self::rule( self::app( 'v/a', 'exponential-extension', '' ) ) );
        $this->assertSame( 'status', self::rule( self::app( 'v/a', 'exponential-extension', 'experimental' ) ) );
        $decision = expAppStoreDisplayRules::decide( self::app( 'v/a', 'exponential-extension', 'deprecated', 'v/b' ) );
        $this->assertSame( 'Deprecated, replaced by v/b', $decision['reason'] );
        $this->assertSame( 'v/b', $decision['replaced_by'] );
        // only supported allowed
        $this->rules( array( 'RequireApproval' => 'disabled', 'AllowedStatuses' => array( 'supported' ) ) );
        $this->assertSame( 'status', self::rule( self::app( 'v/a', 'exponential-extension', 'approved' ) ) );
        // deprecated can never be let through by AllowedStatuses[]
        $this->rules( array( 'RequireApproval' => 'disabled', 'AllowedStatuses' => array( 'deprecated' ) ) );
        $this->assertSame( 'status', self::rule( self::app( 'v/a', 'exponential-extension', 'deprecated' ) ) );
        $this->assertSame( 'shown', self::rule( self::app( 'v/a', 'exponential-extension', 'approved' ) ) );
    }

    public function testTheStoresOwnStatusListWinsOverMetadata()
    {
        $this->rules( array( 'RequireApproval' => 'disabled', 'PackageStatus' => array( 'v/a' => 'deprecated' ), 'ReplacedBy' => array( 'v/a' => 'v/new' ) ) );
        $decision = expAppStoreDisplayRules::decide( self::app( 'v/a', 'exponential-extension', 'supported' ) );
        $this->assertFalse( $decision['shown'] );
        $this->assertSame( 'store', $decision['status_from'] );
        $this->assertSame( 'v/new', $decision['replaced_by'] );
        $this->rules( array( 'RequireApproval' => 'disabled', 'PackageStatus' => array( 'v/a' => 'supported' ) ) );
        $this->assertSame( 'shown', self::rule( self::app( 'v/a', 'exponential-extension', '' ) ) );
    }

    public function testAnApprovedPackageWithoutAStatusCountsAsApproved()
    {
        $this->rules( array( 'ApprovedPackages' => array( 'v/a' ) ) );
        $decision = expAppStoreDisplayRules::decide( self::app( 'v/a' ) );
        $this->assertTrue( $decision['shown'] );
        $this->assertSame( 'approved', $decision['status'] );
        $this->assertSame( 'approved-list', $decision['status_from'] );
        // its own deprecated status still hides it
        $this->assertSame( 'status', self::rule( self::app( 'v/a', 'exponential-extension', 'deprecated' ) ) );
        // ApprovedImpliesStatus empty: an approved package must state its status
        $this->rules( array( 'ApprovedPackages' => array( 'v/a' ), 'ApprovedImpliesStatus' => '' ) );
        $this->assertSame( 'status', self::rule( self::app( 'v/a' ) ) );
        // deprecated is never implied
        $this->rules( array( 'ApprovedPackages' => array( 'v/a' ), 'ApprovedImpliesStatus' => 'deprecated' ) );
        $this->assertSame( 'status', self::rule( self::app( 'v/a' ) ) );
    }

    public function testTheInstalledCopysStatusIsRead()
    {
        $this->rules( array( 'RequireApproval' => 'disabled' ) );
        expAppStoreDisplayRules::$installed = array( 'v/a' => array( 'name' => 'v/a', 'extension' => 'a', 'status' => 'Supported', 'replaced_by' => '' ) );
        $decision = expAppStoreDisplayRules::decide( self::app( 'v/a' ) );
        $this->assertTrue( $decision['shown'] );
        $this->assertSame( 'installed', $decision['status_from'] );
    }

    public function testExcludePackagesWinsOverTheAllowList()
    {
        $this->rules( array( 'ApprovedPackages' => array( 'v/a' ), 'ExcludePackages' => array( 'v/a' ) ) );
        $this->assertSame( 'exclude-package', self::rule( self::app( 'v/a', 'exponential-extension', 'supported' ) ) );
    }

    public function testExcludePatternsGlobAndRegularExpression()
    {
        $base = array( 'RequireApproval' => 'disabled' );
        $this->rules( $base + array( 'ExcludePatterns' => array( 'zetacomponents/*' ) ) );
        $this->assertSame( 'exclude-pattern', self::rule( self::app( 'zetacomponents/base', 'exponential-extension', 'supported' ) ) );
        $this->assertSame( 'shown', self::rule( self::app( 'se7enxweb/base', 'exponential-extension', 'supported' ) ) );
        $this->rules( $base + array( 'ExcludePatterns' => array( 'se7enxweb/ezc*', 'se7enxweb/expcomponents*' ) ) );
        $this->assertSame( 'exclude-pattern', self::rule( self::app( 'se7enxweb/ezcbase', 'exponential-extension', 'supported' ) ) );
        $this->assertSame( 'exclude-pattern', self::rule( self::app( 'se7enxweb/expcomponents-mail', 'exponential-extension', 'supported' ) ) );
        $this->assertSame( 'shown', self::rule( self::app( 'se7enxweb/ezupdate', 'exponential-extension', 'supported' ) ) );
        $this->rules( $base + array( 'ExcludePatterns' => array( '#^se7enxweb/(ezc|expcomponents)#' ) ) );
        $this->assertSame( 'exclude-pattern', self::rule( self::app( 'se7enxweb/expcomponents-base', 'exponential-extension', 'supported' ) ) );
        $this->assertSame( 'shown', self::rule( self::app( 'se7enxweb/ezupdate', 'exponential-extension', 'supported' ) ) );
        // a regular expression keeps its flags
        $this->rules( $base + array( 'ExcludePatterns' => array( '/^V\/A$/i' ) ) );
        $this->assertSame( 'exclude-pattern', self::rule( self::app( 'v/a', 'exponential-extension', 'supported' ) ) );
    }

    public function testAnInvalidRegularExpressionNeverMatchesAndIsReported()
    {
        $this->rules( array( 'RequireApproval' => 'disabled', 'ExcludePatterns' => array( '#^(unclosed#' ) ) );
        $this->assertSame( 'shown', self::rule( self::app( 'v/a', 'exponential-extension', 'supported' ) ) );
        $report = expAppStoreDisplayRules::report( array() );
        $this->assertSame( array( '#^(unclosed#' ), $report['pattern_errors'] );
    }

    public function testExcludeTypes()
    {
        $this->rules( array( 'RequireApproval' => 'disabled', 'AllowLegacyType' => 'enabled', 'ExcludeTypes' => array( 'ezpublish-legacy-extension' ) ) );
        $this->assertSame( 'exclude-type', self::rule( self::app( 'v/a', 'ezpublish-legacy-extension', 'supported' ) ) );
        $this->assertSame( 'shown', self::rule( self::app( 'v/a', 'exponential-extension', 'supported' ) ) );
    }

    public function testDefaultInstalledSeparateHidesEvenAnApprovedPackage()
    {
        $this->rules( array( 'ApprovedPackages' => array( 'se7enxweb/ezupdate' ), 'DefaultInstalledPackages' => array( 'se7enxweb/ezupdate' ) ) );
        $decision = expAppStoreDisplayRules::decide( self::app( 'se7enxweb/ezupdate', 'exponential-extension', 'supported' ) );
        $this->assertSame( 'default-installed', $decision['rule'] );
        $this->assertStringContainsString( 'DefaultInstalledPackages[]', $decision['reason'] );
        // without the allow list it still hides
        $this->rules( array( 'RequireApproval' => 'disabled', 'DefaultInstalledPackages' => array( 'se7enxweb/ezupdate' ) ) );
        $this->assertSame( 'default-installed', self::rule( self::app( 'se7enxweb/ezupdate', 'exponential-extension', 'supported' ) ) );
    }

    public function testDefaultInstalledCombinedActsThroughTheAllowList()
    {
        $this->rules( array( 'ExclusionMode' => 'combined', 'ApprovedPackages' => array( 'se7enxweb/ezupdate', 'v/a' ),
                             'DefaultInstalledPackages' => array( 'se7enxweb/ezupdate' ) ) );
        $this->assertSame( 'approval', self::rule( self::app( 'se7enxweb/ezupdate', 'exponential-extension', 'supported' ) ) );
        $this->assertSame( 'shown', self::rule( self::app( 'v/a', 'exponential-extension', 'supported' ) ) );
        // combined, without the allow list: the exclusion hides nothing
        $this->rules( array( 'ExclusionMode' => 'combined', 'RequireApproval' => 'disabled', 'DefaultInstalledPackages' => array( 'se7enxweb/ezupdate' ) ) );
        $this->assertSame( 'shown', self::rule( self::app( 'se7enxweb/ezupdate', 'exponential-extension', 'supported' ) ) );
    }

    public function testADefaultInstalledComponentIsAlwaysHidden()
    {
        foreach ( array( 'separate', 'combined' ) as $mode )
        {
            $this->rules( array( 'ExclusionMode' => $mode, 'RequireApproval' => 'disabled',
                                 'DefaultInstalledPackages' => array( 'se7enxweb/expcomponents-mail' ) ) );
            $this->assertSame( 'default-installed', self::rule( self::app( 'se7enxweb/expcomponents-mail', 'exponential-extension', 'supported' ) ), $mode );
            // a component not installed by default goes through the gates like any other package
            $this->assertSame( 'shown', self::rule( self::app( 'se7enxweb/expcomponents-graph', 'exponential-extension', 'supported' ) ), $mode );
            $this->assertSame( 'type', self::rule( self::app( 'zetacomponents/graph', 'library', 'supported' ) ), $mode );
        }
        $this->rules( array( 'DefaultInstalledPackages' => array() ) );
        $this->assertSame( 'approval', self::rule( self::app( 'se7enxweb/expcomponents-graph', 'exponential-extension', 'supported' ) ) );
    }

    public function testKernelRequirementsAreReadFromTheInstallation()
    {
        file_put_contents( $this->root . '/composer.json', json_encode( array( 'name' => 'acme/site', 'require' => array( 'se7enxweb/exponential' => '*' ) ) ) );
        file_put_contents( $this->root . '/composer.lock', json_encode( array( 'packages' => array(
            array( 'name' => 'se7enxweb/exponential', 'require' => array( 'php' => '>=8.0', 'se7enxweb/ezupdate' => '~1.1', 'se7enxweb/exponential-php-floor' => '*',
                                                                          'se7enxweb/expcomponents-base' => '^1.9' ) ),
            array( 'name' => 'se7enxweb/exponential-php-floor', 'require' => array( 'se7enxweb/git_manager' => '~2.0' ) ),
            array( 'name' => 'acme/other', 'require' => array( 'se7enxweb/not-default' => '*' ) ),
        ) ) ) );
        $this->rules( array( 'RequireApproval' => 'disabled', 'HideKernelRequirements' => 'enabled' ) );
        $defaults = expAppStoreDisplayRules::defaultInstalled();
        $this->assertSame( 'se7enxweb/exponential', $defaults['se7enxweb/ezupdate'] );
        $this->assertSame( 'se7enxweb/exponential-php-floor', $defaults['se7enxweb/git_manager'] );
        $this->assertArrayHasKey( 'se7enxweb/exponential', $defaults );
        $this->assertArrayHasKey( 'se7enxweb/expcomponents-base', $defaults );
        $this->assertArrayNotHasKey( 'php', $defaults );
        $this->assertArrayNotHasKey( 'se7enxweb/not-default', $defaults );
        $this->assertSame( 'default-installed', self::rule( self::app( 'se7enxweb/git_manager', 'exponential-extension', 'supported' ) ) );
        $this->assertSame( 'shown', self::rule( self::app( 'se7enxweb/not-default', 'exponential-extension', 'supported' ) ) );
        // switched off: only the list counts
        $this->rules( array( 'RequireApproval' => 'disabled', 'HideKernelRequirements' => 'disabled' ) );
        $this->assertSame( array(), expAppStoreDisplayRules::defaultInstalled() );
    }

    public function testTheKernelCheckoutItselfCounts()
    {
        file_put_contents( $this->root . '/composer.json', json_encode( array( 'name' => 'se7enxweb/exponential', 'require' => array( 'se7enxweb/ezupdate' => '*' ) ) ) );
        $this->rules( array( 'HideKernelRequirements' => 'enabled' ) );
        $defaults = expAppStoreDisplayRules::defaultInstalled();
        $this->assertSame( 'se7enxweb/exponential', $defaults['se7enxweb/ezupdate'] );
    }

    public function testTheOrderOfTheRules()
    {
        // fails every rule: the first one is the reason
        $this->rules( array( 'ExcludePackages' => array( 'zetacomponents/base' ), 'DefaultInstalledPackages' => array( 'zetacomponents/base' ),
                             'ExcludePatterns' => array( 'zetacomponents/*' ), 'ExcludeTypes' => array( 'library' ) ) );
        $decision = expAppStoreDisplayRules::decide( self::app( 'zetacomponents/base', 'library', 'deprecated' ) );
        $this->assertSame( 'exclude-package', $decision['rule'] );
        $this->assertSame( expAppStoreDisplayRules::RULES, array_map( function ( $c ) { return $c['rule']; }, $decision['checks'] ) );
        $this->assertSame( array( 'hide', 'hide', 'hide', 'hide', 'pass', 'hide', 'hide', 'hide' ), array_map( function ( $c ) { return $c['result']; }, $decision['checks'] ) );
    }

    public function testDisabledShowsEverything()
    {
        $this->rules( array( 'Enabled' => 'disabled', 'ExcludePackages' => array( 'v/a' ) ) );
        $decision = expAppStoreDisplayRules::decide( self::app( 'v/a', 'library', '' ) );
        $this->assertTrue( $decision['shown'] );
        $this->assertSame( array( 'skip' ), array_values( array_unique( array_map( function ( $c ) { return $c['result']; }, $decision['checks'] ) ) ) );
    }

    public function testFilterKeepsKeysAndAnnotates()
    {
        $this->rules( array( 'ApprovedPackages' => array( 'v/a', 'v/c' ) ) );
        $apps = array( 'v/a' => self::app( 'v/a' ), 'v/b' => self::app( 'v/b', 'exponential-extension', 'supported' ),
                       'v/c' => self::app( 'v/c', 'library', 'supported' ), 'bad' => 'not an app' );
        $shown = expAppStoreDisplayRules::filter( $apps );
        $this->assertSame( array( 'v/a' ), array_keys( $shown ) );
        $this->assertSame( 'approved', $shown['v/a']['status'] );
        $this->assertSame( 'Approved', $shown['v/a']['status_label'] );
    }

    public function testTheReportCountsEachRule()
    {
        $this->rules( array( 'ApprovedPackages' => array( 'v/a', 'v/def' ), 'DefaultInstalledPackages' => array( 'v/def' ),
                             'ExcludePatterns' => array( 'zetacomponents/*' ) ) );
        $report = expAppStoreDisplayRules::report( array(
            self::app( 'v/a' ), self::app( 'v/def' ), self::app( 'zetacomponents/x', 'library' ), self::app( 'v/lib', 'library' ),
            self::app( 'v/old', 'exponential-extension', 'deprecated' ), self::app( 'v/unlisted', 'exponential-extension', 'supported' ),
        ) );
        $hidden = array();
        foreach ( $report['rules'] as $rule )
        {
            $hidden[$rule['rule']] = $rule['hidden'];
        }
        $this->assertSame( array( 'exclude-package' => 0, 'default-installed' => 1, 'exclude-pattern' => 1, 'exclude-type' => 0, 'platform-bundle' => 0, 'type' => 1,
                                  'status' => 1, 'approval' => 1 ), $hidden );
        $this->assertSame( 6, $report['total'] );
        $this->assertSame( 1, $report['shown'] );
        $this->assertSame( 5, $report['hidden'] );
        $this->assertSame( 40, strlen( $report['key'] ) );
    }

    public function testExtensionStatusFromEzinfoExtensionXmlAndComposerJson()
    {
        $dir = $this->root . '/extension/one';
        mkdir( $dir );
        file_put_contents( $dir . '/ezinfo.php', "<?php\nclass oneInfo { static function info() { return array( 'Name' => 'One', 'Official status' => 'Deprecated', 'Replaced by' => 'se7enxweb/two' ); } }\n" );
        $this->assertSame( array( 'status' => 'deprecated', 'replaced_by' => 'se7enxweb/two' ), expAppStoreDisplayRules::extensionStatus( $dir ) );

        $dir = $this->root . '/extension/two';
        mkdir( $dir );
        file_put_contents( $dir . '/extension.xml', "<?xml version=\"1.0\"?>\n<extension name=\"two\"><metadata><version>1.0.0</version><status>Supported</status></metadata></extension>\n" );
        $this->assertSame( array( 'status' => 'supported', 'replaced_by' => '' ), expAppStoreDisplayRules::extensionStatus( $dir ) );

        $dir = $this->root . '/extension/three';
        mkdir( $dir );
        file_put_contents( $dir . '/composer.json', json_encode( array( 'name' => 'v/three', 'extra' => array( 'exponential' => array( 'status' => 'approved' ) ) ) ) );
        $this->assertSame( array( 'status' => 'approved', 'replaced_by' => '' ), expAppStoreDisplayRules::extensionStatus( $dir ) );

        $this->assertSame( array( 'status' => '', 'replaced_by' => '' ), expAppStoreDisplayRules::extensionStatus( $this->root . '/extension/none' ) );
    }

    public function testTheShippedMetadataOfThisExtension()
    {
        $status = expAppStoreDisplayRules::extensionStatus( dirname( __DIR__, 2 ) );
        $this->assertSame( 'supported', $status['status'] );
        $json = json_decode( (string)file_get_contents( dirname( __DIR__, 2 ) . '/composer.json' ), true );
        $this->assertSame( 'exponential-extension', $json['type'] );
        $this->assertSame( 'supported', $json['extra']['exponential']['status'] );
        // the label (Supported) or the value (supported): the about page reads either
        $this->assertMatchesRegularExpression( '#<status>supported</status>#i', (string)file_get_contents( dirname( __DIR__, 2 ) . '/extension.xml' ) );
    }

    public function testTheSourcesReadTypeAndStatusFromMetadata()
    {
        $row = expAppStorePackagistSource::versionRow( array( 'version' => '1.0.0', 'type' => 'exponential-extension',
            'extra' => array( 'exponential' => array( 'status' => 'Deprecated', 'replaced-by' => 'v/new' ) ) ) );
        $this->assertSame( 'exponential-extension', $row['type'] );
        $this->assertSame( 'deprecated', $row['status'] );
        $this->assertSame( 'v/new', $row['replaced_by'] );
        $row = expAppStorePackagistSource::versionRow( array( 'version' => '1.0.0' ) );
        $this->assertSame( '', $row['status'] );
        $this->assertSame( '', $row['type'] );

        // a Composer repository's catalogue carries type and status from the inline metadata
        expAppStoreHttp::$transport = function ( $url )
        {
            return json_encode( array( 'packages' => array(
                'v/a' => array( array( 'name' => 'v/a', 'version' => '1.0.0', 'type' => 'exponential-extension', 'time' => '2026-12-01T00:00:00+00:00',
                                       'extra' => array( 'exponential' => array( 'status' => 'supported' ) ) ) ),
            ) ) );
        };
        $source = new expAppStoreComposerRepositorySource( 'test', array( 'Type' => 'composer', 'URL' => 'https://repo.example.com' ) );
        $catalogue = $source->catalogue( true );
        expAppStoreHttp::$transport = null;
        $this->assertSame( 'exponential-extension', $catalogue[0]['type'] );
        $this->assertSame( 'supported', $catalogue[0]['status'] );
        $this->rules( array( 'RequireApproval' => 'disabled' ) );
        $this->assertSame( 'shown', self::rule( $catalogue[0] ) );
    }

    public function testADeprecatedInstalledAppIsShownNowhere()
    {
        $this->assertTrue( expAppStoreDisplayRules::hiddenAsDeprecated( array( 'name' => 'v/old', 'status' => 'deprecated' ) ) );
        // an installed app that is not on the allow list stays in Library and Updates
        $this->assertFalse( expAppStoreDisplayRules::hiddenAsDeprecated( array( 'name' => 'v/mine', 'status' => '' ) ) );
        $this->assertFalse( expAppStoreDisplayRules::hiddenAsDeprecated( array( 'name' => 'v/mine', 'status' => 'approved' ) ) );
        $this->rules( array( 'Enabled' => 'disabled' ) );
        $this->assertFalse( expAppStoreDisplayRules::hiddenAsDeprecated( array( 'name' => 'v/old', 'status' => 'deprecated' ) ) );
    }

    public function testTheShippedListHoldsNothingInstalledByDefault()
    {
        $ini = (string)file_get_contents( dirname( __DIR__, 2 ) . '/settings/appstore.ini.append.php' );
        preg_match_all( '/^ApprovedPackages\[\]=(.+)$/m', $ini, $approved );
        preg_match_all( '/^DefaultInstalledPackages\[\]=(.+)$/m', $ini, $defaults );
        // the owner-approved list of 2026-12-03 (196 packages, then ezcurlgateway and exp_static_html_imports)
        $this->assertGreaterThanOrEqual( 198, count( $approved[1] ) );
        $this->assertSame( count( $approved[1] ), count( array_unique( $approved[1] ) ) );
        foreach ( array( 'se7enxweb/expmcp', 'se7enxweb/ezcurlgateway', 'se7enxweb/exp_static_html_imports', 'se7enxweb/ezfind' ) as $name )
        {
            $this->assertContains( $name, $approved[1], $name );
        }
        $this->assertSame( array(), array_values( array_intersect( $approved[1], $defaults[1] ) ) );
        foreach ( array( 'se7enxweb/exp_app_store', 'se7enxweb/ezupdate', 'se7enxweb/git_manager', 'se7enxweb/expcomponents-base',
                         'se7enxweb/sevenx_smarty' ) as $name )
        {
            $this->assertContains( $name, $defaults[1], $name );
        }
        // no component library and no platform bundle on the list
        foreach ( $approved[1] as $name )
        {
            $this->assertDoesNotMatchRegularExpression( '#^(zetacomponents/|se7enxweb/(ezc-|expcomponents)|se7enxweb/exponential-platform)#', $name );
            $this->assertDoesNotMatchRegularExpression( '#-bundle$#', $name );
        }
        // every listed app is placed in a subcategory of a listed category
        preg_match( '/^\[Categories\]\n(.*?)\n\[/ms', $ini, $categories );
        preg_match_all( '/^List\[([a-z-]+)\]=/m', $categories[1], $list );
        preg_match_all( '/^SubcategoryOf\[([a-z-]+)\]=([a-z-]+)$/m', $categories[1], $parents );
        preg_match_all( '/^SubcategoryList\[([a-z-]+)\]=/m', $categories[1], $subLabels );
        preg_match_all( '/^Packages\[([^\]]+)\]=([a-z-]+)$/m', $categories[1], $placed );
        $parentOf = array_combine( $parents[1], $parents[2] );
        $this->assertSame( $subLabels[1], $parents[1] );
        foreach ( $parentOf as $sub => $top )
        {
            $this->assertContains( $top, $list[1], $sub );
        }
        $this->assertSame( array(), array_values( array_diff( $approved[1], $placed[1] ) ) );
        foreach ( $placed[2] as $index => $sub )
        {
            $this->assertArrayHasKey( $sub, $parentOf, $placed[1][$index] );
        }
        // one type on every surface
        preg_match( '/\[Source_packagist\](.*?)\n\[/s', $ini, $source );
        preg_match_all( '/^Types\[\]=(.+)$/m', $source[1], $types );
        $this->assertSame( array( 'exponential-extension' ), $types[1] );
    }

    public function testCommunityProjectsAreHiddenUnlessShowCommunity()
    {
        $this->rules( array( 'RequireApproval' => 'disabled' ) );
        foreach ( array( 'community', 'Community Project', 'Official Community Project' ) as $written )
        {
            $this->assertSame( 'community', expAppStoreDisplayRules::normaliseStatus( $written ), $written );
        }
        $decision = expAppStoreDisplayRules::decide( self::app( 'v/c', 'exponential-extension', 'community' ) );
        $this->assertSame( 'status', $decision['rule'] );
        $this->assertSame( 'Community Project', $decision['status_label'] );
        $this->assertStringContainsString( 'ShowCommunity=disabled', $decision['reason'] );
        // an installed Community Project stays in Library and Updates
        $this->assertFalse( expAppStoreDisplayRules::hiddenAsDeprecated( array( 'name' => 'v/c', 'status' => 'community' ) ) );
        $this->rules( array( 'RequireApproval' => 'disabled', 'ShowCommunity' => 'enabled' ) );
        $this->assertSame( 'shown', self::rule( self::app( 'v/c', 'exponential-extension', 'community' ) ) );
        // deprecated stays hidden whatever ShowCommunity says
        $this->assertSame( 'status', self::rule( self::app( 'v/d', 'exponential-extension', 'deprecated' ) ) );
    }

    public function testCommunityFromEzinfo()
    {
        $dir = $this->root . '/extension/comm';
        mkdir( $dir );
        file_put_contents( $dir . '/ezinfo.php', "<?php\nreturn array( 'Official status' => 'Community Project' );\n" );
        $this->assertSame( 'community', expAppStoreDisplayRules::extensionStatus( $dir )['status'] );
    }

    public function testApprovedAppsOutsideTheCatalogueComeFromTheStores()
    {
        $this->rules( array( 'ApprovedPackages' => array( 'v/in', 'se7enxweb/expmcp', 'v/nowhere' ) ) );
        expAppStore::$settings['Market'] = array( 'Enabled' => 'enabled', 'Stores' => array( 'sevenx' => 'https://appstore.se7enx.com' ) );
        expAppStore::$settings['Sources'] = array( 'SourceList' => array() );
        expAppStoreSources::reset();
        expAppStoreMarket::reset();
        expAppStoreMarket::$transport = function ( $method, $url, $body )
        {
            if ( strpos( $url, '/(package)/expmcp' ) !== false )
            {
                return array( 200, json_encode( array( 'ok' => true, 'store' => 'sevenx', 'store_url' => 'https://appstore.se7enx.com',
                    'app' => array( 'id' => 1, 'package' => 'se7enxweb/expmcp', 'type' => 'exponential-extension', 'title' => 'EXP MCP', 'paid' => true ),
                    'page_url' => 'https://appstore.se7enx.com/market/app/1' ) ) );
            }
            return array( 404, json_encode( array( 'ok' => false ) ) );
        };
        $extras = expAppStoreCatalog::approvedExtras( array( 'v/in' => self::app( 'v/in' ) ) );
        expAppStoreMarket::$transport = null;
        $this->assertSame( array( 'se7enxweb/expmcp' ), array_keys( $extras ) );
        // it passes the rules like any other app: type from the store, approved by the list
        $this->assertSame( 'shown', self::rule( $extras['se7enxweb/expmcp'] ) );
        // without the allow list nothing is added
        $this->rules( array( 'RequireApproval' => 'disabled', 'ApprovedPackages' => array( 'se7enxweb/expmcp' ) ) );
        $this->assertSame( array(), expAppStoreCatalog::approvedExtras( array() ) );
    }

    public function testSupportedAppsComeFirst()
    {
        $apps = array(
            array( 'name' => 'v/a', 'status' => 'approved', 'downloads' => 900 ),
            array( 'name' => 'v/s1', 'status' => 'supported', 'downloads' => 10 ),
            array( 'name' => 'v/x', 'status' => '', 'downloads' => 5000 ),
            array( 'name' => 'v/s2', 'status' => 'supported', 'downloads' => 300 ),
        );
        usort( $apps, array( 'expAppStoreCatalog', 'compareListed' ) );
        $this->assertSame( array( 'v/s2', 'v/s1', 'v/a', 'v/x' ), array_map( function ( $a ) { return $a['name']; }, $apps ) );
    }

    public function testPlatformBundlesAreNotOffered()
    {
        $ini = (string)file_get_contents( dirname( __DIR__, 2 ) . '/settings/appstore.ini.append.php' );
        preg_match_all( '/^PlatformBundlePatterns\[\]=(.+)$/m', $ini, $patterns );
        preg_match_all( '/^PlatformBundleTypes\[\]=(.+)$/m', $ini, $types );
        $this->assertStringContainsString( "\nShowPlatformBundles=disabled\n", $ini );
        $this->rules( array( 'RequireApproval' => 'disabled', 'PlatformBundleTypes' => $types[1], 'PlatformBundlePatterns' => $patterns[1] ) );
        foreach ( array( array( 'se7enxweb/exponential-platform-legacy-bridge', 'exponential-extension' ), array( 'se7enxweb/nexus-site-bundle', 'exponential-extension' ),
                         array( 'v/anything', 'symfony-bundle' ), array( 'v/a', 'ibexa-bundle' ), array( 'ezsystems/ezplatform-admin-ui', 'exponential-extension' ),
                         array( 'ibexa/core', 'exponential-extension' ), array( 'netgen/layouts-bundle', 'exponential-extension' ),
                         array( 'v/ezfoo-bundle', 'exponential-extension' ), array( 'v/ezplatform-thing', 'exponential-extension' ),
                         array( 'v/ibexa-thing', 'exponential-extension' ) ) as $case )
        {
            $decision = expAppStoreDisplayRules::decide( self::app( $case[0], $case[1], 'supported' ) );
            $this->assertSame( 'platform-bundle', $decision['rule'], $case[0] );
            $this->assertStringContainsString( 'not offered at this time', $decision['reason'] );
        }
        // the allow list's packages are not bundles
        preg_match_all( '/^ApprovedPackages\[\]=(.+)$/m', $ini, $approved );
        foreach ( $approved[1] as $name )
        {
            $this->assertSame( 'shown', self::rule( self::app( $name, 'exponential-extension', 'supported' ) ), $name );
        }
        // the switch for later
        $this->rules( array( 'RequireApproval' => 'disabled', 'ShowPlatformBundles' => 'enabled', 'PlatformBundlePatterns' => $patterns[1] ) );
        $this->assertSame( 'shown', self::rule( self::app( 'netgen/layouts-bundle', 'exponential-extension', 'supported' ) ) );
    }
}
