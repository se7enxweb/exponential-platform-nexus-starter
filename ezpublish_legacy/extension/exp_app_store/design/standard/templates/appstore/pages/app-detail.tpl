{* One app: what it is, what this site has of it, install or update it on every node, its releases and history.
   $data: app (detail, marked), row (the library row or null), releases (GitHub), versions (stable, newest first),
   runs, methods, default_method, nodes, local_changes, github, categories, curated (the site's hand-written entry or
   null, appstore.ini [Curated]). *}
{if $data.app|not}
{* no source of this site knows it: a local extension, or one gone from its source *}
{def $as_local = $data.row}
<nav class="a4-crumbs" aria-label="{'Where you are'|i18n( 'extension/exp_app_store' )}"><a href={'appstore/view/library'|ezurl}>{'Library'|i18n( 'extension/exp_app_store' )}</a> <span class="a4-icon a4-bi-chevron-right is-small" aria-hidden="true"></span> <span aria-current="page">{$data.title|wash}</span></nav>
<header class="a4-appstore-apphead">
    {include uri='design:appstore/parts/tile.tpl' package=$data.name title=$data.title tint=1 size='is-large'}
    <div class="a4-appstore-apphead-main">
        <h1 class="a4-pagehead-title">{$data.title|wash}</h1>
        <p class="a4-appstore-apphead-name"><code class="a4-appstore-mono">{$data.name|wash}</code></p>
    </div>
</header>
{* a paid app that a store sells needs no notice: its offer below says where it comes from *}
{if or( $as_local, $data.market|count|eq( 0 ) )}<div class="a4-notice is-info" role="status"><strong class="a4-notice-title">{'Not in any source'|i18n( 'extension/exp_app_store' )}</strong>
    <span>{if $as_local}{'No source of this site lists it: it is installed here only (as files, a git working copy or a package of another repository), so the App Store has no releases of it to install or update.'|i18n( 'extension/exp_app_store' )}{else}{'No source of this site lists it, and this site does not have it.'|i18n( 'extension/exp_app_store' )}{/if}{if $data.source_error} ({$data.source_error|wash}){/if}</span></div>{/if}
{if and( is_set( $data.curated ), $data.curated )}{include uri='design:appstore/parts/curated.tpl' entry=$data.curated}{/if}
{include uri='design:appstore/parts/market.tpl' offers=$data.market license=$data.license package=$data.name can_buy=$can_buy}
{if $as_local}
<section class="a4-card a4-appstore-action" aria-labelledby="app-local">
    <div class="a4-card-head"><h2 class="a4-card-title" id="app-local">{'On this site'|i18n( 'extension/exp_app_store' )}</h2></div>
    <div class="a4-card-body">
        <dl class="a4-facts is-rows">
            <div><dt>{'Installed'|i18n( 'extension/exp_app_store' )}</dt><dd><code class="a4-appstore-mono">{if $as_local.version}{$as_local.version|wash}{else}–{/if}</code></dd></div>
            <div><dt>{'Installed with'|i18n( 'extension/exp_app_store' )}</dt><dd>{if $as_local.method|eq( 'files' )}{'files (no Composer, no git)'|i18n( 'extension/exp_app_store' )}{else}{$as_local.method|wash}{/if}</dd></div>
            {if $as_local.extension}<div><dt>{'Extension'|i18n( 'extension/exp_app_store' )}</dt><dd>{$as_local.extension|wash} {if $as_local.active}<span class="a4-badge is-ok">{'active'|i18n( 'extension/exp_app_store' )}</span>{else}<span class="a4-badge">{'not active'|i18n( 'extension/exp_app_store' )}</span>{/if}</dd></div>{/if}
            {if $as_local.description}<div><dt>{'About'|i18n( 'extension/exp_app_store' )}</dt><dd>{$as_local.description|wash}</dd></div>{/if}
        </dl>
        {if $can_install}<p class="a4-appstore-remove">{if $as_local.name|contains( '/' )}{def $as_lp = $as_local.name|explode( '/' )}<a class="a4-btn a4-btn-outline-danger" href={concat( 'appstore/view/remove/(vendor)/', $as_lp[0], '/(package)/', $as_lp[1] )|ezurl}>{'Remove from this site…'|i18n( 'extension/exp_app_store' )}</a>{undef $as_lp}{elseif $as_local.extension}<a class="a4-btn a4-btn-outline-danger" href={concat( 'appstore/view/remove/(extension)/', $as_local.extension )|ezurl}>{'Remove from this site…'|i18n( 'extension/exp_app_store' )}</a>{/if}</p>{/if}
    </div>
