---
description: Recipe for the levels of the improve-tests skill in this repository.
output: specifics
---

# improve-tests (recipe)

Write the levels of the improve-tests skill: this repository's suites, runners, profilers and keep list, for the core's test-suite trimming workflow.

## Generate

1. **Inspect the project.**
   - Every suite and the command CI runs for it (package scripts, `Makefile`, `.github/workflows/` or other CI config): unit, integration, browser, e2e; backend and frontend.
   - The runners and their versions, and the timing and profiling commands that work with them (confirm flags against `--help`).
   - Profilers, coverage and mutation tools already set up.
   - The test levels in use and how tests are tagged by level.
   - Areas that belong on the keep list: money, auth, permissions, public contracts, regression tests tied to incidents.
   - Known slow setup: factories, fixtures, database cleanup strategy, browser login.
2. **Project level** (`skills/improve-tests.md` in the project store): this repo's suites and CI commands for step 1 of the core, the keep-list areas for its third guardrail, the timing and profiling commands, and the test levels and tags. A short `### Speed levers` section with only the levers that apply to this repo's runners and stack, and the known slow setup. If the repo's test framework differs from the core's examples, a short `###` section with the red-flag examples in that framework.
3. **Checkout level** (`.agents/levels/skills/improve-tests.md`): only what this checkout's role adds, such as the suites this checkout can run locally, when others need a service it lacks.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
