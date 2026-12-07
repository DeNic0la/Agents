---
description: Recipe for the levels of the checkpoint skill in this repository.
output: specifics
---

# checkpoint (recipe)

Write the levels of the checkpoint skill: where this repository tracks work and keeps learnings, and how it verifies work, for the core's five checkpoint steps.

## Generate

1. **Inspect the project.**
   - How work is tracked: `.specs/tasks/` (the spec workflow) or an issue tracker (`.agents/issue-tracker.md`). Note the exact paths and formats, including how an item is marked done.
   - Where learnings and decisions go: `docs/solutions/` (`compound`), `GLOSSARY.md` and ADRs (`domain-modeling`), or other docs the project keeps.
   - The commands that verify work here (build, lint, test), from `.agents/definition-of-done.md` if it exists.
2. **Project level** (`skills/checkpoint.md` in the project store): this project's tracking and how an item is marked done there, where its learnings and decisions go, and its verify commands.
3. **Checkout level** (`.agents/levels/skills/checkpoint.md`): only what this checkout's role adds, such as the branch an integration checkout records.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
