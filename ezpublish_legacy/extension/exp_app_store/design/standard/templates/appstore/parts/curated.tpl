{* The site's hand-written entry of an app (expAppStoreCurated, appstore.ini [Curated]): the curated description, its
   facts, screenshots and links, shown on the app's page above the sources' data. Built from the administration's
   shared components (.a4-card, .a4-tag, .a4-facts) and .a4-appstore-curated-* in stylesheets/modules/appstore.css.
   Parameters: entry. *}
<section class="a4-card a4-appstore-curated" aria-labelledby="appstore-curated-{$entry.node_id}">
    <div class="a4-card-head">
        <h2 class="a4-card-title" id="appstore-curated-{$entry.node_id}">{'From the site’s extension directory'|i18n( 'extension/exp_app_store' )}</h2>
        <p class="a4-badges">
            {if $entry.category}<span class="a4-tag">{$entry.category|wash}</span>{/if}
            {if $entry.status}<span class="a4-tag">{$entry.status|wash}</span>{/if}
            {if $entry.packaged|not}<span class="a4-badge is-warn">{'not yet packaged'|i18n( 'extension/exp_app_store' )}</span>{/if}
        </p>
    </div>
    <div class="a4-card-body">
        {if $entry.intro}<div class="a4-appstore-curated-text">{attribute_view_gui attribute=$entry.intro}</div>
        {elseif $entry.brief}<p class="a4-appstore-curated-text">{$entry.brief|wash|nl2br}</p>{/if}
        {if $entry.screenshots|count}
        <ul class="a4-appstore-curated-shots">{foreach $entry.screenshots as $as_shot}<li><img src="{$as_shot|wash}" alt="{$entry.name|wash}" loading="lazy" /></li>{/foreach}</ul>
        {/if}
        <dl class="a4-facts is-rows">
            {if $entry.version}<div><dt>{'Version'|i18n( 'extension/exp_app_store' )}</dt><dd>{$entry.version|wash}</dd></div>{/if}
            {if $entry.compatible}<div><dt>{'Works with Exponential'|i18n( 'extension/exp_app_store' )}</dt><dd>{$entry.compatible|wash}</dd></div>{/if}
            {if $entry.url}<div><dt>{'Link'|i18n( 'extension/exp_app_store' )}</dt><dd><a href="{$entry.url|wash}" rel="noopener noreferrer">{$entry.url|wash}</a></dd></div>{/if}
        </dl>
    </div>
</section>
