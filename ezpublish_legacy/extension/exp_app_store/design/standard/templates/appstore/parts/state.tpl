{* What this site has of an app, as a badge: installed (with its version), an update, or nothing.
   Parameters: app (marked by expAppStoreCatalog::mark). *}
{if $app.has_update}<span class="a4-badge is-warn">{'Update'|i18n( 'extension/exp_app_store' )} {$app.latest|wash}</span>
{elseif $app.installed}<span class="a4-badge is-ok">{'Installed'|i18n( 'extension/exp_app_store' )} {$app.installed|wash}</span>
{elseif $app.abandoned}<span class="a4-badge is-bad">{'Abandoned'|i18n( 'extension/exp_app_store' )}</span>
{else}<span class="a4-badge">{'Get'|i18n( 'extension/exp_app_store' )}</span>{/if}
