{* The JSON-LD of the page head: the BreadcrumbList of $path_array and, with
   the content license (xrowmetadata 1.4.9), the WebPage that carries its
   schema.org "license". Written after link.tpl, so the head's meta and link
   elements come first and the data blocks and scripts after them, the order
   the React siteaccess writes the same head in. The page itself (the last
   entry of $path_array, url false) has no "item": it is the page the data
   describes. *}
{if $node}
    {def $mt_license = xrowmetadata_license($node)}
{else}
    {def $mt_license = xrowmetadata_license()}
{/if}
{def $mt_license_ld = and($mt_license, $mt_license.show.json_ld)}
{def $mt_last = $path_array|count|sub(1)}
<script type="application/ld+json">
{literal}{{/literal}
    "@context": "https://schema.org",
{if $mt_license_ld}
    "@graph": [
    {literal}{{/literal}
{/if}
    "@type": "BreadcrumbList",
    "itemListElement": [
    {foreach $path_array as $mt_index => $mt_item}
        {ldelim}
            "@type": "ListItem",
            "name": {$mt_item.text|json_ld},
            {if is_string($mt_item.url)}"item": {concat('https://', ezini('SiteSettings','SiteURL'), '/', $mt_item.url)|json_ld},{/if}
            "position": {$mt_index|sum(1)}
        {rdelim}{if $mt_index|lt($mt_last)},{/if}
    {/foreach}
    ]
{if $mt_license_ld}
    {literal}}{/literal},
    {$mt_license.json_ld_node}
    ]
{/if}
{literal}}{/literal}
</script>
{undef $mt_last}
{undef $mt_license}
{undef $mt_license_ld}
