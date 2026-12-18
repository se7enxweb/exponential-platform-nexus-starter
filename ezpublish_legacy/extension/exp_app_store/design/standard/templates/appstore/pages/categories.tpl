{* Categories: every category as a card (its colour, icon, number of apps and most downloaded app), or one
   category's apps. Both have a switch between the cards and a table whose every heading sorts it (view parameters:
   (view)/list, (sort)/<column>/(order)/asc|desc, on the server); the categories are tabs above them.
   $data: view, and list, apps_total (every category) or category, label, apps (this page), total (one category),
   subcategories (id, label, count: the tabs of the category), subcategory, subcategory_label, category_total. *}
{def $as_glyphs = hash( 'content', 'pencil-square', 'layouts', 'easel', 'media', 'images', 'search', 'search',
                        'commerce', 'piggy-bank', 'community', 'chat-left-dots', 'forms', 'journal-check', 'data', 'plug',
                        'security', 'shield-lock', 'performance', 'speedometer2', 'developer', 'code-square', 'languages', 'translate',
                        'newsletter', 'envelope-paper', 'operations', 'arrow-clockwise', 'extensions', 'puzzle', 'libraries', 'book',
                        'projects', 'box-seam' )
     $as_category_here = concat( 'appstore/view/categories/(category)/', $data.category )
     $as_here = cond( $data.category, concat( $as_category_here, cond( $data.subcategory, concat( '/(sub)/', $data.subcategory ), '' ) ), 'appstore/view/categories' )
     $as_view_param = cond( $data.view|eq( 'list' ), '/(view)/list', '' )}
{if $data.category}
<nav class="a4-crumbs" aria-label="{'Where you are'|i18n( 'extension/exp_app_store' )}"><a href={'appstore/view/categories'|ezurl}>{'Categories'|i18n( 'extension/exp_app_store' )}</a> <span class="a4-icon a4-bi-chevron-right is-small" aria-hidden="true"></span> {if $data.subcategory}<a href={concat( $as_category_here, $as_view_param )|ezurl}>{$data.label|wash}</a> <span class="a4-icon a4-bi-chevron-right is-small" aria-hidden="true"></span> <span aria-current="page">{$data.subcategory_label|wash}</span>{else}<span aria-current="page">{$data.label|wash}</span>{/if}</nav>
{/if}
<header class="a4-pagehead a4-appstore-head">
    <div class="a4-pagehead-main">
        <h1 class="a4-pagehead-title">{if $data.category}{if $data.subcategory}{$data.subcategory_label|wash}{else}{$data.label|wash}{/if}{else}{'Categories'|i18n( 'extension/exp_app_store' )}{/if}</h1>
        <p class="a4-pagehead-sub">{if $data.category}{'%count apps, most downloaded first or as you sort them.'|i18n( 'extension/exp_app_store', '', hash( '%count', $data.total ) )|wash}{else}{'%categories categories, %apps apps: apps by what they do.'|i18n( 'extension/exp_app_store', '', hash( '%categories', $data.list|count, '%apps', $data.apps_total ) )|wash}{/if}</p>
    </div>
    <div class="a4-pagehead-actions">
        <nav class="a4-tabs is-segmented is-icons" aria-label="{'Show as'|i18n( 'extension/exp_app_store' )}">
            <a href={concat( $as_here, $sort.param )|ezurl} title="{'Cards'|i18n( 'extension/exp_app_store' )}"{if $data.view|eq( 'grid' )} class="is-current" aria-current="true"{/if}><span class="a4-icon a4-bi-collection" aria-hidden="true"></span><span class="a4-sr-only">{'Cards'|i18n( 'extension/exp_app_store' )}</span></a>
            <a href={concat( $as_here, '/(view)/list', $sort.param )|ezurl} title="{'Table'|i18n( 'extension/exp_app_store' )}"{if $data.view|eq( 'list' )} class="is-current" aria-current="true"{/if}><span class="a4-icon a4-bi-list-ul" aria-hidden="true"></span><span class="a4-sr-only">{'Table'|i18n( 'extension/exp_app_store' )}</span></a>
        </nav>
    </div>
</header>

{if $data.category}
{if $data.subcategories|count|gt( 1 )}
<nav aria-label="{'Subcategories'|i18n( 'extension/exp_app_store' )}">
<ul class="a4-tabs">
    <li><a href={concat( $as_category_here, $as_view_param )|ezurl}{if $data.subcategory|not} class="is-current" aria-current="page"{/if}>{'All'|i18n( 'extension/exp_app_store' )} <span class="a4-muted">{$data.category_total}</span></a></li>
    {foreach $data.subcategories as $as_sub}
    <li><a href={concat( $as_category_here, '/(sub)/', $as_sub.id, $as_view_param )|ezurl}{if $as_sub.id|eq( $data.subcategory )} class="is-current" aria-current="page"{/if}>{$as_sub.label|wash} <span class="a4-muted">{$as_sub.count}</span></a></li>
    {/foreach}
