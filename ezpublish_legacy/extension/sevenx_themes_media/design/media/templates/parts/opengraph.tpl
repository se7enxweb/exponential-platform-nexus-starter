{if is_set($open_graph)}
    {foreach $open_graph as $key => $value}
        <meta property="{$key|trim}" content="{$value|trim}" />
    {/foreach}
{/if}

{if is_set($content)}
    {def $meta_tags = get_netgen_open_graph($content)}

    {* og:title, og:description, og:type, og:url and og:image are printed by
       xrowmetadata/share_head.tpl from pagelayout/head/meta.tpl. *}
    {def $share_owned = array('og:title', 'og:description', 'og:type', 'og:url', 'og:image')}
    {foreach $meta_tags as $meta_tag}
        {if and(not($share_owned|contains($meta_tag.tagName|trim)), or(not(is_set($open_graph)), not(is_set($open_graph[$meta_tag.tagName]))))}
            <meta property="{$meta_tag.tagName|trim}" content="{$meta_tag.tagValue|trim}" />
        {/if}
    {/foreach}
{/if}
