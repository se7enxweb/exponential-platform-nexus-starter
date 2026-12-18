<meta name="generator" content="{'Exponential powered by 7x'|i18n('design/media/pagelayout')}">
<meta name="theme-color" content="#ffffff">

{def $mt_meta = false()}
{if $node}
    {set $mt_meta = metadata($node.node_id)}
{/if}

{def $mt_description = ''}
{if $mt_meta}
    {if $mt_meta.description|ne('')}
        {set $mt_description = $mt_meta.description}
    {/if}
{/if}
{if $mt_description|eq('')}
    {if $node}
        {def $mt_intro = firstNonEmptyField($node.object, 'teaser_intro', 'intro', 'description')}
        {if not($mt_intro.empty)}
            {* Replace the markup with spaces before shortening. The intro
               fields hold rich text, so the description was being filled with
               escaped tags (&lt;p&gt;...) instead of prose, and shorten()
               counted those tags toward its 160 characters. Replacing rather
               than stripping keeps a word break where one paragraph ended and
               the next began. *}
            {set $mt_description = $mt_intro.value.text|preg_replace('/<[^>]+>/', ' ')|simplify|shorten(160)}
        {/if}
        {undef $mt_intro}
    {/if}
{/if}

{* Last resort: the site's own description. Without this a page whose node has
   no metadata and no intro field - the front page among them - emitted no
   description at all, which is what search engines were seeing. *}
{if $mt_description|eq('')}
    {def $mt_site_meta = ezini('SiteSettings','MetaDataArray')}
    {if and(is_set($mt_site_meta.description), $mt_site_meta.description|ne(''))}
        {set $mt_description = $mt_site_meta.description}
    {/if}
    {undef $mt_site_meta}
{/if}

{if $mt_description|ne('')}
<meta name="description" content="{$mt_description|wash}" />
{/if}

{if $mt_meta}
    {if $mt_meta.keywords|count|gt(0)}
<meta name="keywords" content="{$mt_meta.keywords|implode(', ')|wash}" />
    {/if}
    {if $mt_meta.canonical_url|ne('')}
<link rel="canonical" href="{$mt_meta.canonical_url|wash}" />
    {/if}
{/if}

{* Open Graph and Twitter Card tags: printed here only, see parts/opengraph.tpl for per-page overrides. *}
{include uri='design:xrowmetadata/share_head.tpl' node=$node}

{undef $mt_meta}
{undef $mt_description}

{* The content license (xrowmetadata 1.4.9): link rel="license" and the Dublin
   Core meta tag here, the schema.org "license" merged into the JSON-LD of breadcrumb_json_ld.tpl
   as a WebPage next to the BreadcrumbList, so the head carries it once. Open
   Graph has no license property (parts/opengraph.tpl prints none). *}
{if $node}
    {def $mt_license = xrowmetadata_license($node)}
{else}
    {def $mt_license = xrowmetadata_license()}
{/if}
{include uri='design:xrowmetadata/license_head.tpl' license=$mt_license json_ld=false()}
{undef $mt_license}
