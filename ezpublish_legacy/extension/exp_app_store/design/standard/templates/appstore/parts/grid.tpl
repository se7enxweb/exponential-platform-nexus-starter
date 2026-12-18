{* App cards in a wrapping grid (a category, the search results), each with the list's buttons.
   Parameters: apps, back (the address a run started here comes back to). *}
<ul class="a4-appstore-grid">
    {foreach $apps as $app}{include uri='design:appstore/parts/app_card.tpl' app=$app actions=true() back=$back}{/foreach}
</ul>