</section>
{/if}
{if $data.runs|count}
<section class="a4-card" aria-labelledby="app-local-history">
    <div class="a4-card-head"><h2 class="a4-card-title" id="app-local-history">{'History here'|i18n( 'extension/exp_app_store' )}</h2></div>
    <div class="a4-card-body"><ul class="a4-plain a4-appstore-runlist">
        {foreach $data.runs as $as_run}<li><a href={concat( 'appstore/view/history-detail/(run)/', $as_run.id )|ezurl}>{$as_run.label|wash}</a> {include uri='design:appstore/parts/run_status.tpl' run=$as_run} <span class="a4-muted">{$as_run.created|l10n( 'shortdatetime' )}</span></li>{/foreach}
    </ul></div>
</section>
{/if}
{undef $as_local}
{else}
{def $as_app = $data.app
     $as_row = $data.row
     $as_parts = $as_app.name|explode( '/' )
     $as_self = concat( '/appstore/view/app-detail/(vendor)/', $as_parts[0], '/(package)/', $as_parts[1] )
     $as_sub = first_set( $as_app.subcategory, '' )}
<nav class="a4-crumbs" aria-label="{'Where you are'|i18n( 'extension/exp_app_store' )}">
    <a href={'appstore/view/discover'|ezurl}>{'Discover'|i18n( 'extension/exp_app_store' )}</a>
    <span class="a4-icon a4-bi-chevron-right is-small" aria-hidden="true"></span>
    <a href={concat( 'appstore/view/categories/(category)/', $as_app.category )|ezurl}>{$data.categories[$as_app.category]|wash}</a>
    <span class="a4-icon a4-bi-chevron-right is-small" aria-hidden="true"></span>
    {if $as_sub}<a href={concat( 'appstore/view/categories/(category)/', $as_app.category, '/(sub)/', $as_sub )|ezurl}>{$data.subcategories[$as_sub]|wash}</a>
    <span class="a4-icon a4-bi-chevron-right is-small" aria-hidden="true"></span>
    {/if}<span aria-current="page">{$as_app.title|wash}</span>
</nav>

<header class="a4-appstore-apphead">
    {include uri='design:appstore/parts/tile.tpl' package=$as_app.name title=$as_app.title tint=$as_app.tint size='is-large'}
    <div class="a4-appstore-apphead-main">
        <h1 class="a4-pagehead-title">{$as_app.title|wash}</h1>
        <p class="a4-appstore-apphead-name"><code class="a4-appstore-mono">{$as_app.name|wash}</code>
            {if $as_app.url}<a href="{$as_app.url|wash}" target="_blank" rel="noopener noreferrer">{$as_app.source_name|wash}</a>{/if}</p>
        <p class="a4-badges">
            <span class="a4-tag">{$data.categories[$as_app.category]|wash}{if $as_sub}: {$data.subcategories[$as_sub]|wash}{/if}</span>
            {if $as_app.type}<span class="a4-tag">{$as_app.type|wash}</span>{/if}
            {foreach $as_app.license as $as_license}<span class="a4-tag">{$as_license|wash}</span>{/foreach}
            {include uri='design:appstore/parts/state.tpl' app=$as_app}
            {include uri='design:appstore/parts/status.tpl' app=$as_app}
            <span class="a4-tag">{'Exponential 6'|i18n( 'extension/exp_app_store' )}</span>
            {if $as_app.abandoned}<span class="a4-badge is-bad">{'Abandoned'|i18n( 'extension/exp_app_store' )}</span>{/if}
        </p>
    </div>
    <dl class="a4-appstore-stats">
        <div><dt>{'Downloads'|i18n( 'extension/exp_app_store' )}</dt><dd>{$as_app.downloads_text|wash}</dd></div>
        <div><dt>{'This month'|i18n( 'extension/exp_app_store' )}</dt><dd>{$as_app.monthly|wash}</dd></div>
        <div><dt>{'Stars'|i18n( 'extension/exp_app_store' )}</dt><dd>{$as_app.stars|wash}</dd></div>
        <div><dt>{'Latest'|i18n( 'extension/exp_app_store' )}</dt><dd>{if $as_app.latest}{$as_app.latest|wash}{else}–{/if}</dd></div>
    </dl>
</header>

{if and( is_set( $data.curated ), $data.curated )}{include uri='design:appstore/parts/curated.tpl' entry=$data.curated}{/if}

