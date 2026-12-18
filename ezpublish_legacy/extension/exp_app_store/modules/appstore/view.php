<?php
/**
 * One App Store page: appstore/<page>.tpl inside the store's frame (appstore/page.tpl). Every page reads its data
 * here, from the sources (Packagist.org ...), the library (what this site has installed) and the runs. The address
 * part (mode)/static or (mode)/dynamic overrides appstore.ini [AppStore] Mode for one request.
 *
 * No function or class is declared here, so the script can run many times in one PHP process (Velocity).
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

require_once __DIR__ . '/../../classes/classes.php';
// a persistent worker (Velocity) keeps the classes' memos from request to request: each request starts afresh
if ( method_exists( 'expAppStoreHttp', 'resetMemo' ) ) // a worker started before this version has the older class
{
    expAppStoreHttp::resetMemo();
}
expAppStoreSources::reset();
expAppStoreCatalog::reset();
if ( method_exists( 'expAppStoreCurated', 'reset' ) )
{
    expAppStoreCurated::reset();
}
expAppStore::setMode( null );

$Module = $Params['Module'];
$page = (string)$Params['Page'];
if ( $page === '' )
{
    $page = 'discover';
}
if ( $page !== 'search' && !in_array( $page, expAppStore::pages(), true ) )
{
    return $Module->handleError( eZError::KERNEL_NOT_AVAILABLE, 'kernel' );
}
$asked = isset( $Params['Mode'] ) ? (string)$Params['Mode'] : '';
$modeParam = '';
if ( in_array( $asked, array( 'static', 'dynamic' ), true ) )
{
    expAppStore::setMode( $asked );
    $modeParam = '/(mode)/' . $asked;
}
$mode = expAppStore::mode();
$perPage = max( 6, (int)expAppStore::setting( 'AppStore', 'PerPage', 24 ) );
$offset = isset( $Params['Offset'] ) ? max( 0, (int)$Params['Offset'] ) : 0;
$vendor = isset( $Params['Vendor'] ) ? strtolower( (string)$Params['Vendor'] ) : '';
$package = isset( $Params['Package'] ) ? strtolower( (string)$Params['Package'] ) : '';
$appName = $vendor !== '' && $package !== '' ? $vendor . '/' . $package : '';
$data = array();
$error = '';
// the order of a list or a table: (sort)/<column>/(order)/asc|desc, checked against the columns of the page below
$askedSort = isset( $Params['Sort'] ) ? (string)$Params['Sort'] : '';
$askedOrder = isset( $Params['Order'] ) ? (string)$Params['Order'] : '';
$sort = null;
// set by a page with a list or a table: columns (id => hash field, type), default, order, rows (a key of $data),
// base (the address without sort and offset), paged (one page of the rows at a time)
$sortSpec = null;

switch ( $page )
{
    case 'discover':
        $data = expAppStoreCatalog::discover( 12 );
        // the site's hand-written entries (appstore.ini [Curated]), by their directory category
        $data['curated'] = expAppStoreCurated::byCategory();
        // the display rules ([DisplayRules]) hold for the curated entries too: an entry shows only when its package
        // passes them (an entry without a package never does while they are on)
        if ( expAppStoreDisplayRules::enabled() )
        {
            $visible = expAppStoreCatalog::visible();
            foreach ( $data['curated'] as $key => $group )
            {
                $group['entries'] = array_values( array_filter( $group['entries'], function ( $entry ) use ( $visible )
                {
                    return !empty( $entry['packaged'] ) && isset( $visible[strtolower( (string)$entry['package'] )] );
                } ) );
                if ( $group['entries'] )
                {
                    $data['curated'][$key] = $group;
                }
                else
                {
                    unset( $data['curated'][$key] );
                }
            }
            $data['curated'] = array_values( $data['curated'] );
        }
        $data['rules_on'] = expAppStoreDisplayRules::enabled();
        break;

    case 'search':
        $query = isset( $Params['Query'] ) ? trim( urldecode( (string)$Params['Query'] ) ) : '';
        $scope = isset( $Params['Scope'] ) && $Params['Scope'] === 'all' ? 'all' : 'exponential';
        $result = array( 'results' => array(), 'total' => 0, 'page' => 1, 'pages' => 1, 'error' => null );
        // with the display rules on, a search covers the store's catalogue after the rules (no package a source finds
        // elsewhere can show), and the all-of-Packagist scope is off
        $rulesOn = expAppStoreDisplayRules::enabled();
        if ( $rulesOn )
        {
            $scope = 'exponential';
        }
        if ( $query !== '' )
        {
            $result = $rulesOn
                ? expAppStoreCatalog::search( $query, (int)floor( $offset / $perPage ) + 1, $perPage )
                : expAppStoreSources::search( $query, (int)floor( $offset / $perPage ) + 1, $perPage, '',
                    $scope === 'all' ? '' : 'exponential-extension' );
        }
        $result['results'] = expAppStoreCatalog::markAll( $result['results'] );
        $data = array( 'query' => $query, 'query_url' => rawurlencode( $query ), 'scope' => $scope, 'result' => $result, 'rules_on' => $rulesOn );
        $error = (string)$result['error'];
        break;

    case 'app-detail':
        // an extension installed as plain files has no package name: (extension)/<dir>
        $extensionParam = isset( $Params['Extension'] ) ? (string)$Params['Extension'] : '';
        if ( $appName === '' && preg_match( '/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}$/', $extensionParam ) )
        {
            $appName = 'extension:' . $extensionParam;
        }
        elseif ( !expAppStore::isPackageName( $appName ) )
        {
            return $Module->handleError( eZError::KERNEL_NOT_AVAILABLE, 'kernel' );
        }
        // an approved app that a store sells but no source lists (a paid app delivered with a license key): its page is
        // built from the store's answer at once; asking the sources first only waited for their refusals
        $app = strpos( $appName, 'extension:' ) === 0 ? null : expAppStoreCatalog::extraDetail( $appName );
        // (a site holding a license key reads the registry with it instead, for the versions it can install)
        if ( $app && ( strpos( (string)$app['source'], 'market:' ) !== 0 || expAppStoreMarket::license( $appName ) ) )
        {
            $app = null;
        }
        if ( !$app && strpos( $appName, 'extension:' ) !== 0 )
        {
            $app = expAppStoreSources::app( $appName );
        }
        if ( !$app )
        {
            // no source knows it (local only, or gone from its source): what this site has of it, its runs here,
            // and the way to remove it; no error, a notice on the page says so
            $localRow = null;
            foreach ( expAppStoreCatalog::installed() as $candidate )
            {
                if ( $candidate['name'] === $appName || ( $extensionParam !== '' && $candidate['extension'] === $extensionParam ) )
                {
                    $localRow = $candidate;
                    break;
                }
            }
            $data = array( 'name' => $appName, 'app' => null, 'row' => $localRow, 'source_error' => (string)expAppStoreHttp::$error,
                           'runs' => expAppStoreRun::fetchList( 10, $localRow ? $localRow['name'] : $appName ),
                           'title' => expAppStore::title( strpos( $appName, 'extension:' ) === 0 ? substr( $appName, 10 ) : $appName ),
                           'curated' => expAppStoreCurated::forPackage( $appName ) );
            // a private paid app no source lists without a key: the stores that sell it, the key this site holds
            $data['market'] = expAppStoreMarket::offers( $appName );
            $data['license'] = expAppStoreMarket::license( $appName );
            break;
        }
        // the display rules: an app they hide has no page here, unless this site has it installed (its Library and
        // Updates rows link to it, with its status)
        $installed = expAppStoreCatalog::installed();
        $decision = expAppStoreDisplayRules::decide( $app );
        $here = isset( $installed[$appName] );
        if ( !$decision['shown'] && !$here )
        {
            return $Module->handleError( eZError::KERNEL_NOT_AVAILABLE, 'kernel' );
        }
        $app = expAppStoreDisplayRules::annotate( expAppStoreCatalog::mark( $app ), $decision );
        $app['hidden_by'] = $decision['shown'] ? '' : $decision['reason'];
        $row = expAppStoreInstaller::installedRow( $appName, $app );
        $releases = array_slice( expAppStoreGitHub::releases( $app['repository'] ), 0, 6 );
        $data = array(
            'app'       => $app,
            'row'       => $row,
            'releases'  => $releases,
            'versions'  => array_slice( $app['stable_versions'], 0, 20 ),
            'runs'      => expAppStoreRun::fetchList( 10, $appName ),
            'methods'   => (array)expAppStore::setting( 'Install', 'Methods', array( 'composer' ) ),
            'default_method' => $row && $row['method'] === 'git' ? 'git' : (string)expAppStore::setting( 'Install', 'DefaultMethod', 'composer' ),
            'nodes'     => array_keys( expAppStoreNodes::load()['hosts'] ),
            'local_changes' => (string)expAppStore::setting( 'Install', 'LocalChanges', 'refuse' ),
            'github'    => expAppStoreGitHub::slug( $app['repository'] ),
            'categories' => expAppStore::categories(),
            'subcategories' => expAppStore::subcategories(),
            'blocked'   => expAppStoreRun::blockedReason(),
            // the site's hand-written entry of this package (appstore.ini [Curated]), shown above the sources' data
            'curated'   => expAppStoreCurated::forPackage( $appName ),
            'runner'    => expAppStoreRun::runner(),
            // the stores (appstore.ini [Market] Stores) that sell it, and the license key this site holds for it
            'market'    => expAppStoreMarket::offers( $appName ),
            'license'   => expAppStoreMarket::license( $appName ),
        );
        foreach ( $data['versions'] as $key => $version )
        {
            $data['versions'][$key]['here'] = $version['version'] === $app['installed'] ? 0 : 1;
        }
        $sortSpec = array(
            'columns' => array(
                'version'  => array( 'field' => 'version', 'type' => 'version' ),
                'released' => array( 'field' => 'time', 'type' => 'date' ),
                'php'      => array( 'field' => 'php', 'type' => 'text' ),
                'here'     => array( 'field' => 'here', 'type' => 'number' ),
            ),
            'default' => 'released', 'order' => 'desc', 'rows' => 'versions',
            'base' => 'appstore/view/app-detail/(vendor)/' . $vendor . '/(package)/' . $package,
        );
        break;

    case 'remove':
        // the confirmation of a removal: what goes, how, on which nodes, and why it cannot when it cannot
        $extensionParam = isset( $Params['Extension'] ) ? (string)$Params['Extension'] : '';
        $removeName = $appName !== '' ? $appName : ( preg_match( '/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}$/', $extensionParam ) ? 'extension:' . $extensionParam : '' );
        if ( $removeName === '' )
        {
            return $Module->handleError( eZError::KERNEL_NOT_AVAILABLE, 'kernel' );
        }
        $installed = expAppStoreCatalog::installed();
        $row = isset( $installed[$removeName] ) ? $installed[$removeName] : null;
        if ( !$row && $extensionParam !== '' )
        {
            foreach ( $installed as $candidate )
            {
                if ( $candidate['extension'] === $extensionParam )
                {
                    $row = $candidate;
                    break;
                }
            }
        }
        $refusal = $row ? expAppStoreInstaller::removeRefusal( $row, eZExtension::activeExtensions() ) : $removeName . ' is not installed';
        $data = array(
            'name'    => $row ? $row['name'] : $removeName,
            'row'     => $row,
            'refusal' => $refusal,
            'nodes'   => array_keys( expAppStoreNodes::load()['hosts'] ),
            'runs'    => expAppStoreRun::fetchList( 5, $row ? $row['name'] : $removeName ),
            'blocked' => expAppStoreRun::blockedReason(),
            'self_url' => '/appstore/view/remove/' . ( $appName !== '' ? '(vendor)/' . $vendor . '/(package)/' . $package : '(extension)/' . $extensionParam ),
            'app_url' => $row && expAppStore::isPackageName( $row['name'] )
                ? 'appstore/view/app-detail/(vendor)/' . strtok( $row['name'], '/' ) . '/(package)/' . substr( $row['name'], strpos( $row['name'], '/' ) + 1 ) : '',
        );
        break;

    case 'library':
        $library = new expAppStoreLibrary();
        $rows = $library->cachedRows();
        $filter = isset( $Params['Filter'] ) ? (string)$Params['Filter'] : 'apps';
        $filters = array( 'apps', 'extensions', 'active', 'inactive', 'git', 'libraries', 'all' );
        if ( !in_array( $filter, $filters, true ) )
        {
            $filter = 'apps';
        }
        $shown = array_values( array_filter( $rows, function ( $row ) use ( $filter )
        {
            switch ( $filter )
            {
                case 'apps':       return $row['extension'] !== '' || $row['direct'];
                case 'extensions': return $row['extension'] !== '';
                case 'active':     return $row['active'];
                case 'inactive':   return $row['extension'] !== '' && !$row['active'];
                case 'git':        return $row['method'] === 'git' || $row['git'];
                case 'libraries':  return $row['extension'] === '';
                default:           return true;
            }
        } ) );
        // each row as the list's buttons need it: what is installed, the update check's newest release, its source
        $checked = expAppStoreCatalog::checked();
        foreach ( $shown as $key => $row )
        {
            $latest = isset( $checked[$row['name']]['latest'] ) ? (string)$checked[$row['name']]['latest'] : '';
            $shown[$key] += array( 'installed' => $row['version'] !== '' ? $row['version'] : '-', 'installed_method' => $row['method'], 'latest' => $latest,
                                   'has_update' => $latest !== '' && expAppStore::isNewer( $latest, $row['version'] ),
                                   // a web address only (no ssh remote, no credentials in it)
                                   'repository' => isset( $row['source_url'] ) && preg_match( '#^https?://[^/@\s]+/[^\s@]+$#', (string)$row['source_url'] )
                                       ? preg_replace( '/\.git$/', '', (string)$row['source_url'] ) : '' );
            // the official status; Library lists every installed app, a deprecated one nowhere (owner rule, display rules)
            $shown[$key] = expAppStoreDisplayRules::annotate( $shown[$key] + ( $row['extension'] !== ''
                ? expAppStoreDisplayRules::extensionStatus( eZExtension::baseDirectory() . '/' . $row['extension'] ) : array() ) );
            if ( expAppStoreDisplayRules::hiddenAsDeprecated( $shown[$key] ) )
            {
                unset( $shown[$key] );
            }
        }
        $shown = array_values( $shown );
        $data = array( 'rows' => $shown, 'summary' => expAppStoreLibrary::summary( $rows ), 'filter' => $filter, 'filters' => $filters );
        $sortSpec = array(
            'columns' => array(
                'app'       => array( 'field' => 'title', 'type' => 'text' ),
                'version'   => array( 'field' => 'version', 'type' => 'version' ),
                'released'  => array( 'field' => 'time', 'type' => 'date' ),
                'method'    => array( 'field' => 'method', 'type' => 'text' ),
                'extension' => array( 'field' => 'extension', 'type' => 'text' ),
                'required'  => array( 'field' => 'constraint', 'type' => 'text' ),
            ),
            'default' => 'app', 'order' => 'asc', 'rows' => 'rows',
            'base' => 'appstore/view/library' . ( $filter !== 'apps' ? '/(filter)/' . $filter : '' ),
        );
        $data['cache_key'] = sha1( $library->stateKey() . '|' . $filter . '|' . (int)expAppStore::canInstall() . '|' . eZLocale::instance()->localeFullCode()
                                   . '|' . expAppStoreDisplayRules::settingsKey() );
        break;

    case 'updates':
        $library = new expAppStoreLibrary();
        $data = expAppStoreUpdates::cached( $library );
        $data['stale'] = expAppStoreHttp::$stale;
        $data['runs'] = expAppStoreRun::fetchList( 5 );
        $data['blocked'] = expAppStoreRun::blockedReason();
        $data['cache_key'] = sha1( $library->stateKey() . '|' . @filemtime( expAppStore::runDir() . '/refresh.json' ) . '|' . $data['blocked'] . '|' . (int)expAppStore::canInstall() . '|' . eZLocale::instance()->localeFullCode()
                                   . '|' . expAppStoreDisplayRules::settingsKey() );
        $rank = array( 'update' => 0, 'branch' => 1, 'unknown' => 2, 'current' => 3 );
        foreach ( $data['rows'] as $key => $row )
        {
            $data['rows'][$key]['state_rank'] = $rank[$row['state']];
            // Updates lists every installed app, a deprecated one nowhere (owner rule, display rules)
            $data['rows'][$key] = expAppStoreDisplayRules::annotate( $data['rows'][$key] + ( !empty( $row['extension'] )
                ? expAppStoreDisplayRules::extensionStatus( eZExtension::baseDirectory() . '/' . $row['extension'] ) : array() ) );
            if ( expAppStoreDisplayRules::hiddenAsDeprecated( $data['rows'][$key] ) )
            {
                unset( $data['rows'][$key] );
            }
        }
        $sortSpec = array(
            'columns' => array(
                'app'       => array( 'field' => 'title', 'type' => 'text' ),
                'installed' => array( 'field' => 'version', 'type' => 'version' ),
                'newest'    => array( 'field' => 'latest', 'type' => 'version' ),
                'released'  => array( 'field' => 'latest_time', 'type' => 'date' ),
                'state'     => array( 'field' => 'state_rank', 'type' => 'number' ),
            ),
            'default' => 'state', 'order' => 'asc', 'rows' => 'rows', 'base' => 'appstore/view/updates',
        );
        break;

    case 'downloads':
        // every app of the catalogue, a page at a time; # is its place by downloads. A page of the ranking holds
        // [AppStore] DownloadsPerPage apps (48): the stores' own Downloads pages show one page of it
        $perPage = max( $perPage, (int)expAppStore::setting( 'AppStore', 'DownloadsPerPage', 48 ) );
        $data = expAppStoreCatalog::downloads( 0 );
        foreach ( $data['apps'] as $index => $app )
        {
            $data['apps'][$index]['rank'] = $index + 1;
            $data['apps'][$index]['state_rank'] = $app['has_update'] ? 0 : ( $app['installed'] !== '' ? 1 : 2 );
            // a whole number with its thousands: the locale's number format printed downloads with two decimals
            $data['apps'][$index]['downloads_full'] = number_format( (int)$app['downloads'] );
        }
        $data['total_downloads_full'] = number_format( (int)$data['total_downloads'] );
        $sortSpec = array(
            'columns' => array(
                'rank'      => array( 'field' => 'rank', 'type' => 'number' ),
                'app'       => array( 'field' => 'title', 'type' => 'text' ),
                'downloads' => array( 'field' => 'downloads', 'type' => 'number' ),
                'here'      => array( 'field' => 'state_rank', 'type' => 'number' ),
            ),
            'default' => 'rank', 'order' => 'asc', 'rows' => 'apps', 'paged' => true, 'base' => 'appstore/view/downloads',
        );
        break;

    case 'categories':
        $category = isset( $Params['Category'] ) ? (string)$Params['Category'] : '';
        $labels = expAppStore::categories();
        // cards (the default) or a table whose headings sort it
        $view = isset( $Params['View'] ) && $Params['View'] === 'list' ? 'list' : 'grid';
        $viewParam = $view === 'list' ? '/(view)/list' : '';
        if ( $category !== '' && isset( $labels[$category] ) )
        {
            $data = expAppStoreCatalog::category( $category, 1, 100000 );
            // the subcategories of the category ([Categories] SubcategoryList[]) that have apps, as tabs; (sub)/<id>
            // shows one of them
            $subLabels = expAppStore::subcategories( $category );
            $subCounts = array();
            foreach ( $data['apps'] as $app )
            {
                $sub = isset( $app['subcategory'] ) ? (string)$app['subcategory'] : '';
                $subCounts[$sub] = isset( $subCounts[$sub] ) ? $subCounts[$sub] + 1 : 1;
            }
            $data['subcategories'] = array();
            foreach ( $subLabels as $subId => $subLabel )
            {
                if ( isset( $subCounts[$subId] ) )
                {
                    $data['subcategories'][] = array( 'id' => $subId, 'label' => $subLabel, 'count' => $subCounts[$subId] );
                }
            }
            $subcategory = isset( $Params['Subcategory'] ) ? (string)$Params['Subcategory'] : '';
            if ( $subcategory !== '' && isset( $subLabels[$subcategory] ) )
            {
                $data['apps'] = array_values( array_filter( $data['apps'], function ( $app ) use ( $subcategory ) {
                    return isset( $app['subcategory'] ) && $app['subcategory'] === $subcategory;
                } ) );
                $data['total'] = count( $data['apps'] );
            }
            else
            {
                $subcategory = '';
            }
            $data['subcategory'] = $subcategory;
            $data['subcategory_label'] = $subcategory !== '' ? $subLabels[$subcategory] : '';
            $data['category_total'] = array_sum( $subCounts );
            foreach ( $data['apps'] as $index => $app )
            {
                $data['apps'][$index]['state_rank'] = $app['has_update'] ? 0 : ( $app['installed'] !== '' ? 1 : 2 );
                // the store's own order (Supported before Approved, then downloads), the default of the page
                $data['apps'][$index]['listed_order'] = $index;
            }
            $data['category'] = $category;
            $data['label'] = $labels[$category];
            $subParam = $subcategory !== '' ? '/(sub)/' . $subcategory : '';
            $sortSpec = array(
                'columns' => array(
                    'app'       => array( 'field' => 'title', 'type' => 'text' ),
                    'vendor'    => array( 'field' => 'vendor', 'type' => 'text' ),
                    'downloads' => array( 'field' => 'downloads', 'type' => 'number' ),
                    'stars'     => array( 'field' => 'favers', 'type' => 'number' ),
                    'here'      => array( 'field' => 'state_rank', 'type' => 'number' ),
                    'listed'    => array( 'field' => 'listed_order', 'type' => 'number' ),
                ),
                'default' => 'listed', 'order' => 'asc', 'rows' => 'apps', 'paged' => true,
                'base' => 'appstore/view/categories/(category)/' . $category . $subParam . $viewParam,
            );
        }
        else
        {
            $data = array( 'category' => '', 'list' => expAppStoreCatalog::categories(), 'apps_total' => 0 );
            foreach ( $data['list'] as $key => $row )
            {
                $data['list'][$key]['top_title'] = $row['top']['title'];
                $data['list'][$key]['top_downloads'] = $row['top']['downloads'];
                $data['apps_total'] += $row['count'];
            }
            $sortSpec = array(
                'columns' => array(
                    'category'  => array( 'field' => 'label', 'type' => 'text' ),
                    'apps'      => array( 'field' => 'count', 'type' => 'number' ),
                    'top'       => array( 'field' => 'top_title', 'type' => 'text' ),
                    'downloads' => array( 'field' => 'top_downloads', 'type' => 'number' ),
                ),
                'default' => 'category', 'order' => 'asc', 'rows' => 'list', 'base' => 'appstore/view/categories' . $viewParam,
            );
        }
        $data['view'] = $view;
        break;

    case 'sources':
        $list = array();
        foreach ( expAppStoreSources::all() as $id => $source )
        {
            $list[] = array( 'id' => $id, 'name' => $source->name(), 'type' => $source->type(), 'url' => $source->url(),
                             'vendors' => $source->vendors(), 'types' => $source->types(), 'class' => get_class( $source ) );
        }
        $cacheFiles = glob( expAppStore::cacheDir() . '/*/*.json' ) ?: array();
        $newest = 0;
        foreach ( $cacheFiles as $file )
        {
            $newest = max( $newest, (int)filemtime( $file ) );
        }
        $data = array(
            'sources'  => $list,
            'errors'   => expAppStoreSources::$errors,
            'types'    => (array)expAppStore::setting( 'SourceTypes', 'Types', array() ),
            'cache'    => array( 'dir' => expAppStore::cacheDir(), 'files' => count( $cacheFiles ), 'newest' => $newest ),
            'ttl'      => (array)expAppStore::setting( 'Cache', 'TTL', array() ),
            'refresh'  => expAppStore::readJson( expAppStore::runDir() . '/refresh.json' ),
            'github_token' => (string)expAppStore::setting( 'GitHub', 'TokenSecret', '' ) !== '',
        );
        break;

    case 'history':
        $data = array( 'runs' => expAppStoreRun::fetchList( 500, $appName ), 'package' => $appName );
        foreach ( $data['runs'] as $key => $run )
        {
            $data['runs'][$key]['nodes_text'] = implode( ', ', (array)$run['nodes'] );
            $data['runs'][$key]['title'] = expAppStore::title( strpos( $run['package'], 'extension:' ) === 0 ? substr( $run['package'], 10 ) : $run['package'] );
            $data['runs'][$key]['tint'] = expAppStore::tint( $run['package'] );
            $data['runs'][$key]['state'] = $run['rolled_back_by'] !== '' ? 'rolled back' : $run['status'];
        }
        $sortSpec = array(
            'columns' => array(
                'when'  => array( 'field' => 'created', 'type' => 'date' ),
                'app'   => array( 'field' => 'title', 'type' => 'text' ),
                'what'  => array( 'field' => 'label', 'type' => 'text' ),
                'nodes' => array( 'field' => 'nodes_text', 'type' => 'text' ),
                'who'   => array( 'field' => 'user', 'type' => 'text' ),
                'state' => array( 'field' => 'state', 'type' => 'text' ),
            ),
            'default' => 'when', 'order' => 'desc', 'rows' => 'runs', 'paged' => true,
            'base' => 'appstore/view/history' . ( $appName !== '' ? '/(vendor)/' . $vendor . '/(package)/' . $package : '' ),
        );
        break;

    case 'history-detail':
        $run = isset( $Params['Run'] ) ? expAppStoreRun::fetch( (string)$Params['Run'] ) : null;
        if ( !$run )
        {
            return $Module->handleError( eZError::KERNEL_NOT_AVAILABLE, 'kernel' );
        }
        $log = $run->log();
        $data = array( 'run' => $run->data, 'log' => $log, 'log_length' => strlen( $log ),
                       'blocked' => expAppStoreRun::blockedReason(),
                       'can_roll_back' => $run->data['action'] !== 'rollback' && $run->data['status'] === 'finished' && $run->data['rolled_back_by'] === '',
                       'running' => in_array( $run->data['status'], array( 'queued', 'running' ), true ) );
        break;

    case 'develop':
        $data = array( 'vendors' => array(), 'types' => (array)expAppStore::setting( 'Categories', 'TypeCategory', array() ) );
        foreach ( expAppStoreSources::all() as $source )
        {
            $data['vendors'] = array_merge( $data['vendors'], $source->vendors() );
        }
        break;

    case 'information':
        $extensionInfo = function ( $name )
        {
            $dir = eZExtension::baseDirectory() . '/' . $name;
            return array( 'present' => is_dir( $dir ), 'version' => is_dir( $dir ) ? expAppStoreLibrary::extensionVersion( $dir ) : '',
                          'active' => in_array( $name, eZExtension::activeExtensions(), true ) );
        };
        $nodes = expAppStoreNodes::load();
        $data = array(
            'version'    => expAppStoreLibrary::extensionVersion( expAppStore::extensionDir() ),
            'mode'       => $mode,
            'runner'     => expAppStoreRun::runner(),
            'blocked'    => expAppStoreRun::blockedReason(),
            'nodes'      => $nodes,
            'tools'      => array(
                'ezupdate'    => $extensionInfo( 'ezupdate' ) + array( 'ready' => class_exists( 'eZUpdateSnapshot' ) ),
                'git_manager' => $extensionInfo( 'git_manager' ) + array( 'ready' => class_exists( 'GitManagerWorkingCopy' ) ),
                'expqueue'    => $extensionInfo( 'expqueue' ) + array( 'ready' => class_exists( 'expQueue' ) ),
            ),
            'cluster_kernel' => class_exists( 'expClusterRemote' ),
            'methods'    => (array)expAppStore::setting( 'Install', 'Methods', array() ),
            'default_method' => (string)expAppStore::setting( 'Install', 'DefaultMethod', 'composer' ),
            'local_changes' => (string)expAppStore::setting( 'Install', 'LocalChanges', 'refuse' ),
            'deploy'     => (string)expAppStore::setting( 'Install', 'Deploy', 'enabled' ),
            'can_install' => expAppStore::canInstall(),
        );
        $data['hosts'] = array_values( $nodes['hosts'] );
        // the Display rules panel (read only): each rule of appstore.ini [DisplayRules] with the number of the
        // catalogue's apps it hides, and the explanation for one package: information/(vendor)/<v>/(package)/<p>
        $catalogue = expAppStoreSources::catalogue();
        $data['rules'] = expAppStoreDisplayRules::report( $catalogue );
        $data['explain'] = null;
        if ( expAppStore::isPackageName( $appName ) )
        {
            $subject = isset( $catalogue[$appName] ) ? $catalogue[$appName] : expAppStoreSources::app( $appName );
            $data['explain'] = expAppStoreDisplayRules::decide( $subject ? $subject : array( 'name' => $appName ) );
            $data['explain']['known'] = (bool)$subject;
            $data['explain']['type'] = $subject && isset( $subject['type'] ) ? (string)$subject['type'] : '';
        }
        $sortSpec = array(
            'columns' => array(
                'node'   => array( 'field' => 'name', 'type' => 'text' ),
                'ssh'    => array( 'field' => 'ssh', 'type' => 'text' ),
                'root'   => array( 'field' => 'root', 'type' => 'text' ),
                'engine' => array( 'field' => 'engine', 'type' => 'text' ),
                'user'   => array( 'field' => 'user', 'type' => 'text' ),
            ),
            'default' => 'node', 'order' => 'asc', 'rows' => 'hosts', 'base' => 'appstore/view/information',
        );
        break;
}

