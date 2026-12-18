{* Sources: where the apps come from, the cache and the refresh. $data: sources, errors, types, cache, ttl, refresh, github_token. *}
<header class="a4-pagehead a4-appstore-head">
    <div class="a4-pagehead-main">
        <h1 class="a4-pagehead-title">{'Sources'|i18n( 'extension/exp_app_store' )}</h1>
        <p class="a4-pagehead-sub">{'Where the apps come from: appstore.ini [Sources] SourceList[] and one [Source_ID] block each.'|i18n( 'extension/exp_app_store' )}</p>
    </div>
</header>
{foreach $data.errors as $as_error}<div class="a4-notice is-bad">{$as_error|wash}</div>{/foreach}
<ul class="a4-cards a4-appstore-cards">
    {foreach $data.sources as $as_source}
    <li class="a4-card">
        <div class="a4-card-head"><h2 class="a4-card-title"><span class="a4-icon a4-bi-plug" aria-hidden="true"></span> {$as_source.name|wash}</h2><span class="a4-tag">{$as_source.type|wash}</span></div>
        <div class="a4-card-body"><dl class="a4-facts is-rows">
            <div><dt>{'Address'|i18n( 'extension/exp_app_store' )}</dt><dd><a href="{$as_source.url|wash}" target="_blank" rel="noopener noreferrer">{$as_source.url|wash}</a></dd></div>
            <div><dt>{'Catalogue vendors'|i18n( 'extension/exp_app_store' )}</dt><dd>{if $as_source.vendors|count}{$as_source.vendors|implode( ', ' )|wash}{else}{'every vendor'|i18n( 'extension/exp_app_store' )}{/if}</dd></div>
            <div><dt>{'Package types'|i18n( 'extension/exp_app_store' )}</dt><dd>{if $as_source.types|count}{$as_source.types|implode( ', ' )|wash}{else}{'every type'|i18n( 'extension/exp_app_store' )}{/if}</dd></div>
            <div><dt>{'Class'|i18n( 'extension/exp_app_store' )}</dt><dd><code class="a4-appstore-mono">{$as_source.class|wash}</code></dd></div>
        </dl></div>
    </li>
    {/foreach}
    <li class="a4-card">
        <div class="a4-card-head"><h2 class="a4-card-title"><span class="a4-icon a4-bi-git" aria-hidden="true"></span> GitHub</h2><span class="a4-tag">{'release notes'|i18n( 'extension/exp_app_store' )}</span></div>
        <div class="a4-card-body"><p>{'The release notes of apps whose repository is on github.com.'|i18n( 'extension/exp_app_store' )}
            {if $data.github_token}{'Signed in with the token of [GitHub] TokenSecret.'|i18n( 'extension/exp_app_store' )}{else}{'Without a token: 60 requests an hour, cached. Set [GitHub] TokenSecret to a secret of Setup > Secrets for more.'|i18n( 'extension/exp_app_store' )}{/if}</p></div>
    </li>
</ul>
<section class="a4-appstore-section" aria-labelledby="sources-cache">
    <h2 class="a4-h2" id="sources-cache">{'Cache and refresh'|i18n( 'extension/exp_app_store' )}</h2>
    <dl class="a4-facts is-rows">
        <div><dt>{'Cache'|i18n( 'extension/exp_app_store' )}</dt><dd><code class="a4-appstore-mono">{$data.cache.dir|wash}</code>, {$data.cache.files} {'answers'|i18n( 'extension/exp_app_store' )}{if $data.cache.newest}, {'newest'|i18n( 'extension/exp_app_store' )} {$data.cache.newest|l10n( 'shortdatetime' )}{/if}</dd></div>
        <div><dt>{'Kept for'|i18n( 'extension/exp_app_store' )}</dt><dd>{foreach $data.ttl as $as_kind => $as_seconds}{delimiter}, {/delimiter}{$as_kind|wash} {$as_seconds|div( 60 )|round} min{/foreach}</dd></div>
        <div><dt>{'Last refresh'|i18n( 'extension/exp_app_store' )}</dt><dd>{if $data.refresh}{$data.refresh.time|l10n( 'shortdatetime' )}: {$data.refresh.report.catalogue} {'apps'|i18n( 'extension/exp_app_store' )}, {$data.refresh.report.checked} {'installed checked'|i18n( 'extension/exp_app_store' )}, {$data.refresh.report.errors|count} {'errors'|i18n( 'extension/exp_app_store' )}{else}{'not yet'|i18n( 'extension/exp_app_store' )}{/if}</dd></div>
        <div><dt>{'Timer'|i18n( 'extension/exp_app_store' )}</dt><dd>{'extension/exp_app_store/share/systemd: exp-appstore-refresh@.service and .timer (doc/INSTALL.md)'|i18n( 'extension/exp_app_store' )}</dd></div>
    </dl>
    <h3 class="a4-h3">{'Source types'|i18n( 'extension/exp_app_store' )}</h3>
    <ul class="a4-chips">{foreach $data.types as $as_type => $as_class}<li class="a4-chip">{$as_type|wash}: <code class="a4-appstore-mono">{$as_class|wash}</code></li>{/foreach}</ul>
    <p class="a4-muted">{'Planned: GitHub and GitLab accounts, other Packagist accounts, private Composer repositories (the composer type), the packages.exponential.earth registry, the 7x package store.'|i18n( 'extension/exp_app_store' )}</p>
</section>
