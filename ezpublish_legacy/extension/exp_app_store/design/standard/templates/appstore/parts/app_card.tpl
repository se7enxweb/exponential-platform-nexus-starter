{* One app as a card (Discover's shelves, a category, the search results): icon, title, vendor, the description,
   downloads, what this site has of it, the official status and the compatibility (Exponential 6); the card is the link to the app's page. With actions (a category, the
   search results) the card also has the list's buttons below it: Open, Install, Update, Remove and its source
   (parts/app_actions.tpl), outside the link. Parameters: app, actions (optional), back (with actions). *}
{def $as_parts = $app.name|explode( '/' )
     $as_actions = and( is_set( $actions ), $actions )}
<li class="a4-appstore-card{if $as_actions} has-actions{/if}">
    {if $as_actions}<div class="a4-card a4-appstore-card-box">{/if}
    <a class="{if $as_actions|not}a4-card {/if}a4-appstore-card-link" href={concat( 'appstore/view/app-detail/(vendor)/', $as_parts[0], '/(package)/', $as_parts[1] )|ezurl}>
        {include uri='design:appstore/parts/tile.tpl' package=$app.name title=$app.title tint=$app.tint}
        <span class="a4-appstore-card-title">{$app.title|wash}</span>
        <span class="a4-appstore-card-vendor a4-muted">{$as_parts[0]|wash}</span>
        <span class="a4-appstore-card-desc">{$app.description|shorten( 110 )|wash}</span>
        <span class="a4-appstore-card-foot">
            <span class="a4-muted" title="{'Downloads'|i18n( 'extension/exp_app_store' )}"><span class="a4-icon a4-bi-download" aria-hidden="true"></span> <span>{$app.downloads_text|wash}</span></span>
            {include uri='design:appstore/parts/state.tpl' app=$app}
        </span>
        <span class="a4-appstore-card-foot">{include uri='design:appstore/parts/status.tpl' app=$app} <span class="a4-tag">{'Exponential 6'|i18n( 'extension/exp_app_store' )}</span></span>
    </a>
    {if $as_actions}{include uri='design:appstore/parts/app_actions.tpl' app=$app back=$back}</div>{/if}
</li>
{undef $as_parts $as_actions}
