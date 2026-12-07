---
description: Recipe for the levels of the grill-with-docs skill in this repository.
output: specifics
---

# grill-with-docs (recipe)

Write the levels of the grill-with-docs skill: where this repository's glossary and decision records live, for the core's entry point that runs the grilling and domain-modeling skills together.

## Generate

1. **Inspect the project.**
   - Where the glossary lives (`GLOSSARY.md`, `GLOSSARY-MAP.md`, or none yet) and where ADRs live (`docs/adr/` or similar).
   - Whether repo versions of `grilling` and `domain-modeling` exist in `.agents/skills/`.
2. **Project level** (`skills/grill-with-docs.md` in the project store): the glossary and ADR locations the skill updates inline, and the note that repo versions of `grilling` and `domain-modeling` apply if they exist. A few lines.
3. **Checkout level** (`.agents/levels/skills/grill-with-docs.md`): only what this checkout's role adds, such as a different glossary location for the part of the domain this checkout owns.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
