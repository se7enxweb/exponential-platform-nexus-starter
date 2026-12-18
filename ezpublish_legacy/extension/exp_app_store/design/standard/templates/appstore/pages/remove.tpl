{* The confirmation of a removal: what goes, how, on which nodes; the form that starts it.
   $data: name, row (library row or null), refusal ('' when it may be removed), nodes, runs, blocked, app_url. *}
{def $as_row = $data.row}
<header class="a4-pagehead a4-appstore-head">
    <div class="a4-pagehead-main">
        <h1 class="a4-pagehead-title">{'Remove %name'|i18n( 'extension/exp_app_store', '', hash( '%name', first_set( $as_row.title, $data.name ) ) )|wash}</h1>
        <p class="a4-pagehead-sub"><code class="a4-appstore-mono">{include uri='design:appstore/parts/app_link.tpl' package=$data.name title=$data.name}</code></p>
    </div>
</header>

<div class="a4-appstore-detail">
<div class="a4-appstore-detail-main">
    {if $as_row}
    <section class="a4-card" aria-labelledby="remove-what">
        <div class="a4-card-head"><h2 class="a4-card-title" id="remove-what">{'What this removes'|i18n( 'extension/exp_app_store' )}</h2></div>
        <div class="a4-card-body">
            <dl class="a4-facts is-rows">
                <div><dt>{'Installed'|i18n( 'extension/exp_app_store' )}</dt><dd><code class="a4-appstore-mono">{if $as_row.version}{$as_row.version|wash}{else}–{/if}</code></dd></div>
                <div><dt>{'Installed with'|i18n( 'extension/exp_app_store' )}</dt><dd>{if $as_row.method|eq( 'files' )}{'files (no Composer, no git)'|i18n( 'extension/exp_app_store' )}{else}{$as_row.method|wash}{/if}</dd></div>
                {if $as_row.extension}<div><dt>{'Extension'|i18n( 'extension/exp_app_store' )}</dt><dd>{$as_row.extension|wash} {if $as_row.active}<span class="a4-badge is-ok">{'active'|i18n( 'extension/exp_app_store' )}</span>{else}<span class="a4-badge">{'not active'|i18n( 'extension/exp_app_store' )}</span>{/if}</dd></div>{/if}
                <div><dt>{'Nodes'|i18n( 'extension/exp_app_store' )}</dt><dd>{$data.nodes|implode( ', ' )|wash}</dd></div>
            </dl>
            {if $data.refusal|not}
            <ol class="a4-appstore-removesteps">
                {if and( $as_row.extension, $as_row.active )}<li>{'The extension %extension is switched off (settings/override/site.ini.append.php).'|i18n( 'extension/exp_app_store', '', hash( '%extension', $as_row.extension ) )|wash}</li>{/if}
                {if $as_row.method|eq( 'composer' )}
                <li>{'A snapshot of composer.json and composer.lock is taken, and a copy of the package folder is kept with it.'|i18n( 'extension/exp_app_store' )}</li>
                <li>{'composer remove of this package only: the packages nothing else needs go with it; when any other installed package would change, nothing is done.'|i18n( 'extension/exp_app_store' )}</li>
                {else}
                <li>{'The folder extension/%extension moves into the run\'s folder under var/; nothing is deleted.'|i18n( 'extension/exp_app_store', '', hash( '%extension', $as_row.extension ) )|wash}</li>
                {/if}
                <li>{'Autoloads, caches and the deploy follow on every node; a failure on one node puts back every node.'|i18n( 'extension/exp_app_store' )}</li>
            </ol>
            <p class="a4-help">{'A rollback from the run\'s page puts everything back: the package or the folder, and the extension switched on again.'|i18n( 'extension/exp_app_store' )}</p>
            {/if}
        </div>
    </section>
    {/if}
</div>

<aside class="a4-appstore-detail-side">
    <section class="a4-card a4-appstore-action" aria-labelledby="remove-confirm">
        <div class="a4-card-head"><h2 class="a4-card-title" id="remove-confirm">{'Confirm'|i18n( 'extension/exp_app_store' )}</h2></div>
        <div class="a4-card-body">
            {if $data.refusal}
            <div class="a4-notice is-bad" role="alert">{$data.refusal|wash}</div>
            {elseif $data.blocked}
            <div class="a4-notice is-warn" role="status">{$data.blocked|wash}</div>
            {elseif $can_install|not}
            <p class="a4-muted">{'Removing needs the policy appstore/install.'|i18n( 'extension/exp_app_store' )}</p>
            {else}
            <form class="a4-form a4-appstore-installform" method="post" action={'appstore/action'|ezurl}>
                <input type="hidden" name="AppStoreAction" value="remove" />
                <input type="hidden" name="Package" value="{$as_row.name|wash}" />
                <input type="hidden" name="RedirectURI" value="{$data.self_url|wash}" />
                <label class="a4-check"><input type="checkbox" name="RemoveConfirmed" value="1" required="required" />
                    {'Remove %name from every node of this site'|i18n( 'extension/exp_app_store', '', hash( '%name', $as_row.name ) )|wash}</label>
                <button class="a4-btn a4-btn-danger a4-btn-large" type="submit" name="AppStoreRunButton" data-ezx-busy="{'Working…'|i18n( 'extension/exp_app_store' )}">{'Remove'|i18n( 'extension/exp_app_store' )}</button>
            </form>
            {/if}
            <p class="a4-appstore-remove">{if $data.app_url}<a href={$data.app_url|ezurl}>{'Back to the app'|i18n( 'extension/exp_app_store' )}</a>{else}<a href={'appstore/view/library'|ezurl}>{'Back to the library'|i18n( 'extension/exp_app_store' )}</a>{/if}</p>
        </div>
    </section>
    {if $data.runs|count}
    <section class="a4-card" aria-labelledby="remove-runs">
        <div class="a4-card-head"><h2 class="a4-card-title" id="remove-runs">{'Recent runs'|i18n( 'extension/exp_app_store' )}</h2></div>
        <div class="a4-card-body">
            <ul class="a4-plain a4-appstore-runlist">
            {foreach $data.runs as $as_run}
                <li><a href={concat( 'appstore/view/history-detail/(run)/', $as_run.id )|ezurl}>{$as_run.label|wash}</a> {include uri='design:appstore/parts/run_status.tpl' run=$as_run}</li>
            {/foreach}
            </ul>
        </div>
    </section>
    {/if}
</aside>
</div>
{undef $as_row}
