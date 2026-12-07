---
description: Recipe for the levels of the analyze-issue skill in this repository.
output: specifics
---

# analyze-issue (recipe)

Write the levels of the analyze-issue skill: this repository's tracker, structure and quality bar, for the core's issue-to-specification steps.

## Generate

1. **Inspect the project.**
   - Its issue tracker guide, `.agents/issue-tracker.md`. If it's missing, write it first with the issue-tracker recipe.
   - Its structure: where each kind of change usually lives, and the shared utilities a spec should point to.
   - Its quality bar: `.agents/definition-of-done.md`, `.agents/testing-patterns.md`, instruction files, and any limits it enforces (file length, test-first, ...).
   - Which test levels the project actually has (unit, component, integration, end-to-end).
2. **Project level** (`skills/analyze-issue.md` in the project store): the tracker operations the core uses (named as the tracker guide names them), where each kind of change lives and the shared utilities a spec points to, the quality bar the spec's rules state where the core says "the project's bar", and the test levels the spec's test plan is limited to.
3. **Checkout level** (`.agents/levels/skills/analyze-issue.md`): only what this checkout's role adds, such as that a reference checkout only reads issues and never writes to the tracker.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