<div class="a4-appstore-detail">
<div class="a4-appstore-detail-main">
    <section class="a4-appstore-section" aria-labelledby="about-app">
        <h2 class="a4-h2" id="about-app">{'About this app'|i18n( 'extension/exp_app_store' )}</h2>
        <p class="a4-appstore-lead">{$as_app.description|wash}</p>
        {if $as_app.keywords|count}<p class="a4-chips">{foreach $as_app.keywords as $as_keyword}<span class="a4-chip">{$as_keyword|wash}</span>{/foreach}</p>{/if}
    </section>

    <section class="a4-appstore-section" aria-labelledby="app-releases">
        <h2 class="a4-h2" id="app-releases">{'What is new'|i18n( 'extension/exp_app_store' )}</h2>
        {if $data.releases|count}
        <ol class="a4-timeline a4-appstore-releases">
            {foreach $data.releases as $as_release}
            <li>
                <div class="a4-timeline-meta"><strong>{$as_release.title|wash}</strong>
                    <span class="a4-timeline-time">{$as_release.time|l10n( 'shortdate' )}</span>
                    {if $as_release.tag|eq( $as_app.installed )}<span class="a4-badge is-ok">{'installed'|i18n( 'extension/exp_app_store' )}</span>{/if}
                    {if $as_release.prerelease}<span class="a4-badge is-warn">{'pre-release'|i18n( 'extension/exp_app_store' )}</span>{/if}</div>
                <div class="a4-timeline-body">
                    {if $as_release.body}<pre class="a4-appstore-notes">{$as_release.body|shorten( 1500 )|wash}</pre>{/if}
                    {if $as_release.url}<a href="{$as_release.url|wash}" target="_blank" rel="noopener noreferrer">{'Release on GitHub'|i18n( 'extension/exp_app_store' )}</a>{/if}
                </div>
            </li>
            {/foreach}
        </ol>
        {elseif $data.github}
        <p class="a4-muted">{'The repository has no GitHub releases; the versions below are its tags.'|i18n( 'extension/exp_app_store' )}</p>
        {else}
        <p class="a4-muted">{'Release notes are read from GitHub; this repository is elsewhere.'|i18n( 'extension/exp_app_store' )}</p>
        {/if}
    </section>

    <section class="a4-appstore-section" aria-labelledby="app-versions">
        <h2 class="a4-h2" id="app-versions">{'Versions'|i18n( 'extension/exp_app_store' )}</h2>
        <div class="a4-table-wrap">
        <table class="a4-table a4-appstore-table">
            <thead><tr>{include uri='design:appstore/parts/th.tpl' key='version' label='Version'|i18n( 'extension/exp_app_store' ) sort=$sort}{include uri='design:appstore/parts/th.tpl' key='released' label='Released'|i18n( 'extension/exp_app_store' ) sort=$sort}{include uri='design:appstore/parts/th.tpl' key='php' label='PHP' sort=$sort}{include uri='design:appstore/parts/th.tpl' key='here' label='Here'|i18n( 'extension/exp_app_store' ) sort=$sort}</tr></thead>
            <tbody>
            {foreach $data.versions as $as_version}
            <tr><td><code class="a4-appstore-mono">{$as_version.version|wash}</code></td><td>{if $as_version.time}{$as_version.time|l10n( 'shortdate' )}{/if}</td>
                <td>{$as_version.php|wash}</td><td>{if $as_version.version|eq( $as_app.installed )}<span class="a4-badge is-ok">{'installed'|i18n( 'extension/exp_app_store' )}</span>{/if}</td></tr>
            {/foreach}
            </tbody>
        </table>
        </div>
    </section>
</div>

