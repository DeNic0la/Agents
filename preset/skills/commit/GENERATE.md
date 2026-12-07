---
description: Recipe for the levels of the commit skill in this repository.
output: specifics
---

# commit (recipe)

Write the levels of the commit skill: this repository's commit conventions, hooks and sensitive paths, for the core's read-scan-write-commit steps.

## Generate

1. **Inspect the project.**
   - The commit subject style in `git log` (Conventional Commits or not, which types and scopes are in use), and any commit rules in `CONTRIBUTING.md`, `AGENTS.md` or a commitlint config.
   - Commit hooks (`.husky/`, `.pre-commit-config.yaml`, `lefthook.yml`) and what they run, so the skill expects them instead of working around them.
   - Local tool state the repo already ignores, and files that must never go into a commit (env files, generated output).
   - Whether committing on the default branch is allowed here. If the repo forbids it, the level says so and points to the `ship-pr` skill.
2. **Project level** (`skills/commit.md` in the project store): the types and scopes in use and any message rules, the hooks a commit runs, the sensitive paths and ignored local state, and whether the default branch is allowed.
3. **Checkout level** (`.agents/levels/skills/commit.md`): only what this checkout's role adds, such as a checkout that must stay on one branch, so the skill never switches it.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
