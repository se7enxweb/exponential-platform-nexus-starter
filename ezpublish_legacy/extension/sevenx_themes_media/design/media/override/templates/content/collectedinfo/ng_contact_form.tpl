{* The result page of the contact form (ng_contact_form) after it was sent: content/collectedinfo/<node id>, where the
   kernel redirects to (collect.ini DisplayList[form]=result). The page header of the full view and the success message
   of the payload view (node/view/payload/payload.tpl). Nothing that was sent is shown again. *}
{set-block scope=global variable=title}{if and( is_set( $node.data_map.title ), $node.data_map.title.has_content )}{$node.data_map.title.content|wash}{else}{$node.name|wash}{/if}{/set-block}
<div class="view-type view-type-full ng-contact-form">
    <header class="full-page-header text-center no-breadcrumbs">
        <div class="container">
            <h1 class="full-page-title">{if and( is_set( $node.data_map.title ), $node.data_map.title.has_content )}{$node.data_map.title.content|wash}{else}{$node.name|wash}{/if}</h1>
        </div>
    </header>

    <div class="full-form-content">
        <div class="container">
            <div class="form-wrapper">
                <div class="success-message">
                    {$node.data_map.success_text.data_text|strip_tags}
                </div>
            </div>
        </div>
    </div>
</div>
