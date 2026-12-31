{* Product highlight block: presents the products picked into its manual
   collection, each with its price and a working "Add to basket".

   Every item is drawn by its item view, content/views/<item view>/<class>.tpl
   (item_view_template), product_card unless the block names another one. A
   product gets content/views/product_card/product.tpl; any other content
   picked into the collection falls back to content/views/product_card.tpl,
   which is the plain card. *}
{def $ph_view = 'product_card'
     $ph_tpl  = ''
     $ph_own  = ''}
{if and( is_set( $block.item_view_type ), $block.item_view_type|ne( '' ), $block.item_view_type|ne( 'standard' ) )}
    {set $ph_view = $block.item_view_type}
{/if}
<div class="product-highlight">
    {foreach $block.values.items as $ph_index => $ph_node}
    <div class="product-highlight-item">
        {set $ph_own = first_set( $block.values.item_views[$ph_index].view, $ph_view )}
        {set $ph_tpl = item_view_template( $ph_own, $ph_node.class_identifier )}
        {if $ph_tpl|ne('')}
            {include uri=concat( 'design:', $ph_tpl ) node=$ph_node content=$ph_node.object location=$ph_node view_type=$ph_own}
        {/if}
    </div>
    {/foreach}
</div>
{undef $ph_view $ph_tpl $ph_own}
