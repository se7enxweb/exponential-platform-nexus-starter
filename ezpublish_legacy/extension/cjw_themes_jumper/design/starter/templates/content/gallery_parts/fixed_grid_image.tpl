{* v2: themes/cjw_app/content/gallery_grid_fixed_{height,width}/image.html.twig - the image (cjw_i770, lazy). The alt
   text is the image's own, else the caption, else the name; the link names it for screen readers.
   With the block's "Enable lightbox" on, the image links the large one (cjw_i1920, else cjw_i1200) and opens it in
   fancyBox, as in v2 and as the other galleries of the design (gallery_grid, carousel, slide): app.js binds every
   [data-fancybox] link (fancyBox 3 runs on jQuery 4 with jQuery Migrate, see pagelayout/head/script.tpl). The group
   is the block, so the arrows page through this gallery only; the caption is shown below the image. Without the
   lightbox the image links its node, as the gallery blocks of explayouts do (block/parts/gallery_item.tpl).
   Input: $node, $view_type, $fi_class ('gallery-fixed-height' or 'gallery-fixed-width'), $block (false outside a block). *}
{def $fi_dm = $node.data_map
     $fi_caption = ''
     $fi_alt = ''
     $fi_large = ''
     $fi_lightbox = and( is_set( $block ), $block, first_set( $block.parameters.enable_lightbox, '' )|eq( '1' ) )}
{if and( is_set( $fi_dm.caption ), $fi_dm.caption.has_content )}
    {set $fi_caption = $fi_dm.caption.content.output.output_text|strip_tags|trim}
{/if}
<div class="view-type view-type-{$view_type|wash} {$fi_class|wash}__image-view">
{if and( is_set( $fi_dm.image ), $fi_dm.image.has_content )}
    {set $fi_alt = $fi_dm.image.content.alternative_text|strip_tags|trim}
    {if $fi_alt|eq( '' )}{set $fi_alt = $fi_caption}{/if}
    {if $fi_alt|eq( '' )}{set $fi_alt = $node.name}{/if}
    {set $fi_large = first_set( $fi_dm.image.content['cjw_i1920'].url, $fi_dm.image.content['cjw_i1200'].url, $fi_dm.image.content['cjw_i770'].url, '' )}
    {if and( $fi_lightbox, $fi_large|ne( '' ) )}
            <a
                href="{$fi_large|ezroot( 'no' )}"
                title="{$node.name|wash}"
                aria-label="{'Open larger view: %alt'|i18n( 'design/starter/gallery', , hash( '%alt', $fi_alt ) )|wash}"
                data-fancybox="{$fi_class|wash}-{$block.id|wash}"
                {if $fi_caption|ne( '' )}data-caption="{$fi_caption|wash}"{/if}
                class="js-gallery-fancybox {$fi_class|wash}__link"
            >
                {include uri='design:content/gallery_parts/image_field.tpl' gp_image=$fi_dm.image.content gp_alias='cjw_i770' gp_alt=$fi_alt}
            </a>
    {else}
            <a href={$node.url_alias|ezurl} class="{$fi_class|wash}__link">
                {include uri='design:content/gallery_parts/image_field.tpl' gp_image=$fi_dm.image.content gp_alias='cjw_i770' gp_alt=$fi_alt}
            </a>
    {/if}
{/if}
</div>
{undef $fi_dm $fi_caption $fi_alt $fi_large $fi_lightbox}
