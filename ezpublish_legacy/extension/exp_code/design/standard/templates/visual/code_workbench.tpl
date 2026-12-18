{* Exponential Code: the workbench of visual/code, visual/templatelist and visual/templateedit (code.php).
   One element; workbench.js builds the activity bar, side bar, tabs, editor, panel and status bar inside it from
   data-config. The look is stylesheets/modules/code.css (design.ini AdminComponentCSSFileList), tokens only. *}
<div class="a4-code-workbench" id="a4-code" aria-busy="true" data-config="{$code_config|wash}">
    <p class="a4-code-note">{'Loading...'|i18n( 'extension/exp_code' )}</p>
    {if $table_missing}
    <p class="a4-code-note">{'The drafts table is missing: run ./console exp:upgrade --apply.'|i18n( 'extension/exp_code' )}</p>
    {/if}
    <noscript><p class="a4-code-note">{'Exponential Code needs JavaScript.'|i18n( 'extension/exp_code' )}</p></noscript>
</div>
{ezscript_require( array( 'exp_code/language.js', 'exp_code/workbench.js' ) )}
