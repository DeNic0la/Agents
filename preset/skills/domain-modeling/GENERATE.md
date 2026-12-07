---
description: Recipe for the levels of the domain-modeling skill in this repository.
output: specifics
---

# domain-modeling (recipe)

Write the levels of the domain-modeling skill: this repository's bounded contexts, glossary and decision records, for the core's active domain-modeling discipline.

## Generate

1. **Inspect the project.**
   - Whether `GLOSSARY.md` or `GLOSSARY-MAP.md` exists, and the terms it already defines.
   - The contexts in the code: top-level modules or services with their own language. Decide single vs multi-context.
   - Where decisions are recorded today (`docs/adr/`, `docs/decisions/`, RFCs) and their naming and numbering. Use that location instead of `docs/adr/` when one exists.
   - Terms the code uses inconsistently (two names for one thing, one name for two things): candidates for the first challenges.
2. **Project level** (`skills/domain-modeling.md` in the project store): this repo's actual glossary and ADR locations (single or multi-context, per context where multi), the ADR numbering, the context names, and the inconsistent terms to challenge first. A short `###` section may give the glossary and ADR format with this repo's context names in the examples, or point to the repository's own template.
3. **Checkout level** (`.agents/levels/skills/domain-modeling.md`): only what this checkout's role adds, such as which context this checkout owns.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
