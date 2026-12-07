---
description: Recipe for the levels of the wayfinder skill in this repository.
output: specifics
---

# wayfinder (recipe)

Write the levels of the wayfinder skill: this repository's tracker commands, labels and domain, for the core's wayfinding on a map of tickets.

## Generate

1. **Inspect the project.**
   - `.agents/issue-tracker.md`, especially "Wayfinding operations". If it's missing, write it first from the issue-tracker recipe (`.agents/references/issue-tracker.md`, else `~/.agents/references/issue-tracker.md`).
   - Whether the `wayfinder:` labels exist, and how this tracker expresses parent and child issues, native blocking and the frontier query.
   - The domain glossary and ADRs, and which skills are installed (`grilling`, `domain-modeling`, `research`, `prototype`, `to-spec`) for the ticket types.
   - Existing maps (issues labelled `wayfinder:map`) to stay consistent with.
2. **Project level** (`skills/wayfinder.md` in the project store): this repo's exact commands for the map, its children, blocking and the frontier (taken from `.agents/issue-tracker.md`), the labels, the glossary and ADR locations, the installed skills each ticket type uses, and, as a short `###` section, the map body and ticket templates as this tracker holds them.
3. **Checkout level** (`.agents/levels/skills/wayfinder.md`): only what this checkout's role adds, such as that a checkout can read the map but never claims or resolves its tickets.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
