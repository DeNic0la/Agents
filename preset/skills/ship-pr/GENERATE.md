---
description: Recipe for the levels of the ship-pr skill in this repository.
output: specifics
---

# ship-pr (recipe)

Write the levels of the ship-pr skill: this repository's host, branches, checks, conventions and post-merge workflows, for the core's gated path from commit to verified merge.

## Generate

1. **Inspect the project.**
   - The code host and its CLI (`gh`, `glab`).
   - The default branch, branch naming rules, branch protections and required checks.
   - Commit conventions (`git log`, commitlint, `CONTRIBUTING.md`) and hooks, especially slow pre-push hooks and how long they take.
   - The pull request template, and whether it or the `pr` skill shapes the body.
   - CI and deployment workflows (`.github/workflows/`, external CI): which run on PRs, which run after a merge, and which need a manual approval.
   - The merge methods the repo allows. Keep squash unless the repo forbids it.
   - The issue tracker guide in `.agents/issue-tracker.md`, for reading and closing issues.
   - Known flaky jobs and transient failure signatures in CI history.
2. **Project level** (`skills/ship-pr.md` in the project store): the default branch and branch rules, the required checks by name, the commit conventions and slow hooks, the PR template, the post-merge and approval-gated workflows, the merge method, and the known flaky jobs (the repair budget stays the core's). When the host isn't GitHub, a `###` section maps each `gh` command the core uses to the host's own.
3. **Checkout level** (`.agents/levels/skills/ship-pr.md`): only what this checkout's role adds, such as the only checkout allowed to merge.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