</ul>
</nav>
{/if}
{if $data.view|eq( 'list' )}
<div class="a4-table-wrap">
<table class="a4-table a4-appstore-table">
    <thead><tr>
        {include uri='design:appstore/parts/th.tpl' key='app' label='App'|i18n( 'extension/exp_app_store' ) sort=$sort}
        {include uri='design:appstore/parts/th.tpl' key='vendor' label='Vendor'|i18n( 'extension/exp_app_store' ) sort=$sort class='a4-appstore-optional'}
        {include uri='design:appstore/parts/th.tpl' key='downloads' label='Downloads'|i18n( 'extension/exp_app_store' ) sort=$sort class='a4-num'}
        {include uri='design:appstore/parts/th.tpl' key='stars' label='Stars'|i18n( 'extension/exp_app_store' ) sort=$sort class='a4-num a4-appstore-optional'}
        {include uri='design:appstore/parts/th.tpl' key='here' label='Here'|i18n( 'extension/exp_app_store' ) sort=$sort}
        <th scope="col" class="a4-end"><span class="a4-sr-only">{'Actions'|i18n( 'extension/exp_app_store' )}</span></th>
    </tr></thead>
    <tbody>
    {foreach $data.apps as $as_app}
    <tr><td><span class="a4-appstore-cell-app">{include uri='design:appstore/parts/tile.tpl' package=$as_app.name title=$as_app.title tint=$as_app.tint link=true()}
            <span><strong>{include uri='design:appstore/parts/app_link.tpl' package=$as_app.name title=$as_app.title}</strong><br /><span class="a4-muted">{$as_app.description|shorten( 90 )|wash}</span></span></span></td>
        <td class="a4-appstore-optional">{$as_app.vendor|wash}</td>
        <td class="a4-num">{$as_app.downloads_text|wash}</td>
        <td class="a4-num a4-appstore-optional">{$as_app.favers|wash}</td>
        <td>{include uri='design:appstore/parts/state.tpl' app=$as_app}</td>
        <td class="a4-end">{include uri='design:appstore/parts/app_actions.tpl' app=$as_app back=concat( $back, $sort.offset_param )}</td></tr>
    {/foreach}
    </tbody>
</table>
</div>
{else}
{include uri='design:appstore/parts/grid.tpl' apps=$data.apps back=concat( $back, $sort.offset_param )}
{/if}
{include uri='design:appstore/parts/pager.tpl' base=concat( $sort.base, $sort.param ) offset=$offset per_page=$per_page total=$data.total}
{else}
{if $data.view|eq( 'list' )}
<div class="a4-table-wrap">
<table class="a4-table a4-appstore-table">
    <thead><tr>
        {include uri='design:appstore/parts/th.tpl' key='category' label='Category'|i18n( 'extension/exp_app_store' ) sort=$sort}
        {include uri='design:appstore/parts/th.tpl' key='apps' label='Apps'|i18n( 'extension/exp_app_store' ) sort=$sort class='a4-num'}
        {include uri='design:appstore/parts/th.tpl' key='top' label='Most downloaded'|i18n( 'extension/exp_app_store' ) sort=$sort}
        {include uri='design:appstore/parts/th.tpl' key='downloads' label='Its downloads'|i18n( 'extension/exp_app_store' ) sort=$sort class='a4-num'}
    </tr></thead>
    <tbody>
    {foreach $data.list as $as_category}
    <tr><td><span class="a4-appstore-cell-app"><span class="a4-appstore-tile is-tint-{$as_category.tint}" aria-hidden="true"><span class="a4-icon a4-bi-{first_set( $as_glyphs[$as_category.id], 'puzzle' )}"></span></span>
            <strong><a href={concat( 'appstore/view/categories/(category)/', $as_category.id )|ezurl}>{$as_category.label|wash}</a></strong></span></td>
        <td class="a4-num">{$as_category.count}</td>
        <td>{include uri='design:appstore/parts/app_link.tpl' package=$as_category.top.name title=$as_category.top_title}</td>
        <td class="a4-num">{$as_category.top.downloads_text|wash}</td></tr>
    {/foreach}
    </tbody>
</table>
</div>
{else}
<ul class="a4-appstore-categories">
    {foreach $data.list as $as_category}
    <li><a class="a4-appstore-category is-tint-{$as_category.tint}" href={concat( 'appstore/view/categories/(category)/', $as_category.id )|ezurl}>
        <span class="a4-appstore-category-head">
            <span class="a4-appstore-tile is-tint-{$as_category.tint}" aria-hidden="true"><span class="a4-icon a4-bi-{first_set( $as_glyphs[$as_category.id], 'puzzle' )}"></span></span>
            <span class="a4-icon a4-bi-chevron-right a4-appstore-category-go" aria-hidden="true"></span>
        </span>
        <span class="a4-appstore-category-title">{$as_category.label|wash}</span>
        <span class="a4-appstore-category-count">{'%count apps'|i18n( 'extension/exp_app_store', '', hash( '%count', $as_category.count ) )}</span>
        <span class="a4-appstore-category-top">{'Most downloaded:'|i18n( 'extension/exp_app_store' )} {$as_category.top_title|wash}</span>
    </a></li>
    {/foreach}
</ul>
{/if}
{/if}
{undef $as_glyphs $as_here $as_category_here $as_view_param}
