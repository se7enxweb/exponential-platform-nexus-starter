{* v2: nglayouts/themes/cjw_app/block/gallery/grid_gallery_fixed_{height,width}.html.twig (both the same but for
   the class names). The intro of the items' parent (teaser_intro, description), then the items, each in
   <class>__item; cjw_gallery_fixed.js lays them out (number_of_thumbnails per row, at most). Nothing is drawn
   without items. Input: $block, $fg_class ('gallery-fixed-height' or 'gallery-fixed-width'), $fg_ivt. *}
{if and( is_set( $block.values.items ), $block.values.items|count|gt( 0 ) )}
{def $fg_dm = $block.values.items[0].node.parent.data_map}
        <div class="container">
            <div class="row">
                <div class="col-12">
                    <div class="block-intro">
{if and( is_set( $fg_dm.teaser_intro ), $fg_dm.teaser_intro.has_content )}
                            <div class="article-intro">
                                <div class="ezxmltext-field">{$fg_dm.teaser_intro.content.output.output_text}</div>
                            </div>
{/if}
{if and( is_set( $fg_dm.description ), $fg_dm.description.has_content )}
                            <div class="ezxmltext-field">{$fg_dm.description.content.output.output_text}</div>
{/if}
                    </div>
                </div>
            </div>
        </div>

        <div class="{$fg_class|wash}" data-thumbnails-per-row="{first_set( $block.parameters.number_of_thumbnails, '' )|wash}">
{foreach $block.values.items as $fg_entry}
                <div class="{$fg_class|wash}__item">
{include uri='design:explayouts/block/list/_item.tpl' item=$fg_entry.node ivt=first_set( $block.item_view_type, $fg_ivt ) block=$block}
                </div>
{/foreach}
        </div>
{undef $fg_dm}
{/if}
