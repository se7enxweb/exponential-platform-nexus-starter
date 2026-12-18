{* One run: what it did on each node, its log (followed while it runs, javascript/appstore.js), and the rollback.
   $data: run, log, can_roll_back, running. *}
{def $as_run = $data.run}
<nav class="a4-crumbs" aria-label="{'Where you are'|i18n( 'extension/exp_app_store' )}"><a href={'appstore/view/history'|ezurl}>{'History'|i18n( 'extension/exp_app_store' )}</a> <span class="a4-icon a4-bi-chevron-right is-small" aria-hidden="true"></span> <span aria-current="page">{$as_run.id|wash}</span></nav>
<header class="a4-pagehead a4-appstore-head">
    <div class="a4-pagehead-main">
        <h1 class="a4-pagehead-title">{$as_run.label|wash}</h1>
        <p class="a4-pagehead-sub">{include uri='design:appstore/parts/app_link.tpl' package=$as_run.package title=$as_run.package} · {$as_run.created|l10n( 'shortdatetime' )} · {$as_run.user|wash} · {'runner'|i18n( 'extension/exp_app_store' )}: {$as_run.runner|wash} {include uri='design:appstore/parts/run_status.tpl' run=$as_run}</p>
    </div>
    {if and( $data.can_roll_back, $can_install, $data.blocked|not )}
    <div class="a4-pagehead-actions">
        <form method="post" action={'appstore/action'|ezurl} data-appstore-confirm="{'Roll this run back on every node?'|i18n( 'extension/exp_app_store' )}">
            <input type="hidden" name="AppStoreAction" value="rollback" /><input type="hidden" name="Run" value="{$as_run.id|wash}" />
            <input type="hidden" name="RedirectURI" value="/appstore/view/history-detail/(run)/{$as_run.id|wash}" />
            <button class="a4-btn a4-btn-outline-danger" type="submit" name="AppStoreRunButton"><span class="a4-icon a4-bi-arrow-counterclockwise" aria-hidden="true"></span> {'Roll back'|i18n( 'extension/exp_app_store' )}</button>
        </form>
    </div>
    {/if}
</header>
{if $as_run.rolled_back_by}<div class="a4-notice is-warn">{'Rolled back by run'|i18n( 'extension/exp_app_store' )} <a href={concat( 'appstore/view/history-detail/(run)/', $as_run.rolled_back_by )|ezurl}>{$as_run.rolled_back_by|wash}</a>.</div>{/if}
<div class="a4-appstore-progress{if $data.running} is-running{/if}" data-appstore-progress={concat( 'appstore/progress/', $as_run.id )|ezurl} data-appstore-next="{$data.log_length}">
    <p class="a4-appstore-progress-text" role="status" aria-live="polite">{$as_run.progress.message|wash} ({$as_run.progress.done}/{$as_run.progress.total})</p>
    <progress class="a4-appstore-meter" max="{max( 1, $as_run.progress.total )}" value="{$as_run.progress.done}">{$as_run.progress.done}/{$as_run.progress.total}</progress>
</div>
<ul class="a4-cards a4-appstore-cards">
    {foreach $as_run.nodes as $as_node}
    {def $as_result = first_set( $as_run.results[$as_node], false() )}
    <li class="a4-card">
        <div class="a4-card-head"><h2 class="a4-card-title"><span class="a4-icon a4-bi-display" aria-hidden="true"></span> {$as_node|wash}</h2>
            {if $as_result}{if $as_result.ok}<span class="a4-badge is-ok">{'done'|i18n( 'extension/exp_app_store' )}</span>{else}<span class="a4-badge is-bad">{'failed'|i18n( 'extension/exp_app_store' )}</span>{/if}{if is_set( $as_result.rolled_back )} <span class="a4-badge is-warn">{'rolled back'|i18n( 'extension/exp_app_store' )}</span>{/if}{else}<span class="a4-badge">{'waiting'|i18n( 'extension/exp_app_store' )}</span>{/if}</div>
        {if $as_result}
        <div class="a4-card-body"><ul class="a4-plain">
            {foreach $as_result.steps as $as_step}<li>{if $as_step.exit|eq( 0 )}<span class="a4-ok-text">PASS</span>{else}<span class="a4-bad-text">FAIL</span>{/if} {$as_step.label|wash} <span class="a4-muted">{$as_step.ms|div( 1000 )|round} s</span></li>{/foreach}
        </ul></div>
        {/if}
    </li>
    {undef $as_result}
    {/foreach}
</ul>
<section class="a4-appstore-section" aria-labelledby="run-log">
    <h2 class="a4-h2" id="run-log">{'Log'|i18n( 'extension/exp_app_store' )}</h2>
    <pre class="a4-pre a4-appstore-log" id="appstore-log" tabindex="0">{$data.log|wash}</pre>
</section>
{undef $as_run}
