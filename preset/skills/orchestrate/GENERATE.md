---
description: Recipe for the levels of the orchestrate skill in this repository.
output: specifics
---

# orchestrate (recipe)

Write the levels of the orchestrate skill: this repository's tracker labels, branches, worktree folder, shared resources, tools and post-merge workflows, for the core's unattended lanes.

## Generate

1. **Inspect the project.**
   - The issue tracker guide (`.agents/issue-tracker.md`): GitHub or a local Markdown tracker, and the labels for `ready-for-agent`, bugs and `needs-triage`. If it's missing or names no bug label, stop and ask the user to complete it first; the skill itself never asks.
   - For a local tracker: the issues folder, and whether git tracks it (the skill requires it untracked).
   - The default branch, branch naming, and that `.worktrees/` (or the folder the repo already uses for worktrees) is ignored.
   - Shared mutable resources that checks and previews use (databases, ports, build output, caches) and how each lane gets its own.
   - Which tools the user runs: Herdr, the agent CLI, `gh`, Node.js or Bun. Record any missing one; don't install anything.
   - CI and post-merge workflows that `ship-pr` must wait for.
2. **Project level** (`skills/orchestrate.md` in the project store): the tracker mode and its labels, the branch names and worktree folder, a `###` section naming each shared resource and how a lane gets its own (the shared `parallel-resources.md` reference is the pattern), the tools present, and the post-merge workflows. The Authorization scope stays the core's: a level may narrow it, never widen it.
3. **Checkout level** (`.agents/levels/skills/orchestrate.md`): only what this checkout's role adds, such as the only checkout allowed to run unattended lanes.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
