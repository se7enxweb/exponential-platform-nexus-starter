{* Develop: how an extension gets into the App Store. $data: vendors, types. *}
<header class="a4-pagehead a4-appstore-head">
    <div class="a4-pagehead-main">
        <h1 class="a4-pagehead-title">{'Develop'|i18n( 'extension/exp_app_store' )}</h1>
        <p class="a4-pagehead-sub">{'Publish an extension so every Exponential site finds it here.'|i18n( 'extension/exp_app_store' )}</p>
    </div>
</header>
<ol class="a4-steps a4-appstore-steps">
    <li><div class="a4-appstore-step-body"><strong>{'A Composer package'|i18n( 'extension/exp_app_store' )}</strong>
        <p>{'Give the extension a composer.json of the type exponential-extension, with its directory name in extra:'|i18n( 'extension/exp_app_store' )}</p>
        <pre class="a4-pre">{literal}{
    "name": "acme/acme_gallery",
    "type": "exponential-extension",
    "license": "GPL-2.0-or-later",
    "require": { "php": ">=7.4", "se7enxweb/exponential-legacy-installer": "^2.2.6" },
    "extra": { "exponential-extension-name": "acme_gallery" }
}{/literal}</pre>
        <p>{'The installer 2.2.6 and later places this type in extension/. Extensions of the original type ezpublish-legacy-extension keep working and are listed the same.'|i18n( 'extension/exp_app_store' )}</p></div></li>
    <li><div class="a4-appstore-step-body"><strong>{'Its version in the extension'|i18n( 'extension/exp_app_store' )}</strong>
        <p>{'ezinfo.php (Version) and extension.xml (metadata version) state the release, so the Library shows it for copies installed with git or by hand too.'|i18n( 'extension/exp_app_store' )}</p></div></li>
    <li><div class="a4-appstore-step-body"><strong>{'Releases as tags'|i18n( 'extension/exp_app_store' )}</strong>
        <p>{'Tag each release (v1.0.0) and publish a GitHub release with notes: the App Store shows them under "What is new". A tag is permanent; fix a mistake with the next release.'|i18n( 'extension/exp_app_store' )}</p></div></li>
    <li><div class="a4-appstore-step-body"><strong>{'Submit it to Packagist.org'|i18n( 'extension/exp_app_store' )}</strong>
        <p>{'With the GitHub hook, every tag appears in the App Store within the cache time of the sites. This site\'s catalogue lists the vendors:'|i18n( 'extension/exp_app_store' )} {$data.vendors|implode( ', ' )|wash}.</p></div></li>
    <li><div class="a4-appstore-step-body"><strong>{'Or a private repository'|i18n( 'extension/exp_app_store' )}</strong>
        <p>{'A Composer repository (Satis, Private Packagist) is a source of the type composer in appstore.ini; keys and tokens stay in the secret store (Setup > Secrets).'|i18n( 'extension/exp_app_store' )}</p></div></li>
</ol>

<section class="a4-appstore-section a4-appstore-community" aria-labelledby="develop-community">
    <h2 class="a4-h2" id="develop-community">{'Join the community — it\'s easy!'|i18n( 'extension/exp_app_store' )}</h2>
    <p>{'Exponential is made by its community. Four steps get you from your first question to your app in every App Store:'|i18n( 'extension/exp_app_store' )}</p>
    <ol class="a4-steps a4-appstore-steps">
        <li><div class="a4-appstore-step-body"><strong>{'Read the docs.'|i18n( 'extension/exp_app_store' )}</strong> <a href="https://exponential.earth/doc">exponential.earth/doc</a>, {'the'|i18n( 'extension/exp_app_store' )} <a href="https://exponential.earth/about/introduction">{'introduction'|i18n( 'extension/exp_app_store' )}</a> {'and the'|i18n( 'extension/exp_app_store' )} <a href="https://exponential.earth/faq">FAQ</a>.</div></li>
        <li><div class="a4-appstore-step-body"><strong>{'Ask and share.'|i18n( 'extension/exp_app_store' )}</strong> {'Show your work and talk in the forums on'|i18n( 'extension/exp_app_store' )} <a href="https://share.exponential.earth">share.exponential.earth</a>.</div></li>
        <li><div class="a4-appstore-step-body"><strong>{'Publish your extension.'|i18n( 'extension/exp_app_store' )}</strong> {'As an exponential-extension Composer package, hosted on'|i18n( 'extension/exp_app_store' )} <a href="https://projects.exponential.earth">projects.exponential.earth</a> {'and listed in the registry'|i18n( 'extension/exp_app_store' )} <a href="https://packages.exponential.earth">packages.exponential.earth</a> ({'sign in there to submit it'|i18n( 'extension/exp_app_store' )}).</div></li>
        <li><div class="a4-appstore-step-body"><strong>{'Ask for it to be listed.'|i18n( 'extension/exp_app_store' )}</strong> {'The App Store shows only packages the owner approved: send a listing request on'|i18n( 'extension/exp_app_store' )} <a href="https://appstore.exponential.earth/market/listing">appstore.exponential.earth</a> {'or'|i18n( 'extension/exp_app_store' )} <a href="https://appstore.se7enx.com/market/listing">appstore.se7enx.com</a>{'; it is reviewed (type, status, code, tests), then the owner decides.'|i18n( 'extension/exp_app_store' )}</div></li>
        <li><div class="a4-appstore-step-body"><strong>{'Sell it on the App Store.'|i18n( 'extension/exp_app_store' )}</strong> {'Become a seller on'|i18n( 'extension/exp_app_store' )} <a href="https://appstore.exponential.earth/market/seller">appstore.exponential.earth</a>.</div></li>
    </ol>
    <ul class="a4-chips a4-appstore-community-links" aria-label="{'The community'|i18n( 'extension/exp_app_store' )}">
        <li><a class="a4-btn a4-btn-small" href="https://exponential.earth/about/community">{'Community'|i18n( 'extension/exp_app_store' )}</a></li>
        <li><a class="a4-btn a4-btn-small" href="https://exponential.earth/about/project">{'The project'|i18n( 'extension/exp_app_store' )}</a></li>
        <li><a class="a4-btn a4-btn-small" href="https://exponential.earth/give">{'Give'|i18n( 'extension/exp_app_store' )}</a></li>
        <li><a class="a4-btn a4-btn-small" href="https://exponential.earth/doc">{'Documentation'|i18n( 'extension/exp_app_store' )}</a></li>
        <li><a class="a4-btn a4-btn-small" href="https://exponential.earth/faq">FAQ</a></li>
        <li><a class="a4-btn a4-btn-small" href="https://share.exponential.earth">{'Share and forums'|i18n( 'extension/exp_app_store' )}</a></li>
        <li><a class="a4-btn a4-btn-small" href="https://projects.exponential.earth">{'Projects'|i18n( 'extension/exp_app_store' )}</a></li>
        <li><a class="a4-btn a4-btn-small" href="https://packages.exponential.earth">{'Package registry'|i18n( 'extension/exp_app_store' )}</a></li>
        <li><a class="a4-btn a4-btn-small" href="https://appstore.exponential.earth/market/seller">{'Sell your apps'|i18n( 'extension/exp_app_store' )}</a></li>
    </ul>
</section>
