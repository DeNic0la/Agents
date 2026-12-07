---
description: Recipe for the levels of the implement skill in this repository.
output: specifics
---

# implement (recipe)

Write the levels of the implement skill: this repository's gate, branches, tracker operations and preview, for the core's build-QA-review loop.

## Generate

1. **Inspect the project.**
   - The full required gate: build, lint, type check and test commands from package scripts, `Makefile` or CI config, and which are slow. Note the focused test command for one file or test.
   - Branch naming and commit conventions (`git log`, `CONTRIBUTING.md`), and whether commits reference issues as `#<n>` or by path.
   - The issue tracker guide (`.agents/issue-tracker.md`): how to read an issue, list a parent's children with their blockers, and comment. If it's missing, write it first with the issue-tracker recipe.
   - How to start a local preview for QA (dev server command, URL, ports, temporary config), if the project has one.
   - Where specs live (the tracker, `docs/`, `specs/`) and the test seams the codebase already uses.
2. **Project level** (`skills/implement.md` in the project store): the gate with its slow commands and the focused test command, the branch and commit conventions, the tracker operations the core uses (named as the tracker guide names them), the preview command, and where specs and test seams are.
3. **Checkout level** (`.agents/levels/skills/implement.md`): only what this checkout's role adds, such as an integration checkout's merge target, or that a reference checkout never builds.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
