---
description: Recipe for the levels of the refactor skill in this repository.
output: specifics
---

# refactor (recipe)

Write the levels of the refactor skill: this repository's tests, checks, conventions and hot spots, for the core's scope, assess, plan, coverage gate and verify process.

## Generate

1. **Inspect the project.**
   - The test commands: one file, one module, the full suite; and lint, type-check and build commands.
   - Where tests live and how they map to source files, so the coverage check in the core can find them.
   - Complexity or duplication tools already configured (linters with complexity rules, code-climate style tools).
   - The current hot spots, using `references/hotspots.md` from the core skill, as the default project-scope candidates.
   - Commit message conventions (`refactor:`, `test:`, or the repo's own).
   - The issue tracker guide (`.agents/issue-tracker.md`).
   - Business-logic areas where the test gate is critical: money, validation, permissions, state machines.
2. **Project level** (`skills/refactor.md` in the project store): the test, lint, type-check and build commands, the test-to-source mapping, the complexity tools, the hot spots as default candidates, the commit prefixes, the critical business-logic areas, and, as a short `###` section for the mechanical sweeps, the language's rename tooling and `ast-grep` languages.
3. **Checkout level** (`.agents/levels/skills/refactor.md`): only what this checkout's role adds, such as that a reference checkout never refactors.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
