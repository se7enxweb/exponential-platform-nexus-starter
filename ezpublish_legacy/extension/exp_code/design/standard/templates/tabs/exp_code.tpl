{* The "Templates" tab of a node: the workbench opens the template that renders the node on the chosen siteaccess
   (visual/code/(node)/<id>/(siteaccess)/<name>); the status bar of the workbench switches the siteaccess later. *}
{if fetch( 'user', 'has_access_to', hash( 'module', 'visual', 'function', 'read' ) )}
<div class="a4-card">
    <p>{'The full view of "%name" (%class) is rendered by the template that wins in the design chain of a siteaccess.'|i18n( 'extension/exp_code',, hash( '%name', $node.name, '%class', $node.class_identifier ) )|wash}</p>
    <ul class="a4-code-node-links">
    {foreach ezini( 'SiteAccessSettings', 'RelatedSiteAccessList', 'site.ini' )|unique as $code_sa}
        {if ezini( 'SiteAccessSettings', 'AvailableSiteAccessList', 'site.ini' )|contains( $code_sa )}
        <li><a class="a4-btn" href={concat( 'visual/code/(node)/', $node.node_id, '/(siteaccess)/', $code_sa )|ezurl}>{'Open the template on %siteaccess'|i18n( 'extension/exp_code',, hash( '%siteaccess', $code_sa ) )|wash}</a></li>
        {/if}
    {/foreach}
    </ul>
</div>
{/if}
