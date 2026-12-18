{* Discover: the featured apps as banners, the most downloaded apps, then one shelf per category.
   $data: expAppStoreCatalog::discover() (featured, popular, categories, total, stale, errors). *}
<header class="a4-pagehead a4-appstore-head">
    <div class="a4-pagehead-main">
        <h1 class="a4-pagehead-title">{'Discover'|i18n( 'extension/exp_app_store' )}</h1>
        <p class="a4-pagehead-sub">{'%count apps for Exponential, from the sources of this site.'|i18n( 'extension/exp_app_store', '', hash( '%count', $data.total ) )}</p>
    </div>
</header>

{foreach $data.errors as $as_error}<div class="a4-notice is-warn">{$as_error|wash}</div>{/foreach}

{if $data.featured|count}
<section class="a4-appstore-shelf" aria-labelledby="shelf-featured">
    <div class="a4-appstore-shelf-head">
        <h2 class="a4-h2" id="shelf-featured">{'Featured'|i18n( 'extension/exp_app_store' )}</h2>
        <div class="a4-appstore-shelf-actions">
            <button type="button" class="a4-icon-btn" data-appstore-scroll="-1" aria-controls="shelf-list-featured" title="{'Previous'|i18n( 'extension/exp_app_store' )}"><span class="a4-icon a4-bi-chevron-right a4-appstore-flip" aria-hidden="true"></span><span class="a4-sr-only">{'Previous'|i18n( 'extension/exp_app_store' )}</span></button>
            <button type="button" class="a4-icon-btn" data-appstore-scroll="1" aria-controls="shelf-list-featured" title="{'Next'|i18n( 'extension/exp_app_store' )}"><span class="a4-icon a4-bi-chevron-right" aria-hidden="true"></span><span class="a4-sr-only">{'Next'|i18n( 'extension/exp_app_store' )}</span></button>
        </div>
    </div>
    <ul class="a4-appstore-row a4-appstore-banners" id="shelf-list-featured" tabindex="0">
        {foreach $data.featured as $as_app}
        {def $as_parts = $as_app.name|explode( '/' )}
        <li class="a4-appstore-banner is-tint-{$as_app.tint}">
            <a href={concat( 'appstore/view/app-detail/(vendor)/', $as_parts[0], '/(package)/', $as_parts[1] )|ezurl}>
                <span class="a4-appstore-banner-kicker">{$categories[$as_app.category]|wash}</span>
                <span class="a4-appstore-banner-title">{$as_app.title|wash}</span>
                <span class="a4-appstore-banner-text">{$as_app.description|shorten( 150 )|wash}</span>
                <span class="a4-appstore-banner-foot">{$as_parts[0]|wash} · {$as_app.downloads_text|wash} {'downloads'|i18n( 'extension/exp_app_store' )}{if $as_app.installed} · {'installed'|i18n( 'extension/exp_app_store' )} {$as_app.installed|wash}{/if}</span>
            </a>
        </li>
        {undef $as_parts}
        {/foreach}
    </ul>
</section>
{/if}

{if $data.popular|count}
{include uri='design:appstore/parts/shelf.tpl' id='popular' title='Most downloaded'|i18n( 'extension/exp_app_store' ) apps=$data.popular more_url='appstore/view/downloads'}
{/if}

{foreach $data.categories as $as_row}
{include uri='design:appstore/parts/shelf.tpl' id=$as_row.id title=$as_row.label apps=$as_row.apps
         more_url=concat( 'appstore/view/categories/(category)/', $as_row.id ) more_text=concat( 'See all'|i18n( 'extension/exp_app_store' ), ' (', $as_row.count, ')' )}
{/foreach}

{if and( $data.featured|count|eq( 0 ), $data.popular|count|eq( 0 ), $data.rules_on, $data.errors|count|eq( 0 ) )}
<div class="a4-empty">{'No app passes the display rules of this App Store yet (Information, Display rules).'|i18n( 'extension/exp_app_store' )}</div>
{elseif and( $data.featured|count|eq( 0 ), $data.popular|count|eq( 0 ) )}
<div class="a4-empty">{'No source answered and nothing is cached yet. Check Sources, or run the refresh: php extension/exp_app_store/bin/php/appstore.php refresh'|i18n( 'extension/exp_app_store' )}</div>
{/if}
