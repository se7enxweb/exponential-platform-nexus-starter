{* Search: Exponential extensions (the default) or all of Packagist; with the display rules on, the store's catalogue after
   the rules only. $data: query, scope, result, rules_on. *}
{def $as_base = concat( 'appstore/view/search/(q)/', $data.query_url, cond( $data.scope|eq( 'all' ), '/(scope)/all', '' ) )}
<header class="a4-pagehead a4-appstore-head">
    <div class="a4-pagehead-main">
        <h1 class="a4-pagehead-title">{'Search'|i18n( 'extension/exp_app_store' )}{if $data.query} “{$data.query|wash}”{/if}</h1>
        <p class="a4-pagehead-sub">{'%total found in %source'|i18n( 'extension/exp_app_store', '', hash( '%total', $data.result.total, '%source', first_set( $data.result.source_name, '' ) ) )|wash}</p>
    </div>
</header>
<form class="a4-filterbar a4-appstore-searchbar" method="post" action={'appstore/search'|ezurl}>
    <label class="a4-sr-only" for="appstore-search-main">{'Search apps'|i18n( 'extension/exp_app_store' )}</label>
    <input class="a4-input" id="appstore-search-main" type="search" name="SearchText" value="{$data.query|wash}" maxlength="100" />
    {if $data.rules_on|not}
    <label class="a4-check"><input type="radio" name="SearchScope" value="exponential"{if $data.scope|ne( 'all' )} checked="checked"{/if} /> {'Exponential extensions'|i18n( 'extension/exp_app_store' )}</label>
    <label class="a4-check"><input type="radio" name="SearchScope" value="all"{if $data.scope|eq( 'all' )} checked="checked"{/if} /> {'All of Packagist'|i18n( 'extension/exp_app_store' )}</label>
    {/if}
    <button class="a4-btn a4-btn-primary" type="submit" name="SearchButton">{'Search'|i18n( 'extension/exp_app_store' )}</button>
</form>
{if $data.result.results|count}
{include uri='design:appstore/parts/grid.tpl' apps=$data.result.results back=concat( '/', $as_base, cond( $offset|gt( 0 ), concat( '/(offset)/', $offset ), '' ) )}
{include uri='design:appstore/parts/pager.tpl' base=$as_base offset=$offset per_page=$per_page total=$data.result.total}
{elseif $data.query}
<div class="a4-empty">{if $data.rules_on}{'Nothing found. Try other words.'|i18n( 'extension/exp_app_store' )}{else}{'Nothing found. Try other words, or search all of Packagist.'|i18n( 'extension/exp_app_store' )}{/if}</div>
{/if}
{undef $as_base}
