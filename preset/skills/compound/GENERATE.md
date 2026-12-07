---
description: Recipe for the levels of the compound skill in this repository.
output: specifics
---

# compound (recipe)

Write the levels of the compound skill: this repository's knowledge store, vocabulary and verification commands, for the core's learning-capture process.

## Generate

1. **Inspect the project.**
   - Where learnings live: an existing `docs/solutions/`, or an equivalent such as `docs/learnings/`, a wiki folder or ADRs. Use what exists. Ask the user before introducing `docs/solutions/` next to an existing store.
   - The existing category folders and frontmatter values (`component`, `tags`, `root_cause`), so the skill suggests those values.
   - The components and areas of the codebase, to seed the `component` vocabulary.
   - Whether the repo treats generated docs as committed knowledge. If it's a fork or an upstream that doesn't want them, say so and write no level.
   - Where the instruction file points agents today (`AGENTS.md`, `CLAUDE.md`), for the discoverability check.
2. **Project level** (`skills/compound.md` in the project store): the store path, the category folders, the `component` values and tag conventions in place of the core's generic suggestions, and the instruction file where learnings must be discoverable. Keep the core's closed lists for `problem_type`, `severity` and `resolution_type` unless the repo already uses different ones; if it does, list its values and say the check script's enums need the same change.
3. **Checkout level** (`.agents/levels/skills/compound.md`): only what this checkout's role adds, such as a private learnings folder that stays out of the shared store.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
