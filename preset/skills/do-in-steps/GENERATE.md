---
description: Recipe for the levels of the do-in-steps skill in this repository.
output: specifics
---

# do-in-steps (recipe)

Write the levels of the do-in-steps skill: this repository's layers, commands, agents and critical domains, for the core's judged chain of steps.

## Generate

1. **Inspect the project.**
   - Its layers and the usual order of a change (for example schema → repository → service → API → client), so decomposition follows them.
   - Its build, lint and test commands, which implementers and judges should run.
   - Which agents are installed for the project beyond the preset's.
   - What earns the `deep` tier here: its critical domains.
2. **Add the shared references** with `agents add references/specs-workflow.md references/model-tiers.md references/judged-iteration.md`.
3. **Project level** (`skills/do-in-steps.md` in the project store): the usual decomposition by this repository's layers, the commands implementers and judges run, the project's own agents, and its critical domains.
4. **Checkout level** (`.agents/levels/skills/do-in-steps.md`): only what this checkout's role adds, such as a scratch database only this checkout may use.
5. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
