{* A sortable column heading, as the administration's sortable tables draw it: a link to the list sorted by this
   column (ascending, or descending when it already is ascending), the active column with aria-sort and an arrow. The
   other view parameters (filter, view, mode, offset) stay. Parameters: key, label, sort (hash sort, order, base,
   offset_param), class (optional). *}
{def $as_active = $sort.sort|eq( $key )
     $as_next = cond( and( $as_active, $sort.order|eq( 'asc' ) ), 'desc', 'asc' )}
<th scope="col" class="a4-appstore-th{if is_set( $class )} {$class|wash}{/if}"{if $as_active} aria-sort="{if $sort.order|eq( 'asc' )}ascending{else}descending{/if}"{/if}><a href={concat( $sort.base, '/(sort)/', $key, '/(order)/', $as_next, $sort.offset_param )|ezurl}{if $as_active} title="{'Reverse the order'|i18n( 'extension/exp_app_store' )}"{/if}>{$label|wash}{if $as_active} <span aria-hidden="true">{if $sort.order|eq( 'asc' )}&#8593;{else}&#8595;{/if}</span>{/if}</a></th>
{undef $as_active $as_next}
