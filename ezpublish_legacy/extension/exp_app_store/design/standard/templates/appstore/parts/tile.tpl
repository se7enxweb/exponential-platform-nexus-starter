{* An app's icon: its initials on a tile of one of the eight chart colours (the same colour for a name everywhere).
   With link (in a table) the tile is a link to the app's page as well, next to the linked name (out of the tab
   order: the name is the one stop). Parameters: package (vendor/name or extension:<dir>; "name" would set the include namespace), title, tint (1-8),
   size ('' or 'is-large'), link (optional). *}
{def $as_words = $title|explode( ' ' )
     $as_initials = $as_words[0]|extract_left( 1 )|upcase
     $as_url = ''}
{if $as_words|count|gt( 1 )}{set $as_initials = concat( $as_initials, $as_words[1]|extract_left( 1 )|upcase )}{/if}
{if and( is_set( $link ), $link )}
{if $package|explode( '/' )|count|gt( 1 )}{def $as_parts = $package|explode( '/' )}{set $as_url = concat( 'appstore/view/app-detail/(vendor)/', $as_parts[0], '/(package)/', $as_parts[1] )}{undef $as_parts}
{elseif $package|begins_with( 'extension:' )}{set $as_url = concat( 'appstore/view/app-detail/(extension)/', $package|extract( 10 ) )}{/if}
{/if}
{if $as_url}<a class="a4-appstore-tile-link" href={$as_url|ezurl} tabindex="-1" aria-hidden="true">{/if}<span class="a4-appstore-tile is-tint-{$tint|wash}{if is_set( $size )} {$size|wash}{/if}" aria-hidden="true">{$as_initials|wash}</span>{if $as_url}</a>{/if}
{undef $as_words $as_initials $as_url}
