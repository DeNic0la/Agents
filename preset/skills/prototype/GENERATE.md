---
description: Recipe for the levels of the prototype skill in this repository.
output: specifics
---

# prototype (recipe)

Write the levels of the prototype skill: where this repository's prototypes go and how they run, for the core's throwaway-prototype workflow.

## Generate

1. **Inspect the project.**
   - Whether it has a UI at all (web, terminal, desktop), and its framework, router and component or styling library.
   - The routing convention, so a throwaway route or `?variant=` switch fits it, and where shared UI components live (for the switcher).
   - The task runner (package scripts, `Makefile`, `justfile`) and how to add a one-command start.
   - How the production build is told apart (`NODE_ENV` or an equivalent), to hide the switcher.
   - Where the domain logic lives, so a logic prototype sits next to the module it's for.
   - The branch naming convention and remote, for the `prototype/<name>` branch, and the issue tracker guide (`.agents/issue-tracker.md`).
2. **Project level** (`skills/prototype.md` in the project store): this repo's run command and prototype locations for the core's first two rules, the branch naming and remote, and where the production-build check lives. Only if the repo has a UI: a short `### UI switcher` section with the switcher example in this repo's framework and router; without a UI, say the UI branch doesn't apply.
3. **Checkout level** (`.agents/levels/skills/prototype.md`): only what this checkout's role adds, such as a local run command that only works on this checkout's machine setup.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
