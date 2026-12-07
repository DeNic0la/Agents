---
description: Recipe for the levels of the implement-task skill in this repository.
output: specifics
---

# implement-task (recipe)

Write the levels of the implement-task skill: what green means in this repository, its definition of done, agents and defaults, for the core's phased build of a planned task.

## Generate

1. **Inspect the project.**
   - Its build, lint and test commands and CI checks: what "green" means here.
   - Its definition of done (`.agents/definition-of-done.md`) and testing patterns, which the definition-of-done check should honor.
   - Which agents are installed for the project beyond the preset's, and any project reviewer agent to use instead of `code-reviewer`.
   - Its preferred threshold and iteration limit, and git conventions (whether agents may commit per phase).
2. **Add the shared references** with `agents add references/specs-workflow.md references/model-tiers.md references/judged-iteration.md`.
3. **Project level** (`skills/implement-task.md` in the project store): the commands that make a phase green, the definition-of-done file, the project's own agents and reviewer, its threshold and iteration limit (never one that lets a FAILED phase pass), and whether agents commit per phase.
4. **Checkout level** (`.agents/levels/skills/implement-task.md`): only what this checkout's role adds, such as a test database only this checkout may use.
5. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
