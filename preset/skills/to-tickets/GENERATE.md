---
description: Recipe for the levels of the to-tickets skill in this repository.
output: specifics
---

# to-tickets (recipe)

Write the levels of the to-tickets skill: this repository's layers, tracker operations and conventions for large changes, for the core's ticket breakdown.

## Generate

1. **Inspect the project.**
   - The issue tracker guide (`.agents/issue-tracker.md`): creating issues, parent and child links, native blocking or the `Blocked by:` convention, labels. If it's missing, write it first with the issue-tracker recipe.
   - The layers a vertical slice crosses here (for example schema, API, UI, tests), so the slice rules name them.
   - How wide refactors were done before (`git log` for renames or migrations across many files), and whether the repo uses feature flags or integration branches.
   - Existing tickets, to match their title style and size.
   - The glossary and ADRs that ticket text must respect.
2. **Project level** (`skills/to-tickets.md` in the project store): the layers a slice crosses, the tracker operations the core uses (named as the tracker guide names them), the conventions for wide refactors, flags and integration branches, and a short `###` section with the ticket template in the exact shape this tracker uses.
3. **Checkout level** (`.agents/levels/skills/to-tickets.md`): only what this checkout's role adds, such as the integration branch a checkout's tickets target.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
