{* A run's state as a badge. Parameters: run (its data). *}
{switch match=$run.status}
{case match='finished'}<span class="a4-badge is-ok">{'done'|i18n( 'extension/exp_app_store' )}</span>{/case}
{case match='failed'}<span class="a4-badge is-bad">{'failed'|i18n( 'extension/exp_app_store' )}</span>{/case}
{case match='running'}<span class="a4-badge is-info">{'running'|i18n( 'extension/exp_app_store' )}</span>{/case}
{case}<span class="a4-badge">{'queued'|i18n( 'extension/exp_app_store' )}</span>{/case}
{/switch}
{if $run.rolled_back_by}<span class="a4-badge is-warn">{'rolled back'|i18n( 'extension/exp_app_store' )}</span>{/if}
