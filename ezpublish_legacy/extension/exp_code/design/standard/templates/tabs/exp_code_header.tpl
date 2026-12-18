{* The "Templates" tab of the content full view (admininterface.ini [AdditionalTab_code]): drawn only for users with
   the policy visual/read, like the tab itself (tabs/exp_code.tpl). *}
{if fetch( 'user', 'has_access_to', hash( 'module', 'visual', 'function', 'read' ) )}
<li id="node-tab-{$tab}" class="{if $last}last{else}middle{/if}{if $node_tab_index|eq( $tab )} selected{/if}">
    {if $tabs_disabled}
        <span class="disabled" title="{'Tab is disabled, enable with toggler to the left of these tabs.'|i18n( 'design/admin/node/view/full' )}">{'Templates'|i18n( 'extension/exp_code' )}</span>
    {else}
        <a href={concat( $node_url_alias, '/(tab)/', $tab )|ezurl} title="{'Open the templates that render this node in Exponential Code'|i18n( 'extension/exp_code' )}">{'Templates'|i18n( 'extension/exp_code' )}</a>
    {/if}
</li>
{/if}
