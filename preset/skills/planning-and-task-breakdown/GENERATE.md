---
description: Recipe for the levels of the planning-and-task-breakdown skill in this repository.
output: specifics
---

# planning-and-task-breakdown (recipe)

Write the levels of the planning-and-task-breakdown skill: this repository's layers, commands, work-record route and risks, for the core's vertical slicing into an inline plan.

## Generate

1. **Inspect the project.**
   - The architecture layers and how a feature flows through them, to draw a realistic dependency graph and vertical slices.
   - The real commands for focused tests, the full test suite and the build.
   - Which route this repository's planned work takes: a `.specs/` task with an inline plan, or the issue tracker (`.agents/issue-tracker.md`).
   - Whether `.agents/definition-of-done.md` exists.
   - What tends to be risky here (migrations, shared contracts, deploys) and what can safely run in parallel.
2. **Project level** (`skills/planning-and-task-breakdown.md` in the project store): the layers with a vertical-slice example from this product, the commands a step's **Verify** line names, the work-record route, and the risky and parallel-safe areas.
3. **Checkout level** (`.agents/levels/skills/planning-and-task-breakdown.md`): only what this checkout's role adds, such as a reference checkout whose plans go to another checkout.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