// the page's list or table in the order asked for, then one page of it when it is paged
if ( $sortSpec !== null )
{
    $sort = expAppStoreSort::resolve( $sortSpec['columns'], $askedSort, $askedOrder, $sortSpec['default'], $sortSpec['order'] );
    $data[$sortSpec['rows']] = expAppStoreSort::rows( (array)$data[$sortSpec['rows']], $sortSpec['columns'][$sort['sort']], $sort['order'] );
    $sort['base'] = $sortSpec['base'] . $modeParam;
    $sort['param'] = $sort['asked'] ? expAppStoreSort::param( $sort['sort'], $sort['order'] ) : '';
    $sort['offset_param'] = $offset > 0 ? '/(offset)/' . $offset : '';
    if ( !empty( $sortSpec['paged'] ) )
    {
        $data['total'] = count( $data[$sortSpec['rows']] );
        if ( $offset >= $data['total'] )
        {
            $offset = 0;
            $sort['offset_param'] = '';
        }
        $data[$sortSpec['rows']] = array_slice( $data[$sortSpec['rows']], $offset, $perPage );
    }
}

$tpl = eZTemplate::factory();
$tpl->setVariable( 'sort', $sort );
$tpl->setVariable( 'page', $page );
$tpl->setVariable( 'data', $data );
$tpl->setVariable( 'error', $error );
$tpl->setVariable( 'mode', $mode );
$tpl->setVariable( 'mode_param', $modeParam );
$tpl->setVariable( 'other_mode', $mode === 'static' ? 'dynamic' : 'static' );
$tpl->setVariable( 'can_install', expAppStore::canInstall() );
$tpl->setVariable( 'can_buy', expAppStore::canBuy() );
$tpl->setVariable( 'blocked', expAppStoreRun::blockedReason() );
// where a run started from a list comes back to
$tpl->setVariable( 'back', '/appstore/view/' . $page . ( $sort ? substr( $sort['base'], strlen( 'appstore/view/' . $page ) ) . $sort['param'] : '' ) );
$tpl->setVariable( 'per_page', $perPage );
$tpl->setVariable( 'offset', $offset );
$tpl->setVariable( 'stale', expAppStoreHttp::$stale );
$tpl->setVariable( 'categories', expAppStore::categories() );
$tpl->setVariable( 'pages', expAppStore::pages() );
$http = eZHTTPTool::instance();
// the error a run could not start with (appstore/action), shown once. Only looked for in a session that exists: asking
// (or removing) with the default forceStart opened a session, and its cookie, for every anonymous visitor, so no
// cache could keep the store's public pages
$flash = $http->hasSessionVariable( 'AppStoreError', false ) ? (string)$http->sessionVariable( 'AppStoreError' ) : '';
$tpl->setVariable( 'flash_error', $flash );
if ( $flash !== '' )
{
    $http->removeSessionVariable( 'AppStoreError' );
}
// a notice of the purchase flow (appstore/bought, appstore/request), shown once, the same way
$notice = $http->hasSessionVariable( 'AppStoreNotice', false ) ? (string)$http->sessionVariable( 'AppStoreNotice' ) : '';
$tpl->setVariable( 'flash_notice', $notice );
if ( $notice !== '' )
{
    $http->removeSessionVariable( 'AppStoreNotice' );
}

