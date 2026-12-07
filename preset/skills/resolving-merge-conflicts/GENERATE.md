---
description: Recipe for the levels of the resolving-merge-conflicts skill in this repository.
output: specifics
---

# resolving-merge-conflicts (recipe)

Write the levels of the resolving-merge-conflicts skill: this repository's checks, generated files and history sources, for the core's conflict-resolution process.

## Generate

1. **Inspect the project.**
   - The checks to run after a merge, in order: typecheck, lint, tests, format. Take the exact commands from the build files, `AGENTS.md` or `CONTRIBUTING.md`.
   - Files that should be regenerated rather than hand-merged: lockfiles, generated code, snapshots, migrations with ordering numbers. Name the command that regenerates each.
   - Where intent lives: the code host for PRs, the issue tracker guide in `.agents/issue-tracker.md`, ADRs, a changelog.
   - Whether the repo merges or rebases by convention, and any rules about rewriting shared history.
2. **Project level** (`skills/resolving-merge-conflicts.md` in the project store): the check commands in order, the regenerated files with the command for each, where intent lives, and the merge-or-rebase convention with its history rules.
3. **Checkout level** (`.agents/levels/skills/resolving-merge-conflicts.md`): only what this checkout's role adds, such as the branch an integration checkout merges into.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
