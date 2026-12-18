{* The App Store's frame: its own navigation (the mockup's left column) and the page.

   Built from the administration's shared components (design:stylesheets/components.css: .a4-page, .a4-card,
   .a4-btn, .a4-badge, .a4-tag, .a4-notice, .a4-table, .a4-figures, .a4-icon) with the --a4-* tokens, so it follows
   admin4's light and dark look and reads in admin, admin3 and admin4l too. What the components cannot do is
   .a4-appstore-* in stylesheets/modules/appstore.css (design.ini BackendCSSFileList, bundled by the packer). No
   <style>, no style="", no inline script: the behaviour is javascript/appstore.js.

   Variables: $page, $data, $error, $mode, $mode_param, $other_mode, $can_install, $can_buy, $stale, $categories, $flash_error, $flash_notice. *}
{ezscript_require( 'appstore.js' )}
{def $as_nav = array(
        hash( 'id', 'discover', 'icon', 'stars', 'text', 'Discover'|i18n( 'extension/exp_app_store' ) ),
        hash( 'id', 'library', 'icon', 'book', 'text', 'Library'|i18n( 'extension/exp_app_store' ) ),
        hash( 'id', 'updates', 'icon', 'arrow-up-circle', 'text', 'Updates'|i18n( 'extension/exp_app_store' ) ),
        hash( 'id', 'downloads', 'icon', 'cloud-arrow-down', 'text', 'Downloads'|i18n( 'extension/exp_app_store' ) ),
        hash( 'id', 'categories', 'icon', 'tags', 'text', 'Categories'|i18n( 'extension/exp_app_store' ) ),
        hash( 'id', 'sources', 'icon', 'plug', 'text', 'Sources'|i18n( 'extension/exp_app_store' ) ),
        hash( 'id', 'history', 'icon', 'clock-history', 'text', 'History'|i18n( 'extension/exp_app_store' ) ),
        hash( 'id', 'develop', 'icon', 'code-square', 'text', 'Develop'|i18n( 'extension/exp_app_store' ) ),
        hash( 'id', 'information', 'icon', 'info-circle', 'text', 'Information'|i18n( 'extension/exp_app_store' ) ) )
     $as_current = cond( $page|eq( 'history-detail' ), 'history', $page|eq( 'app-detail' ), 'discover', $page|eq( 'search' ), 'discover', $page )}
<div class="a4-page a4-appstore" data-appstore-page="{$page|wash}">
    <nav class="a4-appstore-nav" id="appstore-nav" aria-label="{'App Store'|i18n( 'extension/exp_app_store' )}">
        <a class="a4-appstore-brand" href={'appstore/view/discover'|ezurl}>
            <span class="a4-icon a4-bi-box-seam is-large" aria-hidden="true"></span>
            <span>{'App Store'|i18n( 'extension/exp_app_store' )}</span>
        </a>
        <form class="a4-appstore-search" method="post" action={'appstore/search'|ezurl} role="search">
            <label class="a4-sr-only" for="appstore-search">{'Search apps'|i18n( 'extension/exp_app_store' )}</label>
            <span class="a4-icon a4-bi-search" aria-hidden="true"></span>
            <input class="a4-input" id="appstore-search" type="search" name="SearchText" maxlength="100"
                   value="{if $page|eq( 'search' )}{$data.query|wash}{/if}" placeholder="{'Search apps'|i18n( 'extension/exp_app_store' )}" data-ezx-search="1" />
            <button class="a4-sr-only" type="submit" name="SearchButton">{'Search'|i18n( 'extension/exp_app_store' )}</button>
        </form>
        <ul class="a4-appstore-links">
            {foreach $as_nav as $as_item}
            <li><a href={concat( 'appstore/view/', $as_item.id )|ezurl}{if $as_current|eq( $as_item.id )} class="is-current" aria-current="page"{/if}>
                <span class="a4-icon a4-bi-{$as_item.icon}" aria-hidden="true"></span><span>{$as_item.text|wash}</span></a></li>
            {/foreach}
        </ul>
        <p class="a4-appstore-mode a4-muted">
            {if $mode|eq( 'static' )}{'Offline snapshot'|i18n( 'extension/exp_app_store' )}{else}{'Live from the sources'|i18n( 'extension/exp_app_store' )}{/if}
            · <a href={concat( 'appstore/view/', $page, '/(mode)/', $other_mode )|ezurl}>{cond( $other_mode|eq( 'static' ), 'Use the snapshot'|i18n( 'extension/exp_app_store' ), 'Go live'|i18n( 'extension/exp_app_store' ) )}</a>
        </p>
    </nav>

    <main class="a4-appstore-main" id="app-store">
        {if $flash_error}
        <div class="a4-notice is-bad" role="alert"><strong class="a4-notice-title">{'The App Store could not start that'|i18n( 'extension/exp_app_store' )}</strong><pre class="a4-pre a4-appstore-message">{$flash_error|wash}</pre></div>
        {/if}
        {if and( is_set( $flash_notice ), $flash_notice )}
        <div class="a4-notice is-ok" role="status"><span>{$flash_notice|wash}</span></div>
        {/if}
        {if $error}
        <div class="a4-notice is-warn" role="status"><strong class="a4-notice-title">{'A source did not answer'|i18n( 'extension/exp_app_store' )}</strong> <span>{$error|wash}</span></div>
        {/if}
        {if $stale}
        <div class="a4-notice is-info" role="status">{'A source did not answer just now; this page shows its last answer.'|i18n( 'extension/exp_app_store' )}</div>
        {/if}
        {include uri=concat( 'design:appstore/pages/', $page, '.tpl' )}
    </main>
</div>
{undef $as_nav $as_current}
