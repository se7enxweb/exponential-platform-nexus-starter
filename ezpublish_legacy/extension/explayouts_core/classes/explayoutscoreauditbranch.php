<?php
/**
 * explayouts_core's branch of the audit taxonomy, registered in
 * settings/audit.ini.append.php ([AuditEventSettings] Branches[explayouts_core]).
 * The kernel's catalogue has no names for layouts transfers, so the subject
 * starts with the extension's name, as the taxonomy asks.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
class expLayoutsCoreAuditBranch implements expAuditTaxonomyBranch
{
    public function events()
    {
        return array(
            // A layouts transfer file was made: after = the selection and the counts of the manifest.
            'data.explayouts_core.export' => array( 'label' => 'Layouts export', 'severity' => 'info', 'channel' => 'system', 'default' => 'on' ),
            // A layouts transfer file was imported (not a dry run): after = strategy, publish, the layouts and rules
            // written; result failed with the error when the transaction was rolled back.
            'data.explayouts_core.import' => array( 'label' => 'Layouts import', 'severity' => 'notice', 'channel' => 'system', 'default' => 'on' ),
            // One layout or rule the import wrote, below the import's event: object = the item, after = what was done.
            'data.explayouts_core.import.item' => array( 'label' => 'Layouts import item', 'severity' => 'info', 'channel' => 'system', 'default' => 'on' ),
            // The layout spec service changed a draft or a rule (expLayoutsCoreSpecService): object = the layout,
            // after = operation (apply, create, draft, block.*, undo, redo, revert, rule.*), channel (cli, tron, expai,
            // api), revision; result failed with the error when the change was rolled back (conflict included).
            'data.explayouts_core.spec.change' => array( 'label' => 'Layout spec change', 'severity' => 'notice', 'channel' => 'system', 'default' => 'on' ),
            // A spec read or change refused for want of explayouts_ui_api/read or explayouts_ui_api/edit.
            // A site spec was applied (expLayoutsCoreSiteSpecService, exp:layouts:spec apply, the installers): object =
            // the site identifier, after = channel, publish and the counts of the actions; the single changes are
            // the events of the content and layout services below it.
            'data.explayouts_core.site_spec.apply' => array( 'label' => 'Site spec applied', 'severity' => 'notice', 'channel' => 'system', 'default' => 'on' ),
            'data.explayouts_core.spec.denied' => array( 'label' => 'Layout spec access denied', 'severity' => 'warning', 'channel' => 'access', 'default' => 'on' ),
        );
    }
}
