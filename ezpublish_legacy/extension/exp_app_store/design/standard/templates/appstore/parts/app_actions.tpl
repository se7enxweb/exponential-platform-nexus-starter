{* What can be done with an app from a list (a row of a table, a card of a grid), with the run flow of its page: Open
   (the app's page), Install (the newest stable release on every node) when this site does not have it, Update when
   a newer release exists, Remove (its confirmation page) when it is installed, and its source. Install, Update and
   Remove need the policy appstore/install and no blocked runner; each run asks before it starts.
   Parameters: app (marked by expAppStoreCatalog::mark: name, installed, installed_method, has_update, latest,
   repository, url), back (the address to come back to after starting a run). *}
{def $as_split = $app.name|explode( '/' )
     $as_page = concat( 'appstore/view/app-detail/(vendor)/', $as_split[0], '/(package)/', $as_split[1] )
     $as_source = first_set( $app.repository, '' )}
{if $as_source|not}{set $as_source = first_set( $app.url, '' )}{/if}
<div class="a4-appstore-actions">
    <a class="a4-btn a4-btn-small" href={$as_page|ezurl}>{'Open'|i18n( 'extension/exp_app_store' )}<span class="a4-sr-only"> {$app.title|wash}</span></a>
    {if and( $can_install, $blocked|not )}
    {if $app.installed|not}
    <form method="post" action={'appstore/action'|ezurl} data-appstore-confirm="{'Install %name (its newest release) on every node?'|i18n( 'extension/exp_app_store', '', hash( '%name', $app.name ) )|wash}">
        <input type="hidden" name="AppStoreAction" value="install" /><input type="hidden" name="Package" value="{$app.name|wash}" />
        <input type="hidden" name="Version" value="{$app.latest|wash}" /><input type="hidden" name="RedirectURI" value="{$back|wash}" />
        <button class="a4-btn a4-btn-small a4-btn-primary" type="submit" name="AppStoreRunButton" data-ezx-busy="{'Working…'|i18n( 'extension/exp_app_store' )}">{'Install'|i18n( 'extension/exp_app_store' )}<span class="a4-sr-only"> {$app.title|wash}</span></button>
    </form>
    {elseif $app.has_update}
    <form method="post" action={'appstore/action'|ezurl} data-appstore-confirm="{'Update %name to %version on every node?'|i18n( 'extension/exp_app_store', '', hash( '%name', $app.name, '%version', $app.latest ) )|wash}">
        <input type="hidden" name="AppStoreAction" value="update" /><input type="hidden" name="Package" value="{$app.name|wash}" />
        <input type="hidden" name="Version" value="{$app.latest|wash}" /><input type="hidden" name="RedirectURI" value="{$back|wash}" />
        <button class="a4-btn a4-btn-small a4-btn-primary" type="submit" name="AppStoreRunButton" data-ezx-busy="{'Working…'|i18n( 'extension/exp_app_store' )}">{if $app.installed_method|eq( 'files' )}{'Update (adopt)'|i18n( 'extension/exp_app_store' )}{else}{'Update'|i18n( 'extension/exp_app_store' )}{/if}<span class="a4-sr-only"> {$app.title|wash}</span></button>
    </form>
    {/if}
    {if $app.installed}<a class="a4-btn a4-btn-small a4-btn-outline-danger" href={concat( 'appstore/view/remove/(vendor)/', $as_split[0], '/(package)/', $as_split[1] )|ezurl}>{'Remove'|i18n( 'extension/exp_app_store' )}<span class="a4-sr-only"> {$app.title|wash}</span></a>{/if}
    {/if}
    {if $as_source}<a class="a4-btn a4-btn-small a4-btn-ghost" href="{$as_source|wash}" target="_blank" rel="noopener noreferrer" title="{'Source'|i18n( 'extension/exp_app_store' )}"><span class="a4-icon a4-bi-box-arrow-up-right" aria-hidden="true"></span><span class="a4-sr-only">{'Source of %name'|i18n( 'extension/exp_app_store', '', hash( '%name', $app.title ) )|wash}</span></a>{/if}
</div>
{undef $as_split $as_page $as_source}