$titles = array( 'discover' => 'Discover', 'search' => 'Search', 'app-detail' => 'App', 'library' => 'Library', 'updates' => 'Updates',
                 'downloads' => 'Downloads', 'categories' => 'Categories', 'sources' => 'Sources', 'history' => 'History',
                 'history-detail' => 'Run', 'develop' => 'Develop', 'information' => 'Information', 'remove' => 'Remove' );
$Result = array();
$Result['content'] = $tpl->fetch( 'design:appstore/page.tpl' );
$Result['path'] = array(
    array( 'url' => 'appstore/view/discover', 'text' => ezpI18n::tr( 'extension/exp_app_store', 'App Store' ) ),
    array( 'url' => false, 'text' => $page === 'app-detail' && $appName !== '' ? $appName : ezpI18n::tr( 'extension/exp_app_store', $titles[$page] ) ),
);
$Result['navigation_part'] = 'expappstorenavigationpart';
// No admin sidebar: the App Store brings its own navigation. The scripts the templates require (ezscript_require:
// javascript/appstore.js) are kept in the module's persistent variable, which the pagelayout's ezscript_load prints:
// a persistent variable set here without them dropped the store's script, so its shelf arrows, confirmations, run
// progress and the left column tab did nothing.
$persistent = class_exists( 'ezjscPackerTemplateFunctions' ) ? ezjscPackerTemplateFunctions::getPersistentVariable() : null;
$Result['content_info'] = array( 'persistent_variable' => array_merge( is_array( $persistent ) ? $persistent : array(),
                                                                       array( 'left_menu' => false, 'extra_menu' => false ) ) );
