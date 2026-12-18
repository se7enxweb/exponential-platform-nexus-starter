{* Previous and next page by the (offset) view parameter. Parameters: base (the address without offset), offset,
   per_page, total. *}
{if $total|gt( $per_page )}
<nav class="a4-pager a4-appstore-pager" aria-label="{'Pages'|i18n( 'extension/exp_app_store' )}">
    {if $offset|gt( 0 )}<a class="a4-btn a4-btn-small" href={concat( $base, '/(offset)/', max( 0, $offset|sub( $per_page ) ) )|ezurl}>{'Previous'|i18n( 'extension/exp_app_store' )}</a>{/if}
    <span class="a4-muted">{$offset|inc} – {min( $offset|sum( $per_page ), $total )} {'of'|i18n( 'extension/exp_app_store' )} {$total}</span>
    {if $offset|sum( $per_page )|lt( $total )}<a class="a4-btn a4-btn-small" href={concat( $base, '/(offset)/', $offset|sum( $per_page ) )|ezurl}>{'Next'|i18n( 'extension/exp_app_store' )}</a>{/if}
</nav>
{/if}
