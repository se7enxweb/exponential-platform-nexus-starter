{* The official status of an app (expAppStoreDisplayRules): Supported, Approved, Community Project or Deprecated, a deprecated one with
   what replaces it. $app: a hash with status, status_label and replaced_by (set by the display rules). *}
{if and( is_set( $app.status ), $app.status )}{switch match=$app.status}
{case match='deprecated'}<span class="a4-badge is-warn">{'Deprecated'|i18n( 'extension/exp_app_store' )}</span>{if $app.replaced_by} <span class="a4-muted">{'replaced by %name'|i18n( 'extension/exp_app_store', '', hash( '%name', $app.replaced_by ) )|wash}</span>{/if}{/case}
{case match='supported'}<span class="a4-badge is-ok">{'Supported'|i18n( 'extension/exp_app_store' )}</span>{/case}
{case match='community'}<span class="a4-badge">{'Community Project'|i18n( 'extension/exp_app_store' )}</span>{/case}
{case}<span class="a4-badge is-info">{'Approved'|i18n( 'extension/exp_app_store' )}</span>{/case}
{/switch}{/if}
