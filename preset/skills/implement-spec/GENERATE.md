---
description: Recipe for the levels of the implement-spec skill in this repository.
output: specifics
---

# implement-spec (recipe)

Write the levels of the implement-spec skill: this repository's branches, worktree folder, gate, shared resources and contracts, for the core's integration-branch build of a whole spec.

## Generate

1. **Inspect the project.**
   - The default branch, branch naming, and where worktrees should go (a folder already ignored, or one to add to `.git/info/exclude`).
   - The full required gate and the focused test command, and which checks are slow.
   - Shared mutable resources the checks and preview use: databases or schemas, ports, build output, caches, remote targets, and how the project's configuration gives each worker its own (environment variables, per-worktree config).
   - The issue tracker guide (`.agents/issue-tracker.md`): reading a spec's children and their blockers, and whether work closes through PRs. If it's missing, write it first with the issue-tracker recipe.
   - Where provider and consumer contracts live (OpenAPI files, schemas, shared types), if the repo has independently evolving parts.
2. **Project level** (`skills/implement-spec.md` in the project store): the branch conventions and worktree folder, the gate and focused test command, a `###` section naming each shared resource and how a worker gets its own (the shared `parallel-resources.md` reference is the pattern), the tracker operations, and where contracts live.
3. **Checkout level** (`.agents/levels/skills/implement-spec.md`): only what this checkout's role adds, such as an integration checkout's merge target.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
