{* Updates: the installed version of each app against its newest release. $data: rows, counts, stale, runs. *}
<header class="a4-pagehead a4-appstore-head">
    <div class="a4-pagehead-main">
        <h1 class="a4-pagehead-title">{'Updates'|i18n( 'extension/exp_app_store' )}</h1>
        <p class="a4-pagehead-sub">{'The installed apps against their newest releases in the sources.'|i18n( 'extension/exp_app_store' )}</p>
    </div>
</header>
<ul class="a4-figures a4-appstore-figures">
    <li class="a4-figure"><strong>{$data.counts.update}</strong> <span>{'updates'|i18n( 'extension/exp_app_store' )}</span></li>
    <li class="a4-figure"><strong>{$data.counts.current}</strong> <span>{'up to date'|i18n( 'extension/exp_app_store' )}</span></li>
    <li class="a4-figure"><strong>{$data.counts.branch}</strong> <span>{'from a branch'|i18n( 'extension/exp_app_store' )}</span></li>
    <li class="a4-figure"><strong>{$data.counts.unknown}</strong> <span>{'not in a source'|i18n( 'extension/exp_app_store' )}</span></li>
</ul>
{if $data.blocked}<div class="a4-notice is-warn" role="status">{$data.blocked|wash}</div>{/if}
{* the table, kept until the library, the last refresh, the right to install or the reason runs are blocked change *}
{cache-block keys=array( 'appstore-updates', $data.cache_key, $sort.sort, $sort.order ) ignore_content_expiry}
<div class="a4-table-wrap">
<table class="a4-table a4-appstore-table">
    <thead><tr>
        {include uri='design:appstore/parts/th.tpl' key='app' label='App'|i18n( 'extension/exp_app_store' ) sort=$sort}
        {include uri='design:appstore/parts/th.tpl' key='installed' label='Installed'|i18n( 'extension/exp_app_store' ) sort=$sort}
        {include uri='design:appstore/parts/th.tpl' key='newest' label='Newest'|i18n( 'extension/exp_app_store' ) sort=$sort}
        {include uri='design:appstore/parts/th.tpl' key='released' label='Released'|i18n( 'extension/exp_app_store' ) sort=$sort class='a4-appstore-optional'}
        {include uri='design:appstore/parts/th.tpl' key='state' label='State'|i18n( 'extension/exp_app_store' ) sort=$sort}
        <th scope="col"><span class="a4-sr-only">{'Action'|i18n( 'extension/exp_app_store' )}</span></th>
    </tr></thead>
    <tbody>
    {foreach $data.rows as $as_row}
    <tr{if $as_row.state|eq( 'update' )} class="a4-appstore-has-update"{/if}>
        <td><span class="a4-appstore-cell-app">{include uri='design:appstore/parts/tile.tpl' package=$as_row.name title=$as_row.title tint=$as_row.tint link=true()}
            <span><strong>{include uri='design:appstore/parts/app_link.tpl' package=$as_row.name title=$as_row.title}</strong> {include uri='design:appstore/parts/status.tpl' app=$as_row}<br /><span class="a4-muted">{$as_row.name|wash}</span></span></span></td>
        <td><code class="a4-appstore-mono">{$as_row.version|wash}</code>{if $as_row.method|eq( 'files' )} <span class="a4-badge is-warn">{'installed as files'|i18n( 'extension/exp_app_store' )}</span>{/if}</td>
        <td>{if $as_row.latest}<code class="a4-appstore-mono">{$as_row.latest|wash}</code>{else}–{/if}</td>
        <td class="a4-appstore-optional">{if $as_row.latest_time}{$as_row.latest_time|l10n( 'shortdate' )}{else}<span class="a4-muted">–</span>{/if}</td>
        <td>{switch match=$as_row.state}
            {case match='update'}<span class="a4-badge is-warn">{'update'|i18n( 'extension/exp_app_store' )}</span>{/case}
            {case match='current'}<span class="a4-badge is-ok">{'up to date'|i18n( 'extension/exp_app_store' )}</span>{/case}
            {case match='branch'}<span class="a4-badge is-info">{'branch'|i18n( 'extension/exp_app_store' )}</span>{/case}
            {case}<span class="a4-badge">{'unknown'|i18n( 'extension/exp_app_store' )}</span>{/case}
            {/switch}</td>
        <td class="a4-end">{if and( $as_row.state|eq( 'update' ), $can_install, $data.blocked|not )}
            <form method="post" action={'appstore/action'|ezurl} data-appstore-confirm="{'Update %name to %version on every node?'|i18n( 'extension/exp_app_store', '', hash( '%name', $as_row.name, '%version', $as_row.latest ) )|wash}">
                <input type="hidden" name="AppStoreAction" value="update" /><input type="hidden" name="Package" value="{$as_row.name|wash}" />
                <input type="hidden" name="Version" value="{$as_row.latest|wash}" /><input type="hidden" name="RedirectURI" value="/appstore/view/updates" />
                <button class="a4-btn a4-btn-small a4-btn-primary" type="submit" name="AppStoreRunButton">{if $as_row.method|eq( 'files' )}{'Update (adopt into Composer)'|i18n( 'extension/exp_app_store' )}{else}{'Update'|i18n( 'extension/exp_app_store' )}{/if}</button>
            </form>{/if}</td>
    </tr>
    {/foreach}
    </tbody>
</table>
</div>
{/cache-block}
