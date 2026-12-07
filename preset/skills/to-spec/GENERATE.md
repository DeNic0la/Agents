---
description: Recipe for the levels of the to-spec skill in this repository.
output: specifics
---

# to-spec (recipe)

Write the levels of the to-spec skill: this repository's tracker, vocabulary and test seams, for the core's synthesize, check and publish flow.

## Generate

1. **Inspect the project.**
   - `.agents/issue-tracker.md`. If it's missing, generate it first from the issue-tracker recipe (`.agents/references/issue-tracker.md`, else `~/.agents/references/issue-tracker.md`).
   - The domain glossary (`GLOSSARY.md` or `GLOSSARY-MAP.md`) and ADRs (`docs/adr/` or wherever decisions live).
   - The test layout and its highest seams: end-to-end, integration or API-level suites, and existing tests to cite as prior art.
   - Existing spec or issue templates, which the spec template should match where they overlap.
2. **Project level** (`skills/to-spec.md` in the project store): the glossary and ADR locations, the highest test seams to prefer with existing tests as prior art, and how a spec is published as `.agents/issue-tracker.md` describes. The spec template's repo-specific parts go in as a short `###` section: where it matches this repo's existing spec or issue templates, and this repo's prior-art tests for the testing decisions.
3. **Checkout level** (`.agents/levels/skills/to-spec.md`): only what this checkout's role adds, such as that a reference checkout never publishes specs.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