<aside class="a4-appstore-detail-side">
    {include uri='design:appstore/parts/market.tpl' offers=$data.market license=$data.license package=$as_app.name can_buy=$can_buy}
    {if and( is_set( $as_app.client_app ), $as_app.client_app )}
    {* an app for phones, desktops and the browser (source type apps): its downloads, never an Install button *}
    <section class="a4-card a4-appstore-action" aria-labelledby="app-get">
        <div class="a4-card-head"><h2 class="a4-card-title" id="app-get">{'Get the app'|i18n( 'extension/exp_app_store' )}</h2></div>
        <div class="a4-card-body">
            <p class="a4-muted">{'This is an app for phones, desktops and the browser. It works with this site and is not installed into it.'|i18n( 'extension/exp_app_store' )}</p>
            {if $as_app.platforms|count}
            <ul class="a4-appstore-platforms">
            {foreach $as_app.platforms as $as_platform}
                <li><a class="a4-btn" href="{$as_platform.url|wash}" target="_blank" rel="noopener noreferrer">{$as_platform.label|wash}</a>{if $as_platform.note} <span class="a4-muted">{$as_platform.note|wash}</span>{/if}</li>
            {/foreach}
            </ul>
            {else}
            <p class="a4-muted">{'No download is published yet.'|i18n( 'extension/exp_app_store' )}</p>
            {/if}
            {if $as_app.latest}<p class="a4-muted">{'Newest release'|i18n( 'extension/exp_app_store' )} <code class="a4-appstore-mono">{$as_app.latest|wash}</code></p>{/if}
        </div>
    </section>
    {else}
    <section class="a4-card a4-appstore-action" aria-labelledby="app-install">
        <div class="a4-card-head"><h2 class="a4-card-title" id="app-install">{if $as_row}{'On this site'|i18n( 'extension/exp_app_store' )}{else}{'Install'|i18n( 'extension/exp_app_store' )}{/if}</h2></div>
        <div class="a4-card-body">
            {if $as_row}
            <dl class="a4-facts is-rows">
                <div><dt>{'Installed'|i18n( 'extension/exp_app_store' )}</dt><dd><code class="a4-appstore-mono">{$as_row.version|wash}</code></dd></div>
                <div><dt>{'Installed with'|i18n( 'extension/exp_app_store' )}</dt><dd>{if $as_row.method|eq( 'files' )}{'files (no Composer, no git): an update adopts it into Composer'|i18n( 'extension/exp_app_store' )}{else}{$as_row.method|wash}{/if}</dd></div>
                {if $as_row.extension}<div><dt>{'Extension'|i18n( 'extension/exp_app_store' )}</dt><dd>{$as_row.extension|wash} {if $as_row.active}<span class="a4-badge is-ok">{'active'|i18n( 'extension/exp_app_store' )}</span>{else}<span class="a4-badge">{'not active'|i18n( 'extension/exp_app_store' )}</span>{/if}</dd></div>{/if}
            </dl>
            {/if}
            {if $data.blocked}<div class="a4-notice is-warn" role="status">{$data.blocked|wash}</div>{/if}
            {if and( $can_install, $data.versions|count, $data.blocked|not )}
            <form class="a4-form a4-appstore-installform" method="post" action={'appstore/action'|ezurl} data-appstore-confirm="{'This changes the code of the site on every node. Go on?'|i18n( 'extension/exp_app_store' )}">
                <input type="hidden" name="AppStoreAction" value="{if $as_row}update{else}install{/if}" />
                <input type="hidden" name="Package" value="{$as_app.name|wash}" />
                <input type="hidden" name="RedirectURI" value="{$as_self|wash}" />
                <div class="a4-field">
                    <label for="appstore-version">{'Version'|i18n( 'extension/exp_app_store' )}</label>
                    <select class="a4-input" id="appstore-version" name="Version">
                        {foreach $data.versions as $as_version}{if $as_version.version|ne( $as_app.installed )}<option value="{$as_version.version|wash}">{$as_version.version|wash}{if $as_version.version|eq( $as_app.latest )} ({'newest'|i18n( 'extension/exp_app_store' )}){/if}</option>{/if}{/foreach}
                    </select>
                </div>
                <div class="a4-field">
                    <label for="appstore-method">{'Install with'|i18n( 'extension/exp_app_store' )}</label>
                    <select class="a4-input" id="appstore-method" name="Method">
                        {foreach $data.methods as $as_method}<option value="{$as_method|wash}"{if $as_method|eq( $data.default_method )} selected="selected"{/if}>{if $as_method|eq( 'git' )}{'git (a clone at the release tag)'|i18n( 'extension/exp_app_store' )}{else}{'Composer (composer require)'|i18n( 'extension/exp_app_store' )}{/if}</option>{/foreach}
                    </select>
                </div>
                <fieldset class="a4-field a4-radios">
                    <legend>{'Local changes'|i18n( 'extension/exp_app_store' )}</legend>
                    <label class="a4-check"><input type="radio" name="LocalChanges" value="refuse"{if $data.local_changes|ne( 'stash' )} checked="checked"{/if} /> {'Stop when there are any'|i18n( 'extension/exp_app_store' )}</label>
                    <label class="a4-check"><input type="radio" name="LocalChanges" value="stash"{if $data.local_changes|eq( 'stash' )} checked="checked"{/if} /> {'Stash them first (git stash)'|i18n( 'extension/exp_app_store' )}</label>
                </fieldset>
                <p class="a4-help">{'Runs on %count node(s): %nodes. Autoloads, caches and the deploy follow; a failure rolls back every node.'|i18n( 'extension/exp_app_store', '', hash( '%count', $data.nodes|count, '%nodes', $data.nodes|implode( ', ' ) ) )|wash}</p>
                <button class="a4-btn a4-btn-primary a4-btn-large" type="submit" name="AppStoreRunButton" data-ezx-busy="{'Working…'|i18n( 'extension/exp_app_store' )}">{if and( $as_row, $as_row.method|eq( 'files' ) )}{'Update (adopt into Composer)'|i18n( 'extension/exp_app_store' )}{elseif $as_app.has_update}{'Update'|i18n( 'extension/exp_app_store' )}{elseif $as_row}{'Change version'|i18n( 'extension/exp_app_store' )}{else}{'Get'|i18n( 'extension/exp_app_store' )}{/if}</button>
            </form>
            {elseif $can_install|not}
            <p class="a4-muted">{'Installing needs the policy appstore/install.'|i18n( 'extension/exp_app_store' )}</p>
            {else}
            <p class="a4-muted">{'This app has no stable release to install.'|i18n( 'extension/exp_app_store' )}</p>
            {/if}
            {if and( $as_row, $can_install )}
            <p class="a4-appstore-remove"><a class="a4-btn a4-btn-outline-danger" href={concat( 'appstore/view/remove/(vendor)/', $as_parts[0], '/(package)/', $as_parts[1] )|ezurl}>{'Remove from this site…'|i18n( 'extension/exp_app_store' )}</a></p>
            {/if}
        </div>
    </section>
    {/if}

    <section class="a4-card" aria-labelledby="app-info">
        <div class="a4-card-head"><h2 class="a4-card-title" id="app-info">{'Information'|i18n( 'extension/exp_app_store' )}</h2></div>
        <div class="a4-card-body">
            <dl class="a4-facts is-rows">
                <div><dt>{'Vendor'|i18n( 'extension/exp_app_store' )}</dt><dd>{$as_app.vendor|wash}</dd></div>
                {if $as_app.authors|count}<div><dt>{'Authors'|i18n( 'extension/exp_app_store' )}</dt><dd>{foreach $as_app.authors as $as_author}{delimiter}, {/delimiter}{first_set( $as_author.name, '' )|wash}{/foreach}</dd></div>{/if}
                {if $as_app.php}<div><dt>PHP</dt><dd><code class="a4-appstore-mono">{$as_app.php|wash}</code></dd></div>{/if}
                {if $as_app.repository}<div><dt>{'Repository'|i18n( 'extension/exp_app_store' )}</dt><dd><a href="{$as_app.repository|wash}" target="_blank" rel="noopener noreferrer">{$as_app.repository|wash}</a></dd></div>{/if}
                {if $as_app.homepage}<div><dt>{'Homepage'|i18n( 'extension/exp_app_store' )}</dt><dd><a href="{$as_app.homepage|wash}" target="_blank" rel="noopener noreferrer">{$as_app.homepage|wash}</a></dd></div>{/if}
                {if $as_app.created}<div><dt>{'First published'|i18n( 'extension/exp_app_store' )}</dt><dd>{$as_app.created|l10n( 'shortdate' )}</dd></div>{/if}
                <div><dt>{'Dependents'|i18n( 'extension/exp_app_store' )}</dt><dd>{$as_app.dependents|wash}</dd></div>
                <div><dt>{'Source'|i18n( 'extension/exp_app_store' )}</dt><dd>{$as_app.source_name|wash}</dd></div>
            </dl>
        </div>
    </section>

    {if $data.runs|count}
    <section class="a4-card" aria-labelledby="app-history">
        <div class="a4-card-head"><h2 class="a4-card-title" id="app-history">{'History here'|i18n( 'extension/exp_app_store' )}</h2></div>
        <div class="a4-card-body">
            <ul class="a4-plain a4-appstore-runlist">
                {foreach $data.runs as $as_run}
                <li><a href={concat( 'appstore/view/history-detail/(run)/', $as_run.id )|ezurl}>{$as_run.label|wash}</a>
                    {include uri='design:appstore/parts/run_status.tpl' run=$as_run}
                    <span class="a4-muted">{$as_run.created|l10n( 'shortdatetime' )}</span></li>
                {/foreach}
            </ul>
        </div>
    </section>
    {/if}
</aside>
</div>
{undef $as_app $as_row $as_parts $as_self $as_sub}
{/if}
