---
description: Recipe for the levels of the add-task skill in this repository.
output: specifics
---

# add-task (recipe)

Write the levels of the add-task skill: this repository's task naming, types and issue links, for the core's draft-task steps.

## Generate

1. **Inspect the project.**
   - Whether `.specs/` exists, and any naming or type conventions already used in `.specs/tasks/`.
   - Whether the project tracks work elsewhere too (`.agents/issue-tracker.md`, issue references in commits), so a draft can link its issue.
2. **Add the shared reference** with `agents add references/specs-workflow.md`, so `.agents/references/specs-workflow.md` resolves in the project.
3. **Project level** (`skills/add-task.md` in the project store): this repository's type vocabulary and file-name convention where they differ from the core's, and how a draft links its issue.
4. **Checkout level** (`.agents/levels/skills/add-task.md`): only what this checkout's role adds, such as a reference checkout that never writes drafts.
5. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
