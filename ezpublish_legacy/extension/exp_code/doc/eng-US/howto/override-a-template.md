# Override a template for one content class

Creating a rule writes settings, so it needs `visual/publish` for the whole installation; the Designer role can
preview it, not create it.

1. Open the workbench (`visual/code`, or the template list of the Design tab) and choose the siteaccess in the status
   bar.
2. Press Ctrl+Alt+G and enter the address or node id of a page of that class: the template that renders it opens.
3. Press Ctrl+Alt+N (New override) and fill in the source (`/node/view/full.tpl`), up to three conditions
   (`class_identifier=article` ...), the rule name, where the rule is written (the siteaccess's
   `override.ini.append.php` or an extension's) and the siteaccess.
4. **Preview** shows the new file (a copy of the template that wins now) and the change to `override.ini`; problems
   such as an existing rule or file are listed.
5. **Create the override** writes the file and the rule through the kernel's INI editor (with its backup), clears the
   override, INI, template and content caches, records it to the audit and opens the new template.
6. Edit the new template as usual: Ctrl+S keeps a draft, Ctrl+K V previews the page with the draft, Ctrl+Alt+P
   publishes it.
7. To take the rule away again, use the classic override page of the source (`visual/templateview/<source>`).

Back to [the start page](../index.md).
