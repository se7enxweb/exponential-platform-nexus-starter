{default enable_help=true() enable_link=true()}
{def $module_result_node_id=cond( is_set($module_result.node_id), $module_result.node_id )}
{let name=Path
     path=$module_result.path
     reverse_path=array()}
{def $desc=ezini( 'SiteSettings', 'SiteDescription', 'site.ini')}
  {section show=is_set($module_result.title_path)}
    {set path=$module_result.title_path}
  {/section}
  {section loop=$:path}
    {if and( $:item.text|ne("Home"), $:item.text|ne("Websites") )}{set reverse_path=$:reverse_path|array_prepend($:item)}{/if}
  {/section}
{set-block scope=root variable=site_title}
{if $Path:reverse_path|ne(array())}
{section loop=$Path:reverse_path}
{if $:item.text|ne( "Home" )}
{$:item.text|wash}
{/if}
{delimiter} / {/delimiter}
{/section} - {/if}{$site.title|wash}
{/set-block}
{/let}

{def $meta = metadata( $module_result_node_id ) }{if $meta}{if $meta.title}

    <title>{$meta.title|wash}</title>{else}
    <title>{$site_title}</title>
    {/if}
    {if $meta.keywords}

    <meta name="keywords" content="{$meta.keywords|implode(',')|wash}" />{/if}
    {if $meta.description}

    <meta name="description" content="{$meta.description|wash}" />{else}
    <meta name="description" content="{$desc|wash}" />
    {/if}
    {else}

    <title>{$site_title}</title>

    <meta name="description" content="{$desc|wash}" />{/if}
    {include uri='design:xrowmetadata/share_head.tpl' node=$module_result_node_id page_title=$site_title}
    {section show=and(is_set($#Header:extra_data),is_array($#Header:extra_data))}
      {section name=ExtraData loop=$#Header:extra_data}

      {$:item}{/section}{/section}{* check if we need a http-equiv refresh *}
    {section show=$site.redirect}

    <meta http-equiv="Refresh" content="{$site.redirect.timer}; URL={$site.redirect.location}" />{/section}
{section name=HTTP loop=$site.http_equiv}
<meta http-equiv="{$HTTP:key|wash}" content="{$HTTP:item|wash}" />
    {/section}

    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />

    {section name=meta loop=$site.meta}
<meta name="{$meta:key|wash}" content="{$meta:item|wash}" />
    {/section}
{* The content license (xrowmetadata 1.4.9). The media pagelayout prints it in
   pagelayout/head/meta.tpl and never includes this file; this is for a
   pagelayout that includes page_head.tpl instead. *}
{if $module_result_node_id}{include uri='design:xrowmetadata/license_head.tpl' node=$module_result_node_id}{else}{include uri='design:xrowmetadata/license_head.tpl'}{/if}
<meta name="MSSmartTagsPreventParsing" content="TRUE" />
    <meta name="generator" content="Exponential" />

{section show=$enable_link}{include uri="design:link.tpl" enable_help=$enable_help enable_link=$enable_link}{/section}
{/default}
