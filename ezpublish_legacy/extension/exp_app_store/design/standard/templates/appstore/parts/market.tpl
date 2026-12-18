{* The stores that sell an app (appstore.ini [Market] Stores, exp_app_market) and the license this site holds for it:
   price, warranty, support and guarantees as the store states them, and Buy (policy appstore/buy: the store's checkout,
   back to appstore/bought, which keeps the key in the secret store and installs the app) or, without that policy,
   a request to the site's administrators.
   Parameters: offers (expAppStoreMarket::offers), license (expAppStoreMarket::license or null), package, can_buy. *}
{if or( $offers|count, $license )}
<section class="a4-card a4-appstore-market" aria-labelledby="app-market">
    <div class="a4-card-head"><h2 class="a4-card-title" id="app-market">{'Buy'|i18n( 'extension/exp_app_store' )}</h2>
        {if $license}<span class="a4-badge is-ok">{'Licensed'|i18n( 'extension/exp_app_store' )}</span>{/if}</div>
    <div class="a4-card-body">
        {if $license}
        <p class="a4-muted">{'This site holds a license key for it (Setup > Secrets: %secret, registry %registry). Installs and updates with Composer use it.'|i18n( 'extension/exp_app_store',, hash( '%secret', $license.secret, '%registry', $license.registry ) )|wash}</p>
        {/if}
        {def $am_parts = $package|explode( '/' )}
        {foreach $offers as $am_offer}
        <div class="a4-appstore-offer">
            <dl class="a4-facts is-rows">
                <div><dt>{'Store'|i18n( 'extension/exp_app_store' )}</dt><dd><a href="{$am_offer.page_url|wash}" rel="noopener" target="_blank">{$am_offer.store_url|wash}</a></dd></div>
                <div><dt>{'Price'|i18n( 'extension/exp_app_store' )}</dt><dd><strong>{$am_offer.app.price_text|wash}</strong>{if $am_offer.app.recurring} <span class="a4-badge">{'subscription'|i18n( 'extension/exp_app_store' )}</span>{/if}</dd></div>
                {if $am_offer.app.warranty_days}<div><dt>{'Warranty'|i18n( 'extension/exp_app_store' )}</dt><dd>{'%days days'|i18n( 'extension/exp_app_store',, hash( '%days', $am_offer.app.warranty_days ) )}</dd></div>{/if}
                {if or( $am_offer.app.support_channel, $am_offer.app.support_hours )}<div><dt>{'Support'|i18n( 'extension/exp_app_store' )}</dt><dd>{$am_offer.app.support_channel|wash}{if $am_offer.app.support_hours} ({'first answer within %hours hours'|i18n( 'extension/exp_app_store',, hash( '%hours', $am_offer.app.support_hours ) )}){/if}</dd></div>{/if}
                <div><dt>{'Licensed downloads from'|i18n( 'extension/exp_app_store' )}</dt><dd><code class="a4-appstore-mono">{$am_offer.registry|wash}</code></dd></div>
            </dl>
            {if $am_offer.app.guarantees|count}
            <ul class="a4-appstore-guarantees">{foreach $am_offer.app.guarantees as $am_guarantee}<li>{$am_guarantee|wash}</li>{/foreach}</ul>
            {/if}
            {if $am_offer.app.on_sale|not}
            <p class="a4-muted">{'Not for sale on this store right now.'|i18n( 'extension/exp_app_store' )}</p>
            {elseif $can_buy}
            <form class="a4-form a4-appstore-buyform" method="post" action={concat( 'appstore/buy/', $am_offer.store, '/(vendor)/', $am_parts[0], '/(package)/', $am_parts[1] )|ezurl} data-appstore-confirm="{'The store\'s checkout opens. After payment you come back here and the app installs itself on every node. Go on?'|i18n( 'extension/exp_app_store' )}">
                <button class="a4-btn a4-btn-primary a4-btn-large" type="submit" name="AppStoreBuyButton">{if $license}{'Buy again'|i18n( 'extension/exp_app_store' )}{else}{'Buy'|i18n( 'extension/exp_app_store' )}{/if} · {$am_offer.app.price_text|wash}</button>
            </form>
            {else}
            <form class="a4-form a4-appstore-requestform" method="post" action={'appstore/request'|ezurl}>
                <input type="hidden" name="Package" value="{$package|wash}" />
                <input type="hidden" name="Store" value="{$am_offer.store|wash}" />
                <label for="appstore-request-note-{$am_offer.store|wash}">{'Why this app (optional)'|i18n( 'extension/exp_app_store' )}</label>
                <textarea class="a4-input" id="appstore-request-note-{$am_offer.store|wash}" name="Note" rows="2" maxlength="2000"></textarea>
                <button class="a4-btn a4-btn-ghost" type="submit" name="AppStoreRequestButton">{'Ask an administrator to buy it'|i18n( 'extension/exp_app_store' )}</button>
                <p class="a4-muted">{'Buying needs the policy appstore/buy.'|i18n( 'extension/exp_app_store' )}</p>
            </form>
            {/if}
        </div>
        {/foreach}
        {undef $am_parts}
    </div>
</section>
{/if}
