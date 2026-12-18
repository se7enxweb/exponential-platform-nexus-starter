# Publish a set of changes and roll it back

1. Edit the files; Ctrl+S keeps each change as your draft (nobody else sees it, the site is unchanged).
2. In the Drafts view, put the drafts into one changeset (type a name such as "Footer redesign").
3. Compare each draft with the published file (command "Compare with the published file") and check Problems: an
   error stops the publish.
4. "Publish the changeset": every file is checked first; then each is backed up and written, with one commit and one
   cache clear. If one write fails, the files already written are put back.
5. To undo it: Recent publishes > "Revert". A file someone changed after your publish stops the revert until you
   choose "Revert anyway".
6. From the console the same is `./console exp:code:rollback --list`, then `--entry=<id> --apply`.

Back to [the start page](../index.md).
