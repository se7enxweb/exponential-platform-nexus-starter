# Drafts and changesets

![The Drafts view with a named changeset of two drafts](../../images/view-drafts-light.webp)

![The Drafts view with a named changeset of two drafts, in the dark mode](../../images/view-drafts-dark.webp)

Every saved change (Ctrl+S) is a **draft** of the signed-in user, stored in `exp_code_draft`; the file itself does
not change until it is published (Ctrl+Alt+P, `visual/publish`). Publishing checks the file (the template compiler,
`php -l`, INI and JSON checks, merge markers), makes a backup, writes it, commits it to git and clears the caches.

- Drafts can be put into a **named changeset**; "Publish the changeset" publishes all its drafts all or nothing,
  with one commit and one cache clear.
- **Recent publishes**: each can be reverted in one step ("Revert"), with its own commit.
- A draft whose file changed meanwhile is marked outdated: compare it, or merge it (3-way) before publishing.

Back to [the manual](../exponential-code.md) or [the start page](../index.md).
