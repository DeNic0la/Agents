---
description: Recipe for the levels of the plan-task skill in this repository.
output: specifics
---

# plan-task (recipe)

Write the levels of the plan-task skill: this repository's commands, guideline files, agents, critical domains and default stages, for the core's judged planning stages.

## Generate

1. **Inspect the project.**
   - Its build, lint and test commands, guideline files (`AGENTS.md`, contributing guides, `.agents/definition-of-done.md`, `.agents/testing-patterns.md`) and where docs and research already live.
   - Which agents are installed for the project (`.claude/agents/`, `.github/agents/`, `.codex/agents/`) beyond the preset's, so decomposition can assign them.
   - What usually earns the `deep` tier here: the project's critical domains (auth, billing, data integrity, ...).
   - Which stages the project wants by default (a small library may skip research), and its preferred threshold.
2. **Add the shared references** with `agents add references/specs-workflow.md references/model-tiers.md references/judged-iteration.md`.
3. **Project level** (`skills/plan-task.md` in the project store): the commands and guideline files, where docs and research live, the project's own agents, its critical domains, its default stages and threshold, and a `###` section with the rubric criteria this project adds to `references/stages.md` (for example a guidelines criterion naming its guideline files).
4. **Checkout level** (`.agents/levels/skills/plan-task.md`): only what this checkout's role adds, such as a reference checkout that plans but never builds.
5. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
