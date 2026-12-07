---
description: Recipe for the levels of the testing-strategy skill in this repository.
output: specifics
---

# testing-strategy (recipe)

Write the levels of the testing-strategy skill: this repository's test levels, tools and suite budget, for the core's test planning.

## Generate

1. **Inspect the project.**
   - The test levels it has (unit, component, integration, contract, end-to-end, load) with their frameworks, folders and run commands.
   - The component types it contains (APIs, pipelines, frontend, infrastructure, libraries), so the component table lists only those.
   - How long each suite takes locally and in CI, and any known flaky or quarantined tests.
   - Coverage tooling and any thresholds CI enforces.
   - `.agents/testing-patterns.md`, if it exists.
2. **Project level** (`skills/testing-strategy.md` in the project store): this repo's components with their tools (in place of the core's component table), the test levels with their commands, the coverage thresholds and the suite time budget, and the known flaky tests.
3. **Checkout level** (`.agents/levels/skills/testing-strategy.md`): only what this checkout's role adds, such as a suite this checkout cannot run, such as end-to-end tests without a browser.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
