{* List grid - 4 columns *}
{def $gc_view = 'overlay'}
{if and( is_set($item_view_type), $item_view_type|ne('') )}{set $gc_view = $item_view_type}{/if}
{def $gc_tpl = ''
     $gc_views = first_set($block.values.item_views, array())
     $gc_own = false()}
<div class="{first_set($row_class, 'row')}">
{foreach $block.values.items as $gc_index => $node}
    <div class="col-sm-6 col-md-4 col-lg-3">
        {* the view type of this item, when it has one of its own *}
        {set $gc_own = cond(is_set($gc_views[$gc_index]), $gc_views[$gc_index], hash('view', $gc_view, 'label', first_set($view_type_label, $gc_view), 'with_intro', first_set($with_intro, 0)))}
        {set $gc_tpl = item_view_template($gc_own.view, $node.class_identifier)}
        {if $gc_tpl|ne('')}
            {include uri=concat('design:', $gc_tpl) node=$node content=$node.object location=$node view_type=$gc_own.label with_intro=$gc_own.with_intro}
        {/if}
    </div>
{/foreach}
</div>
{undef $gc_view $gc_tpl $gc_views $gc_own}
