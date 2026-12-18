{* Downloads: the catalogue by downloads. $data: apps, total_downloads, count. *}
<header class="a4-pagehead a4-appstore-head">
    <div class="a4-pagehead-main">
        <h1 class="a4-pagehead-title">{'Downloads'|i18n( 'extension/exp_app_store' )}</h1>
        <p class="a4-pagehead-sub">{'The catalogue\'s %count apps were downloaded %total times (Packagist.org counts).'|i18n( 'extension/exp_app_store', '', hash( '%count', $data.count, '%total', $data.total_downloads_full ) )|wash}</p>
    </div>
</header>
<div class="a4-table-wrap">
<table class="a4-table a4-appstore-table">
    <thead><tr>{include uri='design:appstore/parts/th.tpl' key='rank' label='#' sort=$sort class='a4-num'}{include uri='design:appstore/parts/th.tpl' key='app' label='App'|i18n( 'extension/exp_app_store' ) sort=$sort}{include uri='design:appstore/parts/th.tpl' key='downloads' label='Downloads'|i18n( 'extension/exp_app_store' ) sort=$sort class='a4-num'}{include uri='design:appstore/parts/th.tpl' key='here' label='Here'|i18n( 'extension/exp_app_store' ) sort=$sort}<th scope="col" class="a4-end"><span class="a4-sr-only">{'Actions'|i18n( 'extension/exp_app_store' )}</span></th></tr></thead>
    <tbody>
    {foreach $data.apps as $as_app}
    <tr><td class="a4-num">{$as_app.rank}</td>
        <td><span class="a4-appstore-cell-app">{include uri='design:appstore/parts/tile.tpl' package=$as_app.name title=$as_app.title tint=$as_app.tint link=true()}
            <span><strong>{include uri='design:appstore/parts/app_link.tpl' package=$as_app.name title=$as_app.title}</strong><br /><span class="a4-muted">{$as_app.description|shorten( 90 )|wash}</span></span></span></td>
        <td class="a4-num">{$as_app.downloads_full|wash}</td>
        <td>{include uri='design:appstore/parts/state.tpl' app=$as_app}</td>
        <td class="a4-end">{include uri='design:appstore/parts/app_actions.tpl' app=$as_app back=concat( $back, $sort.offset_param )}</td></tr>
    {/foreach}
    </tbody>
</table>
</div>
{include uri='design:appstore/parts/pager.tpl' base=concat( $sort.base, $sort.param ) offset=$offset per_page=$per_page total=$data.total}
