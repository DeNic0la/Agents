---
description: Recipe for the levels of the qa skill in this repository.
output: specifics
---

# qa (recipe)

Write the levels of the qa skill: how this repository is launched against scratch state, what QA must never touch, and its critical flows, for the core's scenario-driven QA.

## Generate

1. **Inspect the project.**
   - What the user meets: a CLI, a terminal UI, a web app, an HTTP API, a library. A repo can have several.
   - The real build and start commands (README, package scripts, `Makefile`, CI), and how to run against scratch state: a data or config directory flag, a test database, seed scripts, a test account.
   - What QA must never touch: production services, real accounts, shared databases.
   - For a web app: the dev server command and port, any existing Playwright or Cypress setup, and the critical user flows.
   - For a terminal program: the environment variables and config paths it reads, so a run can point them at `$DIR`.
   - The request sources: the issue tracker (`.agents/issue-tracker.md`) and spec folders.
2. **Project level** (`skills/qa.md` in the project store): what the user meets, the build and launch commands with the scratch-state setup, what QA must never touch, and a `###` section for the driver that applies (terminal or browser: launch command, seeded state, critical flows). The three verdicts stay the core's.
3. **Checkout level** (`.agents/levels/skills/qa.md`): only what this checkout's role adds, such as a port only this checkout's preview uses.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
