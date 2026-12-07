---
description: Recipe for the levels of the tech-debt skill in this repository.
output: specifics
---

# tech-debt (recipe)

Write the levels of the tech-debt skill: this repository's tools, markers and known debt areas, for the core's categories, scoring and phased plan.

## Generate

1. **Inspect the project.**
   - The languages and package managers, with their outdated and audit commands (`npm outdated`, `mvn versions:display-dependency-updates`, `pip list --outdated`, ...).
   - Complexity or quality tools already configured (linters, Sonar, code climate), and how to run them locally.
   - Marker conventions: which of `TODO`, `FIXME`, `HACK` are used, and whether they carry issue references.
   - How skipped or quarantined tests are marked here.
   - Known debt: existing debt labels or issues in the tracker, ADRs that accept a shortcut, `docs/solutions/` entries.
   - Whether `.agents/issue-tracker.md` exists.
2. **Project level** (`skills/tech-debt.md` in the project store): this repo's evidence commands (outdated, audit, quality tools), its marker and skipped-test conventions, and its known debt areas as starting points, with the tracker labels or issues.
3. **Checkout level** (`.agents/levels/skills/tech-debt.md`): only what this checkout's role adds, such as quality tools installed only in this checkout.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
