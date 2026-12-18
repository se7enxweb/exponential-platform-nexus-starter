# Propose a change as a pull request

Requires a forge in `code.ini [ForgeSettings]` with its token in Setup > Secrets, `AllowPush=enabled`, the
policies `visual/git` and `visual/publish`, and a repository whose remote `origin` is on that forge.

1. Make and publish the change as a named changeset (see "Publish a set of changes").
2. In "Pull requests and issues", choose the repository and press **Propose**, then pick the changeset.
3. Enter a title and description; confirm "Verify it's you". A branch at the changeset's commit is pushed to
   `PushRemote` and the pull (merge) request is opened against `BaseBranch`. The main branch is never pushed.
4. The pull request appears in the list; reviewers can comment, and you can answer from the panel.

Back to [the start page](../index.md).
