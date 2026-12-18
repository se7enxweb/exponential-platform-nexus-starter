{* A row of app cards that scrolls sideways, with previous and next buttons (javascript/appstore.js), as the
   mockup's sliders. Parameters: title, apps, id, more_url (optional), more_text (optional). *}
<section class="a4-appstore-shelf" aria-labelledby="shelf-{$id|wash}">
    <div class="a4-appstore-shelf-head">
        <h2 class="a4-h2" id="shelf-{$id|wash}">{$title|wash}</h2>
        <div class="a4-appstore-shelf-actions">
            {if and( is_set( $more_url ), $more_url )}<a class="a4-btn a4-btn-small a4-btn-ghost" href={$more_url|ezurl}>{first_set( $more_text, 'See all'|i18n( 'extension/exp_app_store' ) )|wash}</a>{/if}
            <button type="button" class="a4-icon-btn" data-appstore-scroll="-1" aria-controls="shelf-list-{$id|wash}" title="{'Previous'|i18n( 'extension/exp_app_store' )}"><span class="a4-icon a4-bi-chevron-right a4-appstore-flip" aria-hidden="true"></span><span class="a4-sr-only">{'Previous'|i18n( 'extension/exp_app_store' )}</span></button>
            <button type="button" class="a4-icon-btn" data-appstore-scroll="1" aria-controls="shelf-list-{$id|wash}" title="{'Next'|i18n( 'extension/exp_app_store' )}"><span class="a4-icon a4-bi-chevron-right" aria-hidden="true"></span><span class="a4-sr-only">{'Next'|i18n( 'extension/exp_app_store' )}</span></button>
        </div>
    </div>
    <ul class="a4-appstore-row" id="shelf-list-{$id|wash}" tabindex="0">
        {foreach $apps as $app}{include uri='design:appstore/parts/app_card.tpl' app=$app}{/foreach}
    </ul>
</section>
