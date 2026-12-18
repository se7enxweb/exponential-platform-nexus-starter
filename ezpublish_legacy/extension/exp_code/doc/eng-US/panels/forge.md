# Pull requests and issues

![The forge view: open pull requests of a repository](../../images/view-forge-light.webp)

![The forge view: open pull requests of a repository, in the dark mode](../../images/view-forge-dark.webp)

Needs `visual/git` and a forge in `code.ini [ForgeSettings] Forges[]` (GitHub, GitLab or Gitea/Forgejo; the token in
the secret store). For the repository of the open file:

- **Pull requests**: open one to see its branch, description, changed files (each with its diff) and comments; add a
  comment, or submit a review: **Approve**, **Request changes** or **Comment** (after "Verify it's you").
- **Issues**: the open ones, linked to the forge.
- **Propose**: a published changeset becomes a pull request (pushing is off unless `AllowPush=enabled`).

Back to [the manual](../exponential-code.md) or [the start page](../index.md).
